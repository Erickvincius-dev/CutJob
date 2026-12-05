# CUTJOB

<!-- AUTOMATION-STATUS:START -->
**Status automÃ¡tico:** branch `chore/github-automation` Â· atualizaÃ§Ã£o 2026-12-05 20:46 Â· 261 vagas ativas
<!-- AUTOMATION-STATUS:END -->

<!-- AUTOMATION-STATUS:START -->
**Status automÃƒÂ¡tico:** branch `chore/github-automation` Ã‚Â· atualizaÃƒÂ§ÃƒÂ£o 2026-12-05 20:45 Ã‚Â· 261 vagas ativas
<!-- AUTOMATION-STATUS:END -->

<!-- AUTOMATION-STATUS:START -->
**Status automÃƒÆ’Ã‚Â¡tico:** branch `chore/github-automation` Ãƒâ€šÃ‚Â· atualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o 2026-12-05 20:44 Ãƒâ€šÃ‚Â· 261 vagas ativas
<!-- AUTOMATION-STATUS:END -->

DiretÃƒÆ’Ã‚Â³rio de vagas para editores de vÃƒÆ’Ã‚Â­deo. O site reÃƒÆ’Ã‚Âºne oportunidades com uma ficha padronizada ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â nÃƒÆ’Ã‚Â­vel, formato, remuneraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e ferramentas ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â e leva o visitante ao link original onde a candidatura ÃƒÆ’Ã‚Â© feita.

Este repositÃƒÆ’Ã‚Â³rio ÃƒÆ’Ã‚Â© a versÃƒÆ’Ã‚Â£o inicial funcional (MVP) do projeto: busca, filtros, pÃƒÆ’Ã‚Â¡gina da vaga, painel administrativo, importaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de vagas e redirecionamento com contagem de cliques.

<!-- AUTOMATION-STATUS:START -->
**Status automÃƒÆ’Ã‚Â¡tico:** branch `main` Ãƒâ€šÃ‚Â· atualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o 2026-12-05 Ãƒâ€šÃ‚Â· 261 vagas ativas
<!-- AUTOMATION-STATUS:END -->

## O que jÃƒÆ’Ã‚Â¡ estÃƒÆ’Ã‚Â¡ pronto

- PÃƒÆ’Ã‚Â¡gina inicial com busca, filtros por fonte, nÃƒÆ’Ã‚Â­vel, formato e ferramenta, ordenaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e estado vazio.
- Cards com origem, nÃƒÆ’Ã‚Â­vel, cliente, remuneraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, ferramentas e data relativa.
- PÃƒÆ’Ã‚Â¡gina da vaga com descriÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o completa, ferramentas, informaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e botÃƒÆ’Ã‚Â£o para a publicaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o original.
- Redirecionamento `302` via `/api/go/[id]`, com incremento de cliques para medir interesse.
- Painel administrativo com login, criaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, ediÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, arquivar/reativar e excluir.
- ValidaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o com Zod, escapes e rotas dinÃƒÆ’Ã‚Â¢micas.
- ImportaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o em lote a partir de JSON.
- Coletor local do YouTube (API oficial) com dedupe por `videoId` e modo dry-run.
- Coletor local do YT Jobs com duas fontes (Telegram + site), dedupe por job ID e link direto para a pÃƒÆ’Ã‚Â¡gina da vaga.
- ReconciliaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do site: apÃƒÆ’Ã‚Â³s duas sincronizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes sem aparecer na lista ativa, a vaga ÃƒÆ’Ã‚Â© arquivada (nÃƒÆ’Ã‚Â£o apagada) e fica no admin para reativaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- Agendamento automÃƒÆ’Ã‚Â¡tico no Windows Task Scheduler, com log em `data/sync.log`.
- Versionamento automatizado no GitHub: o script cria branch, commita, faz push, abre PR, bloqueia arquivos sensÃƒÆ’Ã‚Â­veis e atualiza este status.
- O banco comeÃƒÆ’Ã‚Â§a vazio de propÃƒÆ’Ã‚Â³sito, para nÃƒÆ’Ã‚Â£o misturar dados fictÃƒÆ’Ã‚Â­cios com reais. Dados de demonstraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o opcionais via `npm run seed:demo`.
- SEO bÃƒÆ’Ã‚Â¡sico: sitemap, robots, metadados e JSON-LD `JobPosting` nas pÃƒÆ’Ã‚Â¡ginas.
- Layout responsivo e visual escuro com destaque lime.

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **React 19** (Server Components e Server Actions)
- **Tailwind CSS 4**
- **Zod** para validaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de dados
- **SQLite** via `node:sqlite` (sem serviÃƒÆ’Ã‚Â§o externo para rodar localmente)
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

