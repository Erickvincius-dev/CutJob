# CUTJOB

<!-- AUTOMATION-STATUS:START -->
**Status automático:** branch `feat/fontes-ativas-v0.1.5` · versão 0.1.5 · atualização 2026-12-08 10:47 · 256 vagas ativas
<!-- AUTOMATION-STATUS:END -->

















Diretório de vagas para editores de vídeo. O site reúne oportunidades com uma ficha padronizada — nível, formato, remuneração e ferramentas — e leva o visitante ao link original onde a candidatura é feita.

Este repositório é a versão inicial funcional (MVP) do projeto: busca, filtros, página da vaga, painel administrativo, importação de vagas e redirecionamento com contagem de cliques.



## O que já está pronto

- Página inicial com busca, filtros por fonte, nível, formato e ferramenta, ordenação e estado vazio.
- Cards com origem, nível, cliente, remuneração, ferramentas e data relativa.
- Página da vaga com descrição completa, ferramentas, informações e botão para a publicação original.
- Redirecionamento `302` via `/api/go/[id]`, com incremento de cliques para medir interesse.
- Painel administrativo com login, criação, edição, arquivar/reativar e excluir.
- Validação com Zod, escapes e rotas dinâmicas.
- Importação em lote a partir de JSON.
- Coletor local do YouTube (API oficial) com dedupe por `videoId` e modo dry-run.
- Coletor local do YT Jobs com duas fontes (Telegram + site), dedupe por job ID e link direto para a página da vaga.
- Reconciliação do site: após duas sincronizações sem aparecer na lista ativa, a vaga é arquivada (não apagada) e fica no admin para reativação.
- Agendamento automático no Windows Task Scheduler, com log em `data/sync.log`.
- Versionamento automatizado no GitHub: o script cria branch, commita, faz push, abre PR, bloqueia arquivos sensíveis e atualiza este status.
- Paginação “Ver mais” (300 por página) com filtros que reiniciam na primeira página.
- Revisão de fichas incompletas no admin (nível, remuneração, ferramentas) com destaque no listado e aviso no formulário de edição.
- Importação de JSON pelo painel, com validação item a item e relatório de erros.
- Backups automáticos diários, checagem de saúde a cada 6h, status da última sincronização e alertas no admin/log.
- Runner de migrações versionado com backup antes de mudanças de schema.
- Coletores opcionais de Discord e X/Twitter (API oficial), com o mesmo contrato/upsert.
- O banco começa vazio de propósito, para não misturar dados fictícios com reais. Dados de demonstração opcionais via `npm run seed:demo`.
- SEO básico: sitemap, robots, metadados e JSON-LD `JobPosting` nas páginas.
- Layout responsivo e visual escuro com destaque lime.

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **React 19** (Server Components e Server Actions)
- **Tailwind CSS 4**
- **Zod** para validação de dados
- **SQLite** via `node:sqlite` (sem serviço externo para rodar localmente)
- **next/font** (Archivo e Inter)

## Rodando localmente

Requisitos: Node 20.9+ (o projeto foi testado com Node 26).

```bash
cd EDITOR-JOBS
npm install
cp .env.example .env.local
npm run reset
npm run dev
```

Abra:

- Site: http://localhost:3000
- Painel: http://localhost:3000/admin

No Windows, no PowerShell, use `copy .env.example .env.local` em vez de `cp`.

As credenciais do painel ficam em `.env.local` (não versionado). Copie `.env.example` para `.env.local` e defina `ADMIN_USER`, `ADMIN_PASSWORD` e `ADMIN_SECRET` com valores fortes. Não cole senhas neste README nem commite `.env.local`; se `ADMIN_PASSWORD` não estiver definido, o painel recusa o login.

O banco começa vazio de propósito, para não misturar dados fictícios com reais. Para recomeçar:

```bash
npm run reset
```

Para ver o layout com as 10 demonstrações:

```bash
npm run seed:demo
```

## Cadastrando vagas

### Pelo painel

1. Entre em `/admin`.
2. Preencha título, cliente (opcional), fonte, referência da fonte, link, nível, formato, remuneração, data, descrição e ao menos uma ferramenta.
3. Clique em **Publicar vaga**. A vaga aparece no site imediatamente.

O link original é obrigatório e é o destino do botão “Ver a vaga original”.

### Por arquivo JSON

Crie um arquivo como `data/jobs.json` com um array de vagas (ou um objeto com a chave `jobs`):

