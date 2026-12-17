import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyPagBankSignature } from "@/lib/integrations/pagbank/signature";
import { toPagBankPhone, toPaymentUpdate } from "@/lib/integrations/pagbank/mapper";

const token = "token-de-teste";
const body = '{"id":"ORDE_1","charges":[{"status":"PAID"}]}';
const sign = (t: string, b: string) => createHash("sha256").update(`${t}-${b}`).digest("hex");

describe("webhook PagBank: assinatura", () => {
  it("aceita assinatura correta", () => expect(verifyPagBankSignature(body, sign(token, body), token)).toBe(true));
  it("rejeita corpo alterado, token errado ou header ausente", () => {
    expect(verifyPagBankSignature(body.replace("PAID", "DECLINED"), sign(token, body), token)).toBe(false);
    expect(verifyPagBankSignature(body, sign("outro", body), token)).toBe(false);
    expect(verifyPagBankSignature(body, null, token)).toBe(false);
  });
});

describe("PagBank: conversão do pedido", () => {
  it("cobrança paga vira approved com o valor do pedido (ignora juros do parcelamento)", () => {
    const u = toPaymentUpdate({ id: "ORDE_1", reference_id: "pedido-1", charges: [
      { id: "CHAR_A", status: "DECLINED", amount: { value: 39900 } },
      { id: "CHAR_B", status: "PAID", amount: { value: 39900, summary: { paid: 41500 } }, payment_method: { type: "CREDIT_CARD" } },
    ] });
    expect(u?.outcome).toBe("approved");
    expect(u?.externalId).toBe("CHAR_B");
    expect(u?.amountCents).toBe(39900);
    expect(u?.orderId).toBe("pedido-1");
  });
  it("cancelada vira canceled; sem cobrança ou sem referência é ignorado", () => {
    expect(toPaymentUpdate({ id: "O", reference_id: "p", charges: [{ id: "C", status: "CANCELED" }] })?.outcome).toBe("canceled");
    expect(toPaymentUpdate({ id: "O", reference_id: "p", charges: [] })).toBeNull();
    expect(toPaymentUpdate({ id: "O", charges: [{ status: "PAID" }] })).toBeNull();
  });
  it("telefone no formato do PagBank", () => {
    expect(toPagBankPhone("(85) 99999-8888")).toEqual({ country: "55", area: "85", number: "999998888", type: "MOBILE" });
  });
});