As credenciais do painel ficam em `.env.local` (nÃƒÆ’Ã‚Â£o versionado). Copie `.env.example` para `.env.local` e defina `ADMIN_USER`, `ADMIN_PASSWORD` e `ADMIN_SECRET` com valores fortes. NÃƒÆ’Ã‚Â£o cole senhas neste README nem commite `.env.local`; se `ADMIN_PASSWORD` nÃƒÆ’Ã‚Â£o estiver definido, o painel recusa o login.

O banco comeÃƒÆ’Ã‚Â§a vazio de propÃƒÆ’Ã‚Â³sito, para nÃƒÆ’Ã‚Â£o misturar dados fictÃƒÆ’Ã‚Â­cios com reais. Para recomeÃƒÆ’Ã‚Â§ar:

```bash
npm run reset
```

Para ver o layout com as 10 demonstraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes:

```bash
npm run seed:demo
```

## Cadastrando vagas

### Pelo painel

1. Entre em `/admin`.
2. Preencha tÃƒÆ’Ã‚Â­tulo, cliente (opcional), fonte, referÃƒÆ’Ã‚Âªncia da fonte, link, nÃƒÆ’Ã‚Â­vel, formato, remuneraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, data, descriÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e ao menos uma ferramenta.
3. Clique em **Publicar vaga**. A vaga aparece no site imediatamente.

O link original ÃƒÆ’Ã‚Â© obrigatÃƒÆ’Ã‚Â³rio e ÃƒÆ’Ã‚Â© o destino do botÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œVer a vaga originalÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.

### Por arquivo JSON

Crie um arquivo como `data/jobs.json` com um array de vagas (ou um objeto com a chave `jobs`):

```json
[
  {
    "title": "Editor de vÃƒÆ’Ã‚Â­deo para podcast",
    "description": "Projeto de corte vertical para 6 clips por episÃƒÆ’Ã‚Â³dio...",
    "client": "Nome do cliente",
    "source": "discord",
    "sourceLabel": "Servidor Exemplo ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢ #vagas",
    "sourceUrl": "https://...",
    "level": "iniciante",
    "employmentType": "remoto",
    "salary": "R$ 2.000/mÃƒÆ’Ã‚Âªs",
    "tools": ["capcut", "premiere-pro"],
    "postedAt": "2026-12-05"
  }
]
```

Valores aceitos:

- `source`: `discord`, `youtube`, `ytjobs`, `x`, `linkedin`, `instagram`, `site`
- `level`: `iniciante`, `intermediario`, `avancado`, `qualquer`, `nao-informado`
- `employmentType`: `remoto`, `hibrido`, `presencial`, `qualquer`, `nao-informado`
- `tools`: `premiere-pro`, `after-effects`, `davinci-resolve`, `final-cut-pro`, `capcut`, `motion`, `fusion`, `blender`, `audition`, `photoshop`, `illustrator`. Em importaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, o campo ÃƒÆ’Ã‚Â© opcional; no painel, ÃƒÆ’Ã‚Â© obrigatÃƒÆ’Ã‚Â³rio ao menos uma ferramenta.

Importe:

```bash
npm run import -- data/jobs.json
```

O campo opcional `externalId` permite atualizar a mesma vaga em execuÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes futuras. Sem ele, o sistema usa a origem + URL como chave de desduplicaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. O `npm run import` ÃƒÆ’Ã‚Â© idempotente por esse par.

## Estrutura

