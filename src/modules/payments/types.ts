/** Resultado de pagamento já CONFIRMADO na API do provedor, em formato independente do provedor. */
export type PaymentUpdate = {
  provider: string;
  orderId: string;          // id do pedido na loja
  externalId: string;       // id da cobrança no provedor
  rawStatus: string;        // status original do provedor (guardado no registro)
  outcome: "approved" | "canceled" | "other";
  method?: string;
  amountCents: number;
};
