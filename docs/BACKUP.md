# Backup diário do banco

O Neon gratuito guarda o histórico por pouco tempo. Por isso o GitHub faz, **todo dia às 03:17**, uma cópia completa do banco (pedidos, clientes, produtos, fotos, equipe), **criptografada**, e guarda por **30 dias** (`.github/workflows/backup.yml`).

> O repositório é **público**. O arquivo só sai do GitHub Actions depois de cifrado com AES-256 e a sua senha. Sem a senha, ninguém abre. **Não perca a senha:** sem ela o backup também não serve para você.

## Ligar (uma vez) — Bre

1. Crie uma senha **longa** só para os backups (ex.: 5 palavras aleatórias + números). Guarde num lugar seguro **fora** do GitHub (gerenciador de senhas ou papel guardado).
2. No Neon: projeto **kadosh** → **Connect** → desmarque **Connection pooling** → copie a conexão (a que **não** tem `-pooler` no endereço). É a mesma do `DIRECT_URL`.
3. No GitHub: repositório → **Settings → Secrets and variables → Actions → New repository secret**:
   - `BACKUP_DATABASE_URL` = a conexão do passo 2
   - `BACKUP_PASSPHRASE` = a senha do passo 1
4. Teste agora: **Actions → Backup do banco → Run workflow**. Em ~2 minutos deve ficar verde, com um arquivo `kadosh-backup-AAAA-MM-DD` em **Artifacts**.

Se você trocar a senha do banco no Neon, atualize `BACKUP_DATABASE_URL` também.

O GitHub pausa tarefas agendadas de repositórios sem nenhuma atividade por 60 dias. Se aparecer o aviso, entre em **Actions → Backup do banco → Enable workflow**.

## Restaurar (só se precisar)

Sempre restaure **primeiro numa branch nova do Neon**, confira, e só então decida trocar.

1. Em **Actions → Backup do banco**, abra a execução do dia desejado e baixe o artefato (vem um `.zip` com `kadosh-AAAA-MM-DD.dump.gpg`).
2. Decifre (precisa do GnuPG; no Windows: Gpg4win):
   ```
   gpg --decrypt --output kadosh.dump kadosh-AAAA-MM-DD.dump.gpg
   ```
3. No Neon, crie uma **branch** nova (ex.: `restauracao`) e copie a conexão direta dela.
4. Restaure nela (precisa do `pg_restore` versão 18):
   ```
   pg_restore --no-owner --no-privileges --clean --if-exists --dbname "CONEXÃO_DA_BRANCH" kadosh.dump
   ```
5. Confira os dados. Para usar de vez, me chame: trocar o banco de produção é uma decisão sua, feita com calma.
6. Apague o `kadosh.dump` decifrado do computador quando terminar (tem dados de clientes — LGPD).
