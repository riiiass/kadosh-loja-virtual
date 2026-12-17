import { describe, expect, it } from "vitest";
import { NEXT_STATUS, SOLD_STATUSES } from "@/lib/order-status";

describe("fluxo de status do pedido", () => {
  it("pedido não pago só pode ser cancelado", () => expect(NEXT_STATUS.PENDING_PAYMENT).toEqual(["CANCELLED"]));
  it("estados finais não avançam", () => { expect(NEXT_STATUS.CANCELLED).toEqual([]); expect(NEXT_STATUS.REFUNDED).toEqual([]); });
  it("não é possível marcar como pago manualmente", () => {
    for (const next of Object.values(NEXT_STATUS)) expect(next).not.toContain("PAID");
  });
  it("vendas não incluem pendentes, cancelados ou reembolsados", () => {
    for (const s of ["PENDING_PAYMENT", "CANCELLED", "REFUNDED"]) expect(SOLD_STATUSES).not.toContain(s);
  });
});
