# Cópias de segurança e restauração

## O que existe sem configurar nada

| Camada | Proteção |
| --- | --- |
| Código | GitHub (histórico completo) e deploys anteriores na Vercel |
| Conteúdo editorial | `content_revisions`: as 25 versões mais recentes de cada artigo/termo, restauráveis pelo painel |
| Exclusões | Lógicas (`deleted_at`); o conteúdo continua no banco |
| Banco (plano gratuito) | O Supabase não oferece backups diários baixáveis no plano gratuito |

Por isso, enquanto o projeto estiver no plano gratuito, **faça a cópia manual abaixo pelo menos uma vez por mês e
antes de qualquer mudança grande**. No plano Pro, o Supabase mantém backups diários (7 dias); a contratação é decisão
da cliente.

## Cópia manual do banco

Requer a senha do banco (Supabase › Project Settings › Database), que **não** deve ser salva no repositório.

```powershell
npx supabase login
npx supabase link --project-ref <ref-do-projeto>
npx supabase db dump --data-only -f backups/dados-AAAA-MM-DD.sql
npx supabase db dump -f backups/esquema-AAAA-MM-DD.sql
```

A pasta `backups/` e arquivos `*.dump`/`*.sql.gz` estão no `.gitignore`. Guarde as cópias fora do repositório
(ex.: drive da empresa com acesso restrito), porque contêm e-mails da equipe.

## Cópia das imagens

As imagens enviadas pelo painel ficam no bucket `media`. Para baixá-las, use o painel do Supabase (Storage › media)
ou o CLI (`npx supabase storage cp -r ss:///media ./backups/media --experimental`).

## Restaurar

- **Uma versão de um artigo ou termo**: no editor, botão **Versões › Restaurar**. Depois revise e publique.
- **Conteúdo excluído**: um administrador técnico pode limpar `deleted_at` no SQL Editor:
  ```sql
  update public.articles set deleted_at = null where id = '<id>';
  ```
- **Banco inteiro** (incidente grave): crie um projeto Supabase novo, aplique `supabase/migrations/` e importe o
  arquivo de dados com `psql`; depois troque as variáveis na Vercel. Teste em um projeto separado antes.
- **Conteúdo legado**: os scripts de migração podem ser rodados de novo a qualquer momento (são idempotentes e não
  sobrescrevem conteúdo existente sem `--overwrite`).
