// Função agendada do Netlify: libera reservas de estoque de pedidos não pagos (a cada 10 min).
// Requer as variáveis CRON_SECRET (a mesma do app) e URL (definida automaticamente pelo Netlify).
export default async () => {
  const res = await fetch(`${process.env.URL}/api/cron/release-reservations`, {
    headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
  console.log("release-reservations:", res.status, await res.text());
};

export const config = { schedule: "*/10 * * * *" };