```json
[
  {
    "title": "Editor de vídeo para podcast",
    "description": "Projeto de corte vertical para 6 clips por episódio...",
    "client": "Nome do cliente",
    "source": "discord",
    "sourceLabel": "Servidor Exemplo • #vagas",
    "sourceUrl": "https://...",
    "level": "iniciante",
    "employmentType": "remoto",
    "salary": "R$ 2.000/mês",
    "tools": ["capcut", "premiere-pro"],
    "postedAt": "2026-12-05"
  }
]
```

Valores aceitos:

- `source`: `discord`, `youtube`, `ytjobs`, `x`, `linkedin`, `instagram`, `site`
- `level`: `iniciante`, `intermediario`, `avancado`, `qualquer`, `nao-informado`
- `employmentType`: `remoto`, `hibrido`, `presencial`, `qualquer`, `nao-informado`
- `tools`: `premiere-pro`, `after-effects`, `davinci-resolve`, `final-cut-pro`, `capcut`, `motion`, `fusion`, `blender`, `audition`, `photoshop`, `illustrator`. Em importação, o campo é opcional; no painel, é obrigatório ao menos uma ferramenta.

Importe:

```bash
npm run import -- data/jobs.json
```

O campo opcional `externalId` permite atualizar a mesma vaga em execuções futuras. Sem ele, o sistema usa a origem + URL como chave de desduplicação. O `npm run import` é idempotente por esse par.

Também é possível importar pelo painel em `/admin`, na seção **Importar JSON**: o validador é o mesmo, cada item é processado e os erros são listados sem parar no primeiro. O limite é 2 MB por arquivo.

## Estrutura

```text
src/
  app/
    page.tsx                 # diretório + filtros + seções institucionais
    admin/page.tsx           # painel autenticado
    admin/editar/[id]/page.tsx
    vaga/[slug]/page.tsx     # ficha da vaga + JSON-LD
    api/go/[id]/route.ts     # 302 para a origem + contador
    actions.ts               # Server Actions (login, criar, editar, arquivar, excluir)
    layout.tsx
    globals.css
  components/                # cards, filtros, formulários, cabeçalho, footer
  lib/
    db.ts                    # camada de dados SQLite
    job-schema.ts            # validação
    constants.ts             # fontes, níveis, ferramentas e labels
    auth.ts                  # sessão assinada com HMAC
    sources/
      youtube.ts             # normalização dos itens da YouTube API
      youtube-sync.ts        # busca, dedupe e upsert
      ytjobs.ts              # leitura do canal Telegram do YT Jobs
      ytjobs-site.ts         # listagem/detalhe do site do YT Jobs
  data/
    demo-jobs.json           # só é usado por npm run seed:demo
    sync.log                 # gerado pelo agendador (ignorado pelo Git)
  scripts/
    seed.ts
    reset.ts
    import-jobs.ts
    sync-youtube.ts
    sync-ytjobs.ts
    load-env.ts
    sync-worker.cmd
    setup-scheduler.ps1
    remove-scheduler.ps1
```

## Como o redirecionamento funciona

O botão não aponta direto para o link externo: ele passa por `/api/go/[id]`. A rota:

1. Busca a vaga.
2. Incrementa `clicks`.
3. Responde `302` para `sourceUrl`.

Assim você consegue medir quantas pessoas clicaram em cada vaga sem colocar links rastreados em todas as fontes. O redirecionamento é 302, então o navegador segue para o site original normalmente.

## Fontes: o que está pronto e o que falta

O YouTube e o YT Jobs têm coletores locais. Discord e X continuam no plano; o contrato comum e os detalhes de cada fonte estão abaixo. Cadastro manual e importação JSON continuam funcionando.

### Contrato de um coletor

Toda fonte deve normalizar para o mesmo formato e ser upsertado por `source + externalId`:

```ts
type RawJob = {
  externalId: string;
  source: "discord" | "youtube" | "ytjobs" | "x" | "linkedin" | "instagram" | "site";
  sourceUrl: string;
  sourceLabel?: string;
  title: string;
  description: string;
  level?: "iniciante" | "intermediario" | "avancado" | "qualquer" | "nao-informado";
  employmentType?: "remoto" | "hibrido" | "presencial" | "qualquer" | "nao-informado";
  salary?: string;
  tools: string[];
  postedAt: string;
};
```

O `saveJob` já faz upsert e atualiza ferramentas. Um coletor só precisa buscar, limpar, classificar (quando possível) e chamar `saveJob`.

### Discord

