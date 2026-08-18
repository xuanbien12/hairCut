const { verifyAccessToken } = require("../utils/jwt");
const ApiError = require("../utils/ApiError");

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(ApiError.unauthorized("Thiếu hoặc sai định dạng token"));
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch (err) {
    next(ApiError.unauthorized("Token không hợp lệ hoặc đã hết hạn"));
  }
}

module.exports = authenticate;
