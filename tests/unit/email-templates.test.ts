import { describe, expect, it } from "vitest";
import { contactEmail, orderPaidEmail, orderReceivedEmail, orderShippedEmail } from "@/modules/notifications/templates";

const order = {
  id: "ord1", number: 42, customerName: "Maria <b>Silva</b>",
  subtotalCents: 11980, shippingCents: 1500, totalCents: 13480,
  items: [{ productName: "Camiseta Fé", color: "Preto", size: "M", quantity: 2, unitPriceCents: 5990 }],
};
const site = "https://loja.exemplo";

describe("e-mails transacionais", () => {
  it("pedido recebido: número, itens, total e link de pagamento", () => {
    const m = orderReceivedEmail(order, site, "https://pagbank.exemplo/pay?a=1&b=2");
    expect(m.subject).toBe("Recebemos seu pedido #42");
    expect(m.html).toContain("Camiseta Fé");
    expect(m.html).toContain("134,80");
    expect(m.html).toContain("https://pagbank.exemplo/pay?a=1&amp;b=2");
  });

  it("escapa HTML vindo do cliente", () => {
    const m = orderPaidEmail(order, site);
    expect(m.html).not.toContain("<b>");
    expect(m.html).toContain("Maria");
    const c = contactEmail({ name: "<script>x</script>", email: "a@b.c", subject: "Oi", message: "linha 1\nlinha 2" }, site);
    expect(c.html).not.toContain("<script>");
    expect(c.html).toContain("linha 1<br>linha 2");
  });

  it("enviado: mostra o código de rastreamento e o link do pedido", () => {
    const m = orderShippedEmail({ id: "ord1", number: 42, customerName: "Maria", trackingCode: "AB123456789BR", carrier: "Correios PAC" }, site);
    expect(m.subject).toBe("Seu pedido #42 foi enviado");
    expect(m.html).toContain("AB123456789BR");
    expect(m.html).toContain(`${site}/pedido/ord1`);
  });
});
