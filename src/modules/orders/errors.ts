export type OrderErrorCode = "EMPTY" | "STOCK" | "SHIPPING" | "COUPON";
export class OrderError extends Error {
  constructor(public code: OrderErrorCode, message: string) { super(message); }
}