```text
src/
  app/
    page.tsx                 # diretÃƒÆ’Ã‚Â³rio + filtros + seÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes institucionais
    admin/page.tsx           # painel autenticado
    admin/editar/[id]/page.tsx
    vaga/[slug]/page.tsx     # ficha da vaga + JSON-LD
    api/go/[id]/route.ts     # 302 para a origem + contador
    actions.ts               # Server Actions (login, criar, editar, arquivar, excluir)
    layout.tsx
    globals.css
  components/                # cards, filtros, formulÃƒÆ’Ã‚Â¡rios, cabeÃƒÆ’Ã‚Â§alho, footer
  lib/
    db.ts                    # camada de dados SQLite
    job-schema.ts            # validaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o
    constants.ts             # fontes, nÃƒÆ’Ã‚Â­veis, ferramentas e labels
    auth.ts                  # sessÃƒÆ’Ã‚Â£o assinada com HMAC
    sources/
      youtube.ts             # normalizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o dos itens da YouTube API
      youtube-sync.ts        # busca, dedupe e upsert
      ytjobs.ts              # leitura do canal Telegram do YT Jobs
      ytjobs-site.ts         # listagem/detalhe do site do YT Jobs
  data/
    demo-jobs.json           # sÃƒÆ’Ã‚Â³ ÃƒÆ’Ã‚Â© usado por npm run seed:demo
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

O botÃƒÆ’Ã‚Â£o nÃƒÆ’Ã‚Â£o aponta direto para o link externo: ele passa por `/api/go/[id]`. A rota:

1. Busca a vaga.
2. Incrementa `clicks`.
3. Responde `302` para `sourceUrl`.

Assim vocÃƒÆ’Ã‚Âª consegue medir quantas pessoas clicaram em cada vaga sem colocar links rastreados em todas as fontes. O redirecionamento ÃƒÆ’Ã‚Â© 302, entÃƒÆ’Ã‚Â£o o navegador segue para o site original normalmente.

## Fontes: o que estÃƒÆ’Ã‚Â¡ pronto e o que falta

O YouTube e o YT Jobs tÃƒÆ’Ã‚Âªm coletores locais. Discord e X continuam no plano; o contrato comum e os detalhes de cada fonte estÃƒÆ’Ã‚Â£o abaixo. Cadastro manual e importaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o JSON continuam funcionando.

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

O `saveJob` jÃƒÆ’Ã‚Â¡ faz upsert e atualiza ferramentas. Um coletor sÃƒÆ’Ã‚Â³ precisa buscar, limpar, classificar (quando possÃƒÆ’Ã‚Â­vel) e chamar `saveJob`.

### Discord

- Crie um aplicativo no Discord Developer Portal, adicione um bot e convide para os servidores de vagas com as permissÃƒÆ’Ã‚Âµes de leitura de mensagens e histÃƒÆ’Ã‚Â³rico.
- Ative a *Message Content Intent* (privileged) quando precisar do texto.
- Para leitura em lote: `GET /api/v10/guilds/{guild_id}/channels/{channel_id}/messages?after={last_id}&limit=100` usando o token do bot.
- Para tempo real: Gateway `MESSAGE_CREATE`.
- Use `message.id` como `externalId`, monte `sourceLabel` com servidor/canal e salve o link `https://discord.com/channels/{guild_id}/{channel_id}/{message_id}`.
- SÃƒÆ’Ã‚Â³ colete canais e servidores onde vocÃƒÆ’Ã‚Âª tem permissÃƒÆ’Ã‚Â£o e que permitem; respeite limites de taxa e o ToS.

### YT Jobs (coletor local)

O YT Jobs entra por duas fontes, no mesmo banco e com o mesmo dedupe por ID do job:

1. **Telegram** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â canal pÃƒÆ’Ã‚Âºblico do YT Jobs (`t.me/s/yt_jobs_co`), lido pela prÃƒÆ’Ã‚Â©-visualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. Pega as ÃƒÆ’Ã‚Âºltimas 20 publicaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, filtra vagas de editor (use `--all` para incluir outros cargos) e salva o link direto `ytjobs.co/job/...`.
2. **Site do YT Jobs** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â usa a listagem e as pÃƒÆ’Ã‚Â¡ginas de detalhe dos endpoints que o prÃƒÆ’Ã‚Â³prio site do ytjobs.co consome (`app.ytjobs.co/api/jobs` e `/api/jobs/{id}`), nÃƒÆ’Ã‚Â£o a API do YouTube. A listagem vem da mais nova para a mais antiga; o coletor filtra vagas ativas de editor, busca o detalhe (descriÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o em HTML, cliente, salÃƒÆ’Ã‚Â¡rio, experiÃƒÆ’Ã‚Âªncia e skills), converte o HTML para texto e faz upsert. Ele pula vagas fechadas/expiradas e respeita um intervalo entre requisiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes (300 ms, com retry).

O dedupe ÃƒÆ’Ã‚Â© por `ytjobs-<jobId>` no campo `externalId`; se a mesma vaga aparecer no Telegram e no site, ela ÃƒÆ’Ã‚Â© atualizada, nÃƒÆ’Ã‚Â£o duplicada. O site mostra o badge "YT JOBS" e o botÃƒÆ’Ã‚Â£o "Ver a vaga original" leva para a pÃƒÆ’Ã‚Â¡gina da vaga no YT Jobs, nÃƒÆ’Ã‚Â£o para um vÃƒÆ’Ã‚Â­deo.