- Crie um aplicativo no Discord Developer Portal, adicione um bot e convide para os servidores de vagas com as permissões de leitura de mensagens e histórico.
- Ative a *Message Content Intent* (privileged) quando precisar do texto.
- Para leitura em lote: `GET /api/v10/guilds/{guild_id}/channels/{channel_id}/messages?after={last_id}&limit=100` usando o token do bot.
- Para tempo real: Gateway `MESSAGE_CREATE`.
- Use `message.id` como `externalId`, monte `sourceLabel` com servidor/canal e salve o link `https://discord.com/channels/{guild_id}/{channel_id}/{message_id}`.
- Só colete canais e servidores onde você tem permissão e que permitem; respeite limites de taxa e o ToS.
- Colar as credenciais no `.env.local` (`DISCORD_BOT_TOKEN` e `DISCORD_CHANNEL_ID`) e rodar:
  `npm run sync:discord -- --dry-run` (não salva) e depois `npm run sync:discord`.
- O limite por execução é de até 100 mensagens do canal. O coletor usa o `message.id` como `externalId` e o link do canal/mensagem como `sourceUrl`.

### YT Jobs (coletor local)

O YT Jobs entra por duas fontes, no mesmo banco e com o mesmo dedupe por ID do job:

1. **Telegram** — canal público do YT Jobs (`t.me/s/yt_jobs_co`), lido pela pré-visualização. Pega as últimas 20 publicações, filtra vagas de editor (use `--all` para incluir outros cargos) e salva o link direto `ytjobs.co/job/...`.
2. **Site do YT Jobs** — usa a listagem e as páginas de detalhe dos endpoints que o próprio site do ytjobs.co consome (`app.ytjobs.co/api/jobs` e `/api/jobs/{id}`), não a API do YouTube. A listagem vem da mais nova para a mais antiga; o coletor filtra vagas ativas de editor, busca o detalhe (descrição em HTML, cliente, salário, experiência e skills), converte o HTML para texto e faz upsert. Ele pula vagas fechadas/expiradas e respeita um intervalo entre requisições (300 ms, com retry).

O dedupe é por `ytjobs-<jobId>` no campo `externalId`; se a mesma vaga aparecer no Telegram e no site, ela é atualizada, não duplicada. O site mostra o badge "YT JOBS" e o botão "Ver a vaga original" leva para a página da vaga no YT Jobs, não para um vídeo.

A reconciliacao usa a **lista completa** do site (não só as 50 vagas salvas na execução). Vagas gerenciadas pelo site que somem da lista ativa recebem uma contagem de ausência; após `--missing-runs` (padrão 2) sincronizações, são **arquivadas** (`active = 0`), não apagadas. O log registra cada caso e o admin mostra "Arquivada" com a opção de reativar. Vagas cadastradas pelo Telegram ou manualmente não são reconciliadas pela lista do site. Se a listagem não vier completa (por `--max-pages`), a reconciliacao é ignorada para não arquivar em massa por falha de leitura.

```bash
# Telegram + site (até 50 novas/atualizações do site) + reconciliacao
npm run sync:ytjobs

# Só o site, até 50 vagas, com reconciliacao
npm run sync:ytjobs -- --site-only

# Só o site, todas as páginas (backfill)
npm run sync:ytjobs -- --site-only --backfill

# Só Telegram
npm run sync:ytjobs -- --telegram-only

# Só reconciliar, sem salvar vagas
npm run sync:ytjobs -- --reconcile-only

# Prever a reconciliacao sem alterar nada
npm run sync:ytjobs -- --reconcile-only --dry-run

# Desativar a reconciliacao nesta execucao
npm run sync:ytjobs -- --no-reconcile

# Definir quantas faltas arquivam (padrão: 2)
npm run sync:ytjobs -- --missing-runs=3

# Atalho do npm
npm run sync:ytjobs:reconcile

# Dry-run do site, até 10 vagas
npm run sync:ytjobs -- --site-only --dry-run --site-limit=10
```

Opções: `--limit=20` (Telegram, máx. 20), `--site-limit=N` (site, padrão 50; `--backfill` ignora o limite), `--max-pages=N` (padrão 20; cada página traz 100 vagas), `--all` (inclui roteirista, designer de thumbnail, gerente de canal etc.), `--dry-run`, `--reconcile-only`, `--no-reconcile` e `--missing-runs=N` (padrão 2; mínimo 1). A reconciliacao busca a listagem completa (até `--max-pages` páginas); se não completar, ela é ignorada.

