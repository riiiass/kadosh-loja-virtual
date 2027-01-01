# Backup do banco

## Backup diário automático (já ligado)

Todo dia às **03:17** (Fortaleza), o próprio site faz uma **cópia completa do banco** (pedidos, clientes, produtos, cupons, avaliações, equipe, configurações) e guarda no **armazenamento privado do Netlify** (Netlify Blobs, o mesmo onde ficam as fotos). Ficam guardados os últimos **30 dias**.

- Ver e baixar: **Painel → Backups** (`/admin/backups`). Lá também tem o botão **Fazer backup agora** (use antes de mudanças grandes).
- Como funciona: `netlify/functions/daily-backup.mts` (agendada) chama `/api/cron/backup` (protegida por `CRON_SECRET`), que usa `src/modules/backup/service.ts`.
- Não é público: só o site e a administradora logada acessam. O arquivo baixado tem dados de clientes (LGPD): não compartilhe e apague do computador quando não precisar mais.
- Fotos e atestados que já estão no Netlify Blobs não são copiados de novo (continuam guardados lá); os registros deles entram no backup.

## Restaurar (só se precisar)

Sempre numa **branch nova do Neon**, nunca direto na produção. Peça ajuda ao Claude.

1. Painel → Backups → **Baixar** o dia desejado (`kadosh-backup-AAAA-MM-DD.json.gz`).
2. No Neon, crie uma **branch** nova (ex.: `restauracao`) e copie a conexão direta dela.
3. No PowerShell, na pasta do projeto:
   ```
   $env:DATABASE_URL="CONEXÃO_DA_BRANCH"; npx prisma migrate deploy
   $env:DATABASE_URL="CONEXÃO_DA_BRANCH"; npx tsx scripts/restaurar-backup.ts caminho\kadosh-backup-AAAA-MM-DD.json.gz
   ```
   O script recusa rodar se o banco de destino já tiver dados.
4. Confira os dados. Trocar o banco de produção é uma decisão sua, feita com calma.

## Cópia extra no GitHub (opcional)

`.github/workflows/backup.yml` faz um `pg_dump` criptografado (AES-256) guardado 30 dias no GitHub. Só roda manualmente (**Actions → Backup do banco → Run workflow**) e exige os segredos `BACKUP_DATABASE_URL` (conexão direta do Neon, sem `-pooler`) e `BACKUP_PASSPHRASE` (senha longa, guardada fora do GitHub). Para restaurar: `gpg --decrypt` e `pg_restore` numa branch nova do Neon.