A reconciliacao usa a **lista completa** do site (nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â³ as 50 vagas salvas na execuÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o). Vagas gerenciadas pelo site que somem da lista ativa recebem uma contagem de ausÃƒÆ’Ã‚Âªncia; apÃƒÆ’Ã‚Â³s `--missing-runs` (padrÃƒÆ’Ã‚Â£o 2) sincronizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, sÃƒÆ’Ã‚Â£o **arquivadas** (`active = 0`), nÃƒÆ’Ã‚Â£o apagadas. O log registra cada caso e o admin mostra "Arquivada" com a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de reativar. Vagas cadastradas pelo Telegram ou manualmente nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o reconciliadas pela lista do site. Se a listagem nÃƒÆ’Ã‚Â£o vier completa (por `--max-pages`), a reconciliacao ÃƒÆ’Ã‚Â© ignorada para nÃƒÆ’Ã‚Â£o arquivar em massa por falha de leitura.

```bash
# Telegram + site (atÃƒÆ’Ã‚Â© 50 novas/atualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes do site) + reconciliacao
npm run sync:ytjobs

# SÃƒÆ’Ã‚Â³ o site, atÃƒÆ’Ã‚Â© 50 vagas, com reconciliacao
npm run sync:ytjobs -- --site-only

# SÃƒÆ’Ã‚Â³ o site, todas as pÃƒÆ’Ã‚Â¡ginas (backfill)
npm run sync:ytjobs -- --site-only --backfill

# SÃƒÆ’Ã‚Â³ Telegram
npm run sync:ytjobs -- --telegram-only

# SÃƒÆ’Ã‚Â³ reconciliar, sem salvar vagas
npm run sync:ytjobs -- --reconcile-only

# Prever a reconciliacao sem alterar nada
npm run sync:ytjobs -- --reconcile-only --dry-run

# Desativar a reconciliacao nesta execucao
npm run sync:ytjobs -- --no-reconcile

# Definir quantas faltas arquivam (padrÃƒÆ’Ã‚Â£o: 2)
npm run sync:ytjobs -- --missing-runs=3

# Atalho do npm
npm run sync:ytjobs:reconcile

# Dry-run do site, atÃƒÆ’Ã‚Â© 10 vagas
npm run sync:ytjobs -- --site-only --dry-run --site-limit=10
```

OpÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes: `--limit=20` (Telegram, mÃƒÆ’Ã‚Â¡x. 20), `--site-limit=N` (site, padrÃƒÆ’Ã‚Â£o 50; `--backfill` ignora o limite), `--max-pages=N` (padrÃƒÆ’Ã‚Â£o 20; cada pÃƒÆ’Ã‚Â¡gina traz 100 vagas), `--all` (inclui roteirista, designer de thumbnail, gerente de canal etc.), `--dry-run`, `--reconcile-only`, `--no-reconcile` e `--missing-runs=N` (padrÃƒÆ’Ã‚Â£o 2; mÃƒÆ’Ã‚Â­nimo 1). A reconciliacao busca a listagem completa (atÃƒÆ’Ã‚Â© `--max-pages` pÃƒÆ’Ã‚Â¡ginas); se nÃƒÆ’Ã‚Â£o completar, ela ÃƒÆ’Ã‚Â© ignorada.

A YouTube Data API nÃƒÆ’Ã‚Â£o serve para isso: ela devolve vÃƒÆ’Ã‚Â­deos e canais, nÃƒÆ’Ã‚Â£o os anÃƒÆ’Ã‚Âºncios do YT Jobs. O site do YT Jobs nÃƒÆ’Ã‚Â£o tem API pÃƒÆ’Ã‚Âºblica oficial; o coletor usa os endpoints internos de listagem/detalhe que o site utiliza, entÃƒÆ’Ã‚Â£o pode precisar de ajuste se o site mudar. O Telegram segue como fonte independente e rÃƒÆ’Ã‚Â¡pida.

### YouTube (coletor local)

Implementado em `scripts/sync-youtube.ts` + `src/lib/sources/`.