A YouTube Data API não serve para isso: ela devolve vídeos e canais, não os anúncios do YT Jobs. O site do YT Jobs não tem API pública oficial; o coletor usa os endpoints internos de listagem/detalhe que o site utiliza, então pode precisar de ajuste se o site mudar. O Telegram segue como fonte independente e rápida.

### YouTube (coletor local)

Implementado em `scripts/sync-youtube.ts` + `src/lib/sources/`.

1. No Google Cloud Console, crie ou use um projeto, habilite **YouTube Data API v3** e crie uma **API key** restrita a essa API.
2. Adicione ao `.env.local`:
   `YOUTUBE_API_KEY=***
3. Teste sem salvar nada:
   `npm run sync:youtube -- --dry-run`
4. Colete:
   `npm run sync:youtube`
   Opções: `--days=60` (período), `--limit=25` (até 25 resultados por busca; o máximo é 50) e `--query="vaga editor de video"` (uma busca específica).
5. O coletor usa `search.list` (`type=video`, `order=date`, `publishedAfter`, `relevanceLanguage=pt`, `regionCode=BR`), custa 1 unidade de cota por chamada e faz upsert por `videoId`. Rodar de novo não duplica.
6. Ele extrai nível, formato, remuneração e ferramentas por palavras-chave. Quando não encontra, usa "Não informado" e nenhuma ferramenta. É uma primeira leitura: revise no painel, que já tem edição.
7. Limitação: a API devolve vídeos e Shorts, não posts de comunidade nem anúncios do YT Jobs. Para o quadro de vagas, use o coletor YT Jobs acima.
8. A cota padrão é 10.000 unidades/dia; o log mostra o consumo. A API também tem regras de armazenamento/atualização de dados e atribuição — leia os termos atuais.

### X / Twitter

- A API oficial v2 (`/2/search/recent`) cobre a janela recente (7 dias) e tem planos pagos para volume útil. O tier gratuito é muito limitado para este uso; confira a legislação e o preço atuais.
- Exemplo de consulta: `"vaga editor" OR "vagas de edição" -filter:replies`.
- Use o `id` do post como `externalId` e o link `https://x.com/{user}/status/{id}`.
- Não faça scraping: use a API oficial ou aceite apenas envios manuais.
- Com `X_BEARER_TOKEN` no `.env.local`, rode `npm run sync:x -- --dry-run` (não salva) e depois `npm run sync:x`. A query padrão é `"vaga editor" OR "vagas de edição" -filter:replies`; use `--query="..."` para trocar. O limite por execução é de 10 a 100 resultados.

### LinkedIn, Instagram e portais

Não faça scraping dessas plataformas. Use APIs oficiais quando houver, formulários de candidatura ou ingestão manual. Para um MVP, o caminho mais sustentável é: painel + importação + “sugerir vaga” da comunidade.

### Agendamento

A tarefa `CUTJOB Sync` roda a cada 30 minutos no Windows Task Scheduler, em janela oculta. O script gera um worker PowerShell com o caminho absoluto do `npm`, usa a pasta do projeto como diretório de trabalho e registra tudo em `data\sync.log`.

```powershell
cd C:\Users\LITTL\Desktop\EDITOR-JOBS
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\setup-scheduler.ps1
```

