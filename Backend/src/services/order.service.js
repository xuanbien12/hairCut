const orderRepository = require("../repositories/order.repository");
const userRepository = require("../repositories/user.repository");
const customerRepository = require("../repositories/customer.repository");
const Counter = require("../models/counter.model");
const ApiError = require("../utils/ApiError");
const pick = require("../utils/pick");
const { ROLES } = require("../constants/roles");
const { ORDER_STATUS, DELIVERY_STATUS } = require("../constants/order");

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;

// status/deliveryStatus KHÔNG nằm trong danh sách này — bắt buộc phải đổi
// qua updateStatus()/updateDeliveryStatus() để luôn ghi lại statusHistory.
const ORDER_UPDATABLE_FIELDS = [
  "deliveryDate",
  "customer",
  "source",
  "items",
  "summary",
  "commissionPercent",
  "notes",
  "images",
];

async function generateOrderId() {
  const counter = await Counter.findByIdAndUpdate(
    "order",
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `ORD-${String(counter.seq).padStart(4, "0")}`;
}

function withItemSubtotals(items) {
  return items.map((item) => ({
    ...item,
    subtotal: item.quantity * item.unitPrice,
  }));
}

/**
 * Nếu payload có customer.customerId -> dùng lại khách hàng đã có (tên/SĐT
 * luôn lấy theo bản ghi Customer thật, bỏ qua name/phone client gửi lên để
 * tránh sai lệch dữ liệu). Nếu không có customerId -> tạo khách hàng mới
 * ngay từ name/phone trong payload.
 */
async function resolveCustomer(customerPayload) {
  if (!customerPayload) {
    throw ApiError.badRequest("Thiếu thông tin khách hàng");
  }

  if (customerPayload.customerId) {
    const customer = await customerRepository.findById(customerPayload.customerId);
    if (!customer) {
      throw ApiError.notFound("Không tìm thấy khách hàng");
    }
    return {
      customerId: customer._id,
      name: customer.name,
      phone: customer.phone,
      note: customerPayload.note,
    };
  }

  const created = await customerRepository.create({
    name: customerPayload.name,
    phone: customerPayload.phone,
  });
  return {
    customerId: created._id,
    name: created.name,
    phone: created.phone,
    note: customerPayload.note,
  };
}

/** Người thực hiện thao tác hiện tại (không nhất thiết là salesperson của đơn). */
async function getActor(currentUser) {
  const user = await userRepository.findById(currentUser.id);
  return { staffId: currentUser.id, name: user ? user.fullName : "" };
}

class OrderService {
  async createOrder(currentUser, payload) {
    const items = withItemSubtotals(payload.items ?? []);
    const itemsSubtotal = items.reduce((sum, item) => sum + item.subtotal, 0);

    const salespersonId = payload.salespersonId && currentUser.role === ROLES.ADMIN
      ? payload.salespersonId
      : currentUser.id;
    const staff = await userRepository.findById(salespersonId);
    if (!staff) {
      throw ApiError.notFound("Không tìm thấy nhân viên bán hàng");
    }
    const salesperson = { staffId: staff._id, name: staff.fullName };
    const customer = await resolveCustomer(payload.customer);
    const actor = await getActor(currentUser);

    const orderId = payload.orderId || (await generateOrderId());
    const totalUSD = payload.summary?.totalUSD ?? 0;
    const exchangeRate = payload.summary?.exchangeRate ?? 0;
    const totalVND = totalUSD * exchangeRate;
    const paidAmount = payload.paidAmount ?? 0;
    const status = payload.status || ORDER_STATUS.PENDING;
    const deliveryStatus = payload.deliveryStatus || DELIVERY_STATUS.PENDING;
    const now = new Date();

    const order = await orderRepository.create({
      orderId,
      deliveryDate: payload.deliveryDate,
      salesperson,
      customer,
      source: payload.source,
      items,
      summary: {
        subtotal: payload.summary?.subtotal ?? itemsSubtotal,
        discount: payload.summary?.discount ?? 0,
        shipping: payload.summary?.shipping ?? 0,
        totalUSD,
        exchangeRate,
        totalVND,
      },
      commissionPercent: payload.commissionPercent ?? 0,
      status,
      deliveryStatus,
      paidAmount,
      balance: totalVND - paidAmount,
      notes: payload.notes,
      images: payload.images,
      statusHistory: [
        { field: "status", value: status, changedAt: now, changedBy: actor },
        { field: "deliveryStatus", value: deliveryStatus, changedAt: now, changedBy: actor },
      ],
    });

    return order.toSafeObject();
  }

  async listOrders(query = {}) {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);

    const filters = { page, limit };
    if (query.search) filters.search = query.search;
    if (query.status) filters.status = query.status;
    if (query.deliveryStatus) filters.deliveryStatus = query.deliveryStatus;
    if (query.salespersonId) filters.salespersonId = query.salespersonId;
    if (query.customerId) filters.customerId = query.customerId;
    if (query.fromDate) filters.fromDate = query.fromDate;
    if (query.toDate) filters.toDate = query.toDate;

    const { orders, total } = await orderRepository.findPaginated(filters);

    return {
      items: orders.map((o) => o.toSafeObject()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    };
  }

  async getOrderById(id) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw ApiError.notFound("Không tìm thấy đơn hàng");
    }
    return order.toSafeObject();
  }

  async updateOrder(id, payload) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw ApiError.notFound("Không tìm thấy đơn hàng");
    }

    const updateData = pick(payload, ORDER_UPDATABLE_FIELDS);

    if (updateData.customer) {
      updateData.customer = await resolveCustomer(updateData.customer);
    }

    if (updateData.items) {
      updateData.items = withItemSubtotals(updateData.items);
    }

    if (updateData.summary) {
      // findByIdAndUpdate ghi đè nguyên object "summary" (không tự merge sâu
      // như document.save()) — phải hợp nhất với dữ liệu cũ trước khi lưu,
      // nếu không các field summary không được gửi lên sẽ bị xóa mất.
      const existingSummary = order.summary.toObject ? order.summary.toObject() : order.summary;
      const mergedSummary = { ...existingSummary, ...updateData.summary };
      mergedSummary.totalVND = (mergedSummary.totalUSD || 0) * (mergedSummary.exchangeRate || 0);
      updateData.summary = mergedSummary;
      updateData.balance = mergedSummary.totalVND - order.paidAmount;
    }

    if (updateData.summary || updateData.commissionPercent !== undefined) {
      const totalVND = updateData.summary?.totalVND ?? order.summary.totalVND;
      const commissionPercent = updateData.commissionPercent ?? order.commissionPercent;
      updateData.commission = (totalVND * commissionPercent) / 100;
    }

    const updated = await orderRepository.updateById(id, updateData);
    return updated.toSafeObject();
  }

  async updateStatus(id, status, currentUser) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw ApiError.notFound("Không tìm thấy đơn hàng");
    }

    const actor = await getActor(currentUser);
    const updated = await orderRepository.pushStatusHistory(
      id,
      { status },
      { field: "status", value: status, changedAt: new Date(), changedBy: actor }
    );
    return updated.toSafeObject();
  }

  async updateDeliveryStatus(id, deliveryStatus, currentUser) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw ApiError.notFound("Không tìm thấy đơn hàng");
    }

    const setFields = { deliveryStatus };
    if (deliveryStatus === DELIVERY_STATUS.DELIVERED) {
      setFields.deliveryDate = new Date();
    }

    const actor = await getActor(currentUser);
    const updated = await orderRepository.pushStatusHistory(
      id,
      setFields,
      { field: "deliveryStatus", value: deliveryStatus, changedAt: new Date(), changedBy: actor }
    );
    return updated.toSafeObject();
  }

  async updatePayment(id, paidAmount) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw ApiError.notFound("Không tìm thấy đơn hàng");
    }

    const balance = (order.summary?.totalVND || 0) - paidAmount;
    const updated = await orderRepository.updateById(id, { paidAmount, balance });
    return updated.toSafeObject();
  }

  async deleteOrder(id) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw ApiError.notFound("Không tìm thấy đơn hàng");
    }
    await orderRepository.deleteById(id);
  }

  async getUnpaidOrders() {
    const orders = await orderRepository.findUnpaid();
    return orders.map((o) => o.toSafeObject());
  }

  async getRevenueSummary() {
    return orderRepository.getRevenueSummary();
  }

  async getRevenueByMonth() {
    return orderRepository.getRevenueByMonth();
  }

  async getRevenueBySalesperson() {
    return orderRepository.getRevenueBySalesperson();
  }
}

module.exports = new OrderService();
