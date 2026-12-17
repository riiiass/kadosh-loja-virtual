export type OrderErrorCode = "EMPTY" | "STOCK" | "SHIPPING";
export class OrderError extends Error {
  constructor(public code: OrderErrorCode, message: string) { super(message); }
}