Para remover a tarefa:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\remove-scheduler.ps1
```

A tarefa roda como o usuário atual, com logon interativo; se o computador dormir, o `StartWhenAvailable` executa quando ele voltar. O log fica em `data\sync.log` (ignorado pelo Git). Em Linux/macOS, um cron pode chamar `npm run sync:ytjobs` a cada 30 minutos, ajustando o caminho do projeto.

A reconciliacao arquiva após `--missing-runs` (padrão 2) sincronizacoes sem a vaga aparecer na lista ativa. Vagas arquivadas não são apagadas e podem ser reativadas no admin. Se a fonte falhar ou a listagem não completar, a reconciliacao não roda/é ignorada para não arquivar em massa.

## Fontes e ativação (0.1.5)

- `npm run sources:status` mostra cada fonte, se está configurada/manual, quantas vagas (total/ativas) e o passo a passo.
- O admin tem a seção **Fontes e ativação** com o mesmo resumo.
- O scheduler `CUTJOB Sync` agora roda ytjobs + discord + x; o `data/sync-status.json` inclui o resultado de cada um.
- O health check avisa se uma fonte configurada (Discord/X) falhar; fontes não configuradas ficam como "não configurado".
- Instagram/LinkedIn continuam manuais (sem API pública geral); use Nova vaga ou Importar JSON. Não há scraping.

## Operação e qualidade (4.3)

- Backups: `npm run backup:db` (diário via tarefa `CUTJOB Backup`, 03:00; retenção de 30; `data/backups/`).
- Saúde: `npm run check:health` (a cada 6h via `CUTJOB Health`); confere a última sincronização (3h), o banco não vazio e o backup (2 dias); escreve `data/health.json` e mostra alerta no admin/log.
- Status: o worker do `CUTJOB Sync` escreve `data/sync-status.json` com início, fim, código de saída e sucesso.
- Migrações: o `src/lib/db.ts` tem um runner com `schema_migrations`; ao mudar o schema, adicione uma entrada em `MIGRATIONS` e ele faz backup antes e aplica em transação.
- Qualidade: o admin lista vagas sem nível, remuneração ou ferramentas; o formulário de edição aponta os campos; os coletores imprimem o que falta.

## Versionamento no GitHub

O repositório já tem o remote `origin` em `https://github.com/Erickvincius-dev/CutJob.git`. A `main` é a branch estável. A versão do projeto está no `package.json` (semver) e no bloco de status acima. O script `github-sync.ps1` incrementa o patch a cada atualização (por exemplo, 0.1.0 -> 0.1.1), cria a branch `<sua-branch>-vX.Y.Z`, atualiza `package.json`/`package-lock.json`, faz commit, push, cria a tag `vX.Y.Z` e abre PR com `gh` quando estiver autenticado.

```powershell
cd C:\Users\LITTL\Desktop\EDITOR-JOBS
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\github-sync.ps1 -Message "feat: nova melhoria" -Branch "feat/nova-melhoria"
```

Para ver uma versão antiga: `git fetch --tags` e `git checkout vX.Y.Z`, ou `git switch <branch>-vX.Y.Z`. As branches e tags antigas ficam no GitHub. A versão 0.1.0 foi marcada como `v0.1.0`; cada atualização cria uma tag nova. O script atualiza o bloco de status deste README (data, branch, versão e nº de vagas), adiciona os arquivos, aborta se encontrar `.env`, `.env.local`, `*.db`, `*.log`, `tsconfig.tsbuildinfo` ou os HTMLs de exportação, depois faz commit, push com upstream, tag e abre PR. Para um ajuste rápido direto na main:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\github-sync.ps1 -Message "fix: ajuste" -DirectToMain
```

Branches recomendadas: `feat/...` para novas funcionalidades, `fix/...` para correções e `chore/...` para manutenção. Não use force push na main; se o push falhar por divergência, atualize com `git pull --rebase` e tente novamente. O `.gitignore` já exclui `.env.local`, `data/*.db`, `data/*.db-journal`, `*.log` e `tsconfig.tsbuildinfo`; os HTMLs de exportação também são ignorados.

## Produção

O SQLite em arquivo é ótimo para desenvolvimento, mas **não funciona bem em serverless efêmero** (por exemplo, Vercel), porque o arquivo não persiste entre execuções.

Para produção:

- Opção simples: VPS/contêiner com volume persistente e `next start` (SQLite em `/data/cutjob.db`).
- Opção serverless: troque `src/lib/db.ts` por Postgres (Neon/Supabase) ou Turso/libSQL. As funções de leitura/escrita estão isoladas nesse arquivo; as páginas não acessam SQLite diretamente.
- Configure `NEXT_PUBLIC_SITE_URL` com a URL final para o sitemap.
- Coloque HTTPS, troque `ADMIN_PASSWORD` e `ADMIN_SECRET`, e coloque o painel atrás de HTTPS/limite de tentativas (WAF/rate limit).
- Faça backup do banco e defina retenção/expiração de vagas.
- Lembre-se: o site não verifica a autenticidade das vagas. Em produção, vale revisão/moderação e um aviso claro.

## Próximos passos sugeridos

1. Conferir `data\sync.log` após a primeira execução agendada e reativar no admin qualquer vaga arquivada por engano.
2. Adicionar fila de aprovação para vagas enviadas pelo público.
3. Notificações por e-mail/Discord/Telegram quando bater um filtro salvo.
4. Favoritos e “avisar-me de novas vagas”.
5. Painel de recrutador e login por empresa.
6. Trocar SQLite por Postgres/Turso e adicionar testes de integração.

## Observação sobre os dados

Por padrão o banco começa vazio. `data/demo-jobs.json` contém 10 vagas fictícias e só é carregado com `npm run seed:demo`; os links delas apontam para `example.com`. Para usar de verdade, rode o coletor do YouTube ou cadastre vagas reais com links originais.