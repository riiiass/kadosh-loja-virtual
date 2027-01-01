import { requireAdmin } from "@/lib/auth";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageHeader, dateTime } from "@/components/admin/ui";
import { backupNow } from "@/modules/backup/actions";
import { KEEP_DAYS, listBackups } from "@/modules/backup/service";

export const metadata = { title: "Backups" };
export const dynamic = "force-dynamic";

export default async function Backups() {
  await requireAdmin();
  const backups = await listBackups().catch(() => []);
  return (
    <>
      <PageHeader title="Backups do banco" subtitle={`Cópia completa do banco feita todo dia às 03:17, guardada por ${KEEP_DAYS} dias no armazenamento privado do site.`} />
      <Card className="mb-6">
        <ActionForm action={backupNow} submit="Fazer backup agora">{null}</ActionForm>
        <p className="mt-3 text-xs text-adm-muted">O arquivo tem dados de clientes e funcionários (LGPD): baixe só se precisar e não compartilhe. Para restaurar, veja docs/BACKUP.md (peça ajuda ao Claude).</p>
      </Card>
      <Card title="Cópias guardadas">
        {backups.length === 0 ? <p className="text-sm text-adm-muted">Nenhum backup ainda. O primeiro sai hoje às 03:17, ou clique em &quot;Fazer backup agora&quot;.</p> : (
          <ul className="divide-y divide-adm-line/10 text-sm">
            {backups.map((b) => (
              <li key={b.key} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>{b.meta?.createdAt ? dateTime(new Date(b.meta.createdAt)) : b.key.slice(0, 10)}
                  <span className="ml-2 text-xs text-adm-muted">{b.meta?.size ? `${Math.round(b.meta.size / 1024)} KB` : ""}{b.meta?.rows ? ` · ${b.meta.rows} registros` : ""}</span></span>
                <a href={`/api/admin/backups/${b.key}`} className="rounded-full border border-adm-line/20 px-4 py-1.5 text-xs font-semibold">Baixar</a>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
