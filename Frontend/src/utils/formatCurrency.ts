export function formatVND(value: number): string {
  return `${(value ?? 0).toLocaleString('vi-VN')} đ`
}

export function formatUSD(value: number): string {
  return `$${(value ?? 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}`
}
