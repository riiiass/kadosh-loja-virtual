// Função agendada do Netlify: backup diário do banco às 03:17 (Fortaleza = 06:17 UTC), guardado no Netlify Blobs.
// Usa CRON_SECRET (a mesma do app) e URL (definida pelo Netlify). Backups aparecem em /admin/backups.
export default async () => {
  const res = await fetch(`${process.env.URL}/api/cron/backup`, { headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` } });
  console.log("daily-backup:", res.status, await res.text());
};

export const config = { schedule: "17 6 * * *" };