1. No Google Cloud Console, crie ou use um projeto, habilite **YouTube Data API v3** e crie uma **API key** restrita a essa API.
2. Adicione ao `.env.local`:
   `YOUTUBE_API_KEY=***
3. Teste sem salvar nada:
   `npm run sync:youtube -- --dry-run`
4. Colete:
   `npm run sync:youtube`
   OpÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes: `--days=60` (perÃƒÆ’Ã‚Â­odo), `--limit=25` (atÃƒÆ’Ã‚Â© 25 resultados por busca; o mÃƒÆ’Ã‚Â¡ximo ÃƒÆ’Ã‚Â© 50) e `--query="vaga editor de video"` (uma busca especÃƒÆ’Ã‚Â­fica).
5. O coletor usa `search.list` (`type=video`, `order=date`, `publishedAfter`, `relevanceLanguage=pt`, `regionCode=BR`), custa 1 unidade de cota por chamada e faz upsert por `videoId`. Rodar de novo nÃƒÆ’Ã‚Â£o duplica.
6. Ele extrai nÃƒÆ’Ã‚Â­vel, formato, remuneraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e ferramentas por palavras-chave. Quando nÃƒÆ’Ã‚Â£o encontra, usa "NÃƒÆ’Ã‚Â£o informado" e nenhuma ferramenta. ÃƒÆ’Ã¢â‚¬Â° uma primeira leitura: revise no painel, que jÃƒÆ’Ã‚Â¡ tem ediÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
7. LimitaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o: a API devolve vÃƒÆ’Ã‚Â­deos e Shorts, nÃƒÆ’Ã‚Â£o posts de comunidade nem anÃƒÆ’Ã‚Âºncios do YT Jobs. Para o quadro de vagas, use o coletor YT Jobs acima.
8. A cota padrÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© 10.000 unidades/dia; o log mostra o consumo. A API tambÃƒÆ’Ã‚Â©m tem regras de armazenamento/atualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de dados e atribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â leia os termos atuais.

### X / Twitter

- A API oficial v2 (`/2/search/recent`) cobre a janela recente (7 dias) e tem planos pagos para volume ÃƒÆ’Ã‚Âºtil. O tier gratuito ÃƒÆ’Ã‚Â© muito limitado para este uso; confira a legislaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e o preÃƒÆ’Ã‚Â§o atuais.
- Exemplo de consulta: `"vaga editor" OR "vagas de ediÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o" -filter:replies`.
- Use o `id` do post como `externalId` e o link `https://x.com/{user}/status/{id}`.
- NÃƒÆ’Ã‚Â£o faÃƒÆ’Ã‚Â§a scraping: use a API oficial ou aceite apenas envios manuais.

### LinkedIn, Instagram e portais

NÃƒÆ’Ã‚Â£o faÃƒÆ’Ã‚Â§a scraping dessas plataformas. Use APIs oficiais quando houver, formulÃƒÆ’Ã‚Â¡rios de candidatura ou ingestÃƒÆ’Ã‚Â£o manual. Para um MVP, o caminho mais sustentÃƒÆ’Ã‚Â¡vel ÃƒÆ’Ã‚Â©: painel + importaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o + ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œsugerir vagaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â da comunidade.

### Agendamento

A tarefa `CUTJOB Sync` roda a cada 30 minutos no Windows Task Scheduler. O script gera um worker com o caminho absoluto do `npm` e registra tudo em `data\sync.log`.

```powershell
cd C:\Users\LITTL\Desktop\EDITOR-JOBS
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\setup-scheduler.ps1
```

Para remover a tarefa:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\remove-scheduler.ps1
```

A tarefa roda como o usuÃƒÆ’Ã‚Â¡rio atual, com logon interativo; se o computador dormir, o `StartWhenAvailable` executa quando ele voltar. O log fica em `data\sync.log` (ignorado pelo Git). Em Linux/macOS, um cron pode chamar `npm run sync:ytjobs` a cada 30 minutos, ajustando o caminho do projeto.

A reconciliacao arquiva apÃƒÆ’Ã‚Â³s `--missing-runs` (padrÃƒÆ’Ã‚Â£o 2) sincronizacoes sem a vaga aparecer na lista ativa. Vagas arquivadas nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o apagadas e podem ser reativadas no admin. Se a fonte falhar ou a listagem nÃƒÆ’Ã‚Â£o completar, a reconciliacao nÃƒÆ’Ã‚Â£o roda/ÃƒÆ’Ã‚Â© ignorada para nÃƒÆ’Ã‚Â£o arquivar em massa.

## Versionamento no GitHub

O repositÃƒÆ’Ã‚Â³rio jÃƒÆ’Ã‚Â¡ tem o remote `origin` em `https://github.com/Erickvincius-dev/CutJob.git`. A `main` ÃƒÆ’Ã‚Â© a branch estÃƒÆ’Ã‚Â¡vel. Para cada mudanÃƒÆ’Ã‚Â§a, use uma branch e o script:

```powershell
cd C:\Users\LITTL\Desktop\EDITOR-JOBS
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\github-sync.ps1 -Message "feat: nova melhoria" -Branch "feat/nova-melhoria"
```

O script atualiza o bloco de status deste README (data, branch e nÃƒâ€šÃ‚Âº de vagas), adiciona os arquivos, aborta se encontrar `.env`, `.env.local`, `*.db`, `*.log`, `tsconfig.tsbuildinfo` ou os HTMLs de exportaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, depois faz commit, push com upstream e abre PR com `gh` se estiver autenticado. Para um ajuste rÃƒÆ’Ã‚Â¡pido direto na main:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\github-sync.ps1 -Message "fix: ajuste" -DirectToMain
```

Branches recomendadas: `feat/...` para novas funcionalidades, `fix/...` para correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e `chore/...` para manutenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. NÃƒÆ’Ã‚Â£o use force push na main; se o push falhar por divergÃƒÆ’Ã‚Âªncia, atualize com `git pull --rebase` e tente novamente. O `.gitignore` jÃƒÆ’Ã‚Â¡ exclui `.env.local`, `data/*.db`, `data/*.db-journal`, `*.log` e `tsconfig.tsbuildinfo`; os HTMLs de exportaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o tambÃƒÆ’Ã‚Â©m sÃƒÆ’Ã‚Â£o ignorados.

## ProduÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o

O SQLite em arquivo ÃƒÆ’Ã‚Â© ÃƒÆ’Ã‚Â³timo para desenvolvimento, mas **nÃƒÆ’Ã‚Â£o funciona bem em serverless efÃƒÆ’Ã‚Âªmero** (por exemplo, Vercel), porque o arquivo nÃƒÆ’Ã‚Â£o persiste entre execuÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes.

Para produÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:

- OpÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o simples: VPS/contÃƒÆ’Ã‚Âªiner com volume persistente e `next start` (SQLite em `/data/cutjob.db`).
- OpÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o serverless: troque `src/lib/db.ts` por Postgres (Neon/Supabase) ou Turso/libSQL. As funÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de leitura/escrita estÃƒÆ’Ã‚Â£o isoladas nesse arquivo; as pÃƒÆ’Ã‚Â¡ginas nÃƒÆ’Ã‚Â£o acessam SQLite diretamente.
- Configure `NEXT_PUBLIC_SITE_URL` com a URL final para o sitemap.
- Coloque HTTPS, troque `ADMIN_PASSWORD` e `ADMIN_SECRET`, e coloque o painel atrÃƒÆ’Ã‚Â¡s de HTTPS/limite de tentativas (WAF/rate limit).
- FaÃƒÆ’Ã‚Â§a backup do banco e defina retenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/expiraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de vagas.
- Lembre-se: o site nÃƒÆ’Ã‚Â£o verifica a autenticidade das vagas. Em produÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, vale revisÃƒÆ’Ã‚Â£o/moderaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e um aviso claro.

## PrÃƒÆ’Ã‚Â³ximos passos sugeridos

1. Conferir `data\sync.log` apÃƒÆ’Ã‚Â³s a primeira execuÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o agendada e reativar no admin qualquer vaga arquivada por engano.
2. Adicionar fila de aprovaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o para vagas enviadas pelo pÃƒÆ’Ã‚Âºblico.
3. NotificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes por e-mail/Discord/Telegram quando bater um filtro salvo.
4. Favoritos e ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œavisar-me de novas vagasÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.
5. Painel de recrutador e login por empresa.
6. Trocar SQLite por Postgres/Turso e adicionar testes de integraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.

## ObservaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o sobre os dados

Por padrÃƒÆ’Ã‚Â£o o banco comeÃƒÆ’Ã‚Â§a vazio. `data/demo-jobs.json` contÃƒÆ’Ã‚Â©m 10 vagas fictÃƒÆ’Ã‚Â­cias e sÃƒÆ’Ã‚Â³ ÃƒÆ’Ã‚Â© carregado com `npm run seed:demo`; os links delas apontam para `example.com`. Para usar de verdade, rode o coletor do YouTube ou cadastre vagas reais com links originais.