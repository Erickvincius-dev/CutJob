#!/usr/bin/env python3
"""Gera o 'PDF RESUMO.pdf' do projeto CutJob a partir de um snapshot fixo.

Uso:
    python3 scripts/gerar-resumo-pdf.py

Dependência (primeira vez):
    python3 -m pip install reportlab
"""

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "PDF RESUMO.pdf"

DARK = colors.HexColor("#0f172a")
DARK_2 = colors.HexColor("#1e293b")
INK = colors.HexColor("#1f2937")
MUTED = colors.HexColor("#5b6472")
LINE = colors.HexColor("#d7dce3")
ZEBRA = colors.HexColor("#f6f8fa")
LIME = colors.HexColor("#a3e635")
LIME_DARK = colors.HexColor("#4d7c0f")
GREEN_BG = colors.HexColor("#f0fdf4")
GREEN_LINE = colors.HexColor("#16a34a")
AMBER_BG = colors.HexColor("#fffbeb")
AMBER_LINE = colors.HexColor("#d97706")
RED_BG = colors.HexColor("#fef2f2")
RED_LINE = colors.HexColor("#b91c1c")
BLUE_BG = colors.HexColor("#eff6ff")
BLUE_LINE = colors.HexColor("#1d4ed8")

PAGE_W, PAGE_H = A4
MARGIN_X = 18 * mm
CONTENT_W = PAGE_W - 2 * MARGIN_X


def st(name, **kw):
    base = dict(
        fontName="Helvetica",
        fontSize=9,
        leading=12.2,
        textColor=INK,
        spaceAfter=5,
    )
    base.update(kw)
    return ParagraphStyle(name, **base)


body = st("body")
body_small = st("body_small", fontSize=8.2, leading=10.6, spaceAfter=3)
bullet = st("bullet", leftIndent=10, firstLineIndent=-8, spaceAfter=2.5)
h1 = st(
    "h1",
    fontName="Helvetica-Bold",
    fontSize=16,
    leading=20,
    textColor=colors.white,
    backColor=DARK,
    borderPadding=(6, 6, 6, 6),
    spaceBefore=18,
    spaceAfter=10,
)
h2 = st(
    "h2",
    fontName="Helvetica-Bold",
    fontSize=12,
    leading=15,
    textColor=DARK,
    spaceBefore=12,
    spaceAfter=1,
)
h3 = st(
    "h3",
    fontName="Helvetica-Bold",
    fontSize=9.8,
    leading=12.5,
    textColor=DARK_2,
    spaceBefore=8,
    spaceAfter=2,
)
cell = st("cell", fontSize=7.7, leading=9.6, spaceAfter=0)
cell_bold = st("cell_bold", fontSize=7.7, leading=9.6, spaceAfter=0, fontName="Helvetica-Bold")
cell_c = st("cell_c", fontSize=7.7, leading=9.6, spaceAfter=0, alignment=TA_LEFT)
head = st(
    "head",
    fontName="Helvetica-Bold",
    fontSize=7.7,
    leading=9.6,
    textColor=colors.white,
    spaceAfter=0,
)
code = st("code", fontName="Courier", fontSize=7.2, leading=9.2, spaceAfter=0)
callout_text = st("callout_text", fontSize=8.6, leading=11.4, spaceAfter=0)
cover_kicker = st(
    "cover_kicker",
    fontName="Helvetica-Bold",
    fontSize=8,
    leading=10,
    textColor=LIME,
    spaceAfter=4,
)
cover_title = st(
    "cover_title",
    fontName="Helvetica-Bold",
    fontSize=24,
    leading=29,
    textColor=colors.white,
    spaceAfter=6,
)
cover_sub = st(
    "cover_sub",
    fontSize=10.5,
    leading=14,
    textColor=colors.HexColor("#dbe3ee"),
    spaceAfter=8,
)
cover_meta = st(
    "cover_meta",
    fontSize=7.8,
    leading=10.5,
    textColor=colors.HexColor("#a9b4c6"),
    spaceAfter=0,
)
stat_num = st(
    "stat_num",
    fontName="Helvetica-Bold",
    fontSize=19,
    leading=22,
    textColor=DARK,
    alignment=1,
    spaceAfter=0,
)
stat_label = st(
    "stat_label",
    fontSize=7.6,
    leading=9.6,
    textColor=MUTED,
    alignment=1,
    spaceAfter=0,
)


def para(text, style=body):
    return Paragraph(text, style)


def bullet_list(items, style=bullet):
    return Paragraph(
        '<br/>'.join(f'&bull;&nbsp; {item}' for item in items),
        style,
    )


def table(rows, widths, header=True, first_col_bold=False, font="cell"):
    data = []
    for r, row in enumerate(rows):
        out = []
        for c, value in enumerate(row):
            if isinstance(value, Paragraph):
                out.append(value)
                continue
            if r == 0 and header:
                out.append(Paragraph(str(value), head))
            elif c == 0 and first_col_bold:
                out.append(Paragraph(str(value), cell_bold))
            else:
                out.append(Paragraph(str(value), cell))
        data.append(out)
    t = Table(data, colWidths=widths, repeatRows=1 if header else 0)
    cmds = [
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.4, LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]
    if header:
        cmds += [
            ("BACKGROUND", (0, 0), (-1, 0), DARK),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ]
    if zebra_rows and len(data) > (1 if header else 0):
        start = 1 if header else 0
        cmds.append(("ROWBACKGROUNDS", (0, start), (-1, -1), [colors.white, ZEBRA]))
    t.setStyle(TableStyle(cmds))
    return t


zebra_rows = True


def callout(title, text, bg=GREEN_BG, line=GREEN_LINE, title_color=GREEN_LINE):
    tc = colors.HexColor(title_color) if isinstance(title_color, str) else title_color
    inner = Paragraph(
        f'<font color="{tc.hexval()}"><b>{title}</b></font><br/>{text}',
        callout_text,
    )
    t = Table([[inner]], colWidths=[CONTENT_W])
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), bg),
                ("LINEBEFORE", (0, 0), (0, -1), 3, line),
                ("LEFTPADDING", (0, 0), (-1, -1), 9),
                ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ]
        )
    )
    return t


def h2_block(text):
    return [Paragraph(text, h2), HRFlowableThin()]


def HRFlowableThin():
    from reportlab.platypus import HRFlowable

    return HRFlowable(width="100%", thickness=1.1, color=LIME, spaceBefore=1, spaceAfter=7)


def page_bg(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(0.5)
    canvas.line(MARGIN_X, 16 * mm, PAGE_W - MARGIN_X, 16 * mm)
    canvas.setFont("Helvetica", 7.2)
    canvas.setFillColor(MUTED)
    canvas.drawString(
        MARGIN_X,
        11.5 * mm,
        "CUTJOB · Resumo do projeto · snapshot 08/12/2026 · v0.1.5",
    )
    canvas.drawRightString(PAGE_W - MARGIN_X, 11.5 * mm, f"Página {doc.page}")
    canvas.restoreState()


story = []

# ---------------------------------------------------------------- capa
cover_rows = [
    [para("CUTJOB · RESUMO DO PROJETO", cover_kicker)],
    [para("Site de vagas para editores de vídeo", cover_title)],
    [
        para(
            "Um painel público que reúne oportunidades de edição de vídeo, organiza por nível, "
            "formato, remuneração e ferramentas, e leva o candidato para a vaga original com um clique.",
            cover_sub,
        )
    ],
    [
        para(
        "Snapshot de 08/12/2026 · versão 0.1.5 · tag v0.1.5 · PR #6 mergeado em main · PR #5 também merged",
        cover_meta,
        )
    ],
]
cover = Table(cover_rows, colWidths=[CONTENT_W])
cover.setStyle(
    TableStyle(
        [
            ("BACKGROUND", (0, 0), (-1, -1), DARK),
            ("LEFTPADDING", (0, 0), (-1, -1), 15),
            ("RIGHTPADDING", (0, 0), (-1, -1), 15),
            ("TOPPADDING", (0, 0), (-1, -1), 14),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 14),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ]
    )
)
story.append(cover)
story.append(Spacer(1, 8))

stats = Table(
    [
        [
            para("271", stat_num),
            para("257", stat_num),
            para("14", stat_num),
            para("28", stat_num),
        ],
        [
            para("vagas no banco", stat_label),
            para("ativas hoje", stat_label),
            para("arquivadas", stat_label),
            para("arquivos no PR #6", stat_label),
        ],
    ],
    colWidths=[CONTENT_W / 4.0] * 4,
)
stats.setStyle(
    TableStyle(
        [
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f1f5f9")),
            ("BOX", (0, 0), (-1, -1), 0.5, LINE),
            ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.white),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("TOPPADDING", (0, 0), (-1, -1), 8),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ]
    )
)
story.append(stats)
story.append(Spacer(1, 8))

story.append(
    callout(
        "Leitura rápida",
        "O projeto funciona localmente e foi versionado até a 0.1.5. O banco tem 271 vagas, "
        "todas de origem YT Jobs: 264 coletadas pelo site e 7 pelo Telegram. Discord e X ainda "
        "não estão configurados; Instagram e LinkedIn são manuais, sem scraping. O próximo "
        "decisivo não é código, é escolher onde hospedar e como o banco vai sobreviver a isso.",
        bg=BLUE_BG,
        line=BLUE_LINE,
        title_color="#1d4ed8",
    )
)
story.append(Spacer(1, 6))
story.append(
    para(
        "Documento gerado para resumir o estado do projeto. Não inclui segredos: a senha do painel, "
        "o segredo de sessão e as chaves de API ficam no .env.local, fora do Git. Os números de vagas "
        "são um snapshot e mudam a cada coleta.",
        body_small,
    )
)

story.append(PageBreak())

# ---------------------------------------------------------------- 1
story.append(para("1. Resumo executivo", h1))
story.append(
    para(
        "O CUTJOB é um site próprio de vagas para editores de vídeo. A ideia é juntar em uma "
        "só lista o que hoje espalha-se por Discord, YouTube Jobs, X, LinkedIn e Instagram, com "
        "uma ficha padronizada: origem, nível, formato, remuneração, cliente, descrição, ferramentas "
        "e o link exato do anúncio. Quem procura vê as vagas abertas; quem quer publicar usa o painel; "
        "cada clique no botão de candidatura é contado antes de enviar a pessoa para o site original."
    )
)
story.append(
    para(
        "O que estava pronto antes desta atualização: a estrutura do Next.js, os dois coletores do "
        "YT Jobs (site e Telegram), a backfill e a validação, a reconcilição que arquiva em vez de "
        "apagar, o agendamento no Windows Task Scheduler, a paginação, a revisão de fichas "
        "incompletas, os backups, o health check e o runner de migrações. A 0.1.5 somou a visão "
        "única de fontes no admin e no terminal, o scheduler passou a rodar ytjobs + discord + x e "
        "o health passou a avisar se uma fonte configurada falhar."
    )
)

story.append(para("Na prática", h2))
story.append(
    table(
        [
            ["Quem", "O que faz"],
            ["Candidato", "Abre a home, busca e filtra, lê a ficha e clica em “Ver a vaga original”. O clique é registrado e o navegador vai para o anúncio."],
            ["Publicador / cliente", "Publica a vaga no /admin ou envia um JSON; o site publica na hora e o coletor mantém as fontes atualizadas."],
            ["Operador", "Roda os syncs, confere o status, lê os logs, faz backup, revisa vagas arquivadas e, se quiser, migra o banco para produção."],
        ],
        [CONTENT_W * 0.22, CONTENT_W * 0.78],
        first_col_bold=True,
    )
)
story.append(Spacer(1, 6))
story.append(
    callout(
        "O ponto de atenção",
        "O projeto é um app com servidor (rotas, admin, redirecionamento) e um banco em arquivo "
        "(SQLite). Isso é ótimo para rodar na máquina, mas impede tratá-lo como site estático e "
        "impede o SQLite em hospedagem serverless efêmera. A decisão de hospedagem vem depois, na seção 9.",
        bg=AMBER_BG,
        line=AMBER_LINE,
        title_color="#b45309",
    )
)

# ---------------------------------------------------------------- 2
story.append(para("2. O que é o projeto e qual problema ele resolve", h1))
story.append(
    para(
        "Hoje um editor que procura trabalho abre várias abas: o canal do YT Jobs no Telegram, o site "
        "do YT Jobs, servidores de Discord, o X e às vezes LinkedIn ou Instagram. Cada lugar mostra "
        "a vaga de um jeito, com níveis e ferramentas diferentes, e o candidato precisa recolar tudo "
        "na cabeça. Além disso, não dá para saber quantos cliques uma vaga recebeu nem revisar "
        "rapidamente fichas incompletas."
    )
)
story.append(
    para(
        "O CUTJOB resolve isso com uma board única, ficha única e um caminho único para a candidatura. "
        "O site não substitui o anúncio: ele organiza e aponta para o original, preservando a fonte "
        "e evitando que o projeto dependa de uma única plataforma."
    )
)

story.append(para("Stack", h2))
story.append(
    table(
        [
            ["Camada", "Escolha", "Por que"],
            ["Framework", "Next.js 16 (App Router)", "Rotas, server components, server actions e API route em um só lugar."],
            ["Interface", "React 19 + Tailwind CSS 4", "Tela responsiva, visual escuro com destaque lime, sem build step extra."],
            ["Linguagem", "TypeScript 5.9", "Tipos nas bordas: request, banco, coletor e resposta de API."],
            ["Validação", "Zod", "Mesma regra no import de JSON e no formulário do admin."],
            ["Banco", "SQLite via node:sqlite", "Zero serviço externo, arquivo simples, ideal para local e para VPS com volume."],
            ["Modelo", "node:sqlite + migrations", "Runner versionado com backup antes de mudar schema."],
            ["Tipografia", "next/font (Archivo e Inter)", "Fontes locais, sem request externo."],
        ],
        [CONTENT_W * 0.18, CONTENT_W * 0.32, CONTENT_W * 0.5],
        first_col_bold=True,
    )
)

# ---------------------------------------------------------------- 3
story.append(para("3. O que já foi feito", h1))
story.append(
    para(
        "O trabalho veio em etapas. A tabela abaixo resume o que existe hoje no repositório; a última "
        "coluna mostra se a etapa está implementada ou só planejada."
    )
)
story.append(
    table(
        [
            ["#", "Etapa", "O que entrou", "Status"],
            ["1", "Estrutura inicial e ficha padrão", "Home com busca e filtros, página da vaga, /admin com login, CRUD, import JSON e campos de origem, nível, formato, remuneração, cliente, descrição, ferramentas e link original.", "Feito"],
            ["2", "Primeiras fontes", "Tentativa com a API do YouTube: ela devolve vídeos e canais, não os anúncios do YT Jobs, então não serve. Entrou o coletor do canal Telegram do YT Jobs (últimas 20 publicações, filtro de editor).", "Feito"],
            ["3", "Coletor do site do YT Jobs", "Endpoints internos de listagem e detalhe, conversão de HTML para texto, mapeamento de nível/salário/ferramentas e upsert por job ID. Mesma vaga do Telegram e do site atualiza em vez de duplicar.", "Feito"],
            ["4", "Backfill e validação", "Primeira leitura: 246 novas + 12 atualizadas. Backfill final: 1 nova + 260 atualizadas, 0 falhas, 261 vagas. Ficha e redirecionamento para ytjobs.co/job/... testados.", "Feito"],
            ["5", "Reconciliação e agendamento", "Listagem completa, contador de ausência, arquivo após 2 execuções (não apaga), log e reativação no admin. Tarefa CUTJOB Sync a cada 30 min, com log em data/sync.log.", "Feito"],
            ["6", "Qualidade e operação (4.3)", "Paginação “Ver mais” (300 por página), revisão de fichas sem nível/remuneração/ferramentas, import com relatório de erros, backups diários, health a cada 6h, status da sincronização e runner de migrações.", "Feito"],
            ["7", "0.1.5 – fontes e operação", "Seção Fontes no /admin, comando npm run sources:status, scheduler rodando ytjobs + discord + x, health por fonte e README atualizado.", "Feito"],
            ["8", "GitHub e entrega", "Tag v0.1.5 em 01c5748; PR #6 mergeado em main (merge 74c62fe), 28 arquivos, +1537/-66, CI build pass. PR #5 (0.1.4) também apareceu como merged porque a 0.1.4 já estava no #6.", "Feito / mergeado"],
        ],
        [CONTENT_W * 0.05, CONTENT_W * 0.19, CONTENT_W * 0.66, CONTENT_W * 0.10],
        first_col_bold=False,
    )
)
story.append(Spacer(1, 6))
story.append(
    callout(
        "O que mudou na 0.1.5",
        "Antes, o admin mostrava as vagas e os coletores existentes; agora ele mostra também o que "
        "está configurado por fonte, quantas vagas cada um tem e o passo a passo para ativar. No "
        "terminal, npm run sources:status faz o mesmo resumo. O scheduler CUTJOB Sync passou a rodar "
        "ytjobs, discord e x em sequência e o data/sync-status.json guarda o resultado de cada um. "
        "O health check trata fonte não configurada como “não configurado”, não como falha.",
        bg=GREEN_BG,
        line=GREEN_LINE,
        title_color="#15803d",
    )
)

# ---------------------------------------------------------------- 4
story.append(para("4. Como o site funciona", h1))
story.append(para("4.1 Para o visitante", h2))
story.append(bullet_list([
    "<b>Home:</b> lista as vagas ativas com badge de origem, nível, formato, remuneração, cliente, ferramentas e data relativa. Tem busca e filtros por nível, ferramenta, tipo de trabalho e origem, além do botão “Ver mais” com 300 por página.",
    "<b>Ficha da vaga:</b> descrição completa, informações principais, ferramentas, link para copiar e o botão “Ver a vaga original”. A página inclui JSON-LD do tipo JobPosting para SEO.",
    "<b>Redirecionamento:</b> o botão não aponta direto para o anúncio. Ele passa por /api/go/[id], incrementa o contador de cliques e responde 302 para o sourceUrl. Assim dá para medir interesse sem colocar link rastreado em cada fonte.",
    "<b>Estado vazio e erros:</b> a home tem estado vazio; páginas desconhecidas usam 404 próprio; o admin recusa login quando ADMIN_PASSWORD não está definido.",
]))

story.append(para("4.2 Para quem opera", h2))
story.append(bullet_list([
    "<b>/admin:</b> login por sessão assinada com HMAC (senha em .env.local). Criar, editar, arquivar, reativar e excluir vagas; ver a lista de fichas incompletas; importar JSON (até 2 MB) com validação item a item e relatório de erros.",
    "<b>Fontes e ativação:</b> seção com o status de cada fonte, quantidade de vagas (total/ativas) e o passo a passo. É o mesmo resumo do npm run sources:status.",
    "<b>Operação:</b> backups, health, status da última sincronização e alertas aparecem no admin e nos logs; não há senha ou token publicado no PDF nem no repositório.",
]))

story.append(para("4.3 Dados", h2))
story.append(
    para(
        "O site usa um SQLite local em data/cutjob.db. A tabela jobs guarda a vaga; job_tools guarda "
        "as ferramentas. A chave única é source + external_id, o que permite upsert sem duplicar. "
        "No snapshot de 08/12/2026: 271 vagas, 257 ativas e 14 arquivadas; 264 geridas pelo site do "
        "YT Jobs e 7 pelo Telegram."
    )
)
story.append(
    table(
        [
            ["Campo principal", "Papel"],
            ["id, slug, title, description", "Identificação, URL amigável, título e descrição."],
            ["source, source_label, source_url, external_id", "Origem, rótulo visual, link do anúncio e chave de dedupe."],
            ["level, employment_type, salary, client, posted_at", "Filtros e ficha: nível, formato, remuneração, cliente e data."],
            ["tools", "Ferramentas exigidas, em tabela separada (job_tools)."],
            ["clicks", "Contador de cliques no botão de candidatura."],
            ["active, managed_by, last_seen_at, missing_count, first_missing_at", "Viva/morto, quem geriu a vaga, última evidência e contador da reconcilição."],
        ],
        [CONTENT_W * 0.34, CONTENT_W * 0.66],
        first_col_bold=True,
    )
)

story.append(para("4.4 O que roda onde", h2))
story.append(
    para(
        "O Next.js roda como aplicação web: renderiza as páginas, atende o painel, valida dados e "
        "expõe o redirecionamento. Os coletores não rodam no navegador nem a cada visita: são scripts "
        "Node que leem as fontes e escrevem no SQLite. O site só lê o banco."
    )
)
story.append(
    table(
        [
            ["Peça", "Onde está / o que faz"],
            ["Home e filtros", "src/app/page.tsx + src/components/Filters.tsx — lista do SQLite, filtros, ordenação e “Ver mais”."],
            ["Ficha da vaga", "src/app/vaga/[slug]/page.tsx — descrição, ferramentas, informações e ações."],
            ["Admin", "src/app/admin/page.tsx e src/app/admin/editar/[id]/page.tsx — login, CRUD, import, qualidade e Fontes."],
            ["Redirecionamento", "src/app/api/go/[id]/route.ts — incrementa cliques e responde 302."],
            ["Ações do admin", "src/app/actions.ts — server actions de login, criar, editar, arquivar, reativar e excluir."],
            ["Banco e schema", "src/lib/db.ts + data/cutjob.db — SQLite, migrations e job_tools."],
            ["Contratos e fontes", "src/lib/sources/ytjobs.ts, ytjobs-site.ts, youtube.ts, discord.ts, x.ts — normalização e upsert."],
            ["Visão geral de fontes", "src/lib/source-overview.ts + scripts/source-status.ts — status, contagens e instruções."],
            ["Coletores", "scripts/sync-ytjobs.ts, sync-discord.ts, sync-x.ts, sync-youtube.ts."],
            ["Operação", "scripts/backup-db.ts, check-health.ts, source-status.ts e scripts/setup-scheduler.ps1."],
        ],
        [CONTENT_W * 0.24, CONTENT_W * 0.76],
        first_col_bold=True,
    )
)

# ---------------------------------------------------------------- 5
story.append(para("5. Como os coletores funcionam", h1))
story.append(
    para(
        "Toda fonte normaliza para o mesmo formato e é salva por source + external_id. O saveJob já "
        "faz upsert e atualiza as ferramentas; um coletor só precisa buscar, limpar, classificar "
        "quando possível e chamar o save. É isso que permite Telegram e site conviverem no mesmo "
        "registro."
    )
)
story.append(
    table(
        [
            ["Fonte", "Status", "Vagas", "Como funciona / como ativar"],
            ["YT Jobs – site", "Ativo", "264", "Usa os endpoints internos do ytjobs.co de listagem e detalhe. Filtra vagas ativas de editor, busca o detalhe, converte HTML para texto, mapeia nível/salário/ferramentas e faz upsert. Intervalo de 300 ms, retry, até 50 vagas por execução; --backfill percorre até 20 páginas de 100. Reconcilia com a listagem completa."],
            ["YT Jobs – Telegram", "Ativo", "7", "Lê t.me/s/yt_jobs_co, últimas 20 publicações, filtra vagas de editor (--all inclui outros cargos) e salva o link direto ytjobs.co/job/..."],
            ["YouTube", "Configurado, não usado no fluxo principal", "0", "API oficial do YouTube. Devolve vídeos e canais, não anúncios do YT Jobs. Opcional; serve para outras buscas, não para o quadro principal."],
            ["Discord", "Não configurado", "0", "Bot no Developer Portal, Message Content Intent, canal com leitura de mensagens e histórico. Definir DISCORD_BOT_TOKEN e DISCORD_CHANNEL_ID; testar com --dry-run. Limite de até 100 mensagens por execução."],
            ["X / Twitter", "Não configurado", "0", "API oficial v2 /2/search/recent (janela de 7 dias). Definir X_BEARER_TOKEN; testar com --dry-run. Plano gratuito é muito limitado para uso útil; 10 a 100 resultados por execução."],
            ["Instagram", "Manual", "0", "Sem API pública geral para isso. Usar /admin nova vaga ou Importar JSON. Sem scraping."],
            ["LinkedIn", "Manual", "0", "Mesmo caminho: painel ou JSON. Sem scraping."],
            ["Site / Outro", "Manual", "0", "Cadastro manual ou import; útil para vagas de portais que não têm coletor."],
        ],
        [CONTENT_W * 0.16, CONTENT_W * 0.14, CONTENT_W * 0.08, CONTENT_W * 0.62],
        first_col_bold=True,
    )
)
story.append(Spacer(1, 6))
story.append(
    para(
        "<b>Dedupe:</b> o external_id do YT Jobs é ytjobs-&lt;jobId&gt;. Se a mesma vaga vier do Telegram e "
        "do site, o upsert atualiza o registro. <b>Reconcilição:</b> o site usa a listagem completa, "
        "não só as 50 vagas salvas na execução. Cada vaga gerenciada pelo site que somar recebe um "
        "contador de ausência; após --missing-runs (padrão 2) execuções, é marcada como inativa "
        "(active = 0), não apagada. Se a listagem não completar, ou se o total for menor que o banco, "
        "a reconcilição é ignorada para não arquivar em massa. Vagas do Telegram e cadastros manuais "
        "não passam por essa comparação."
    )
)
story.append(
    para(
        "<b>Limitações:</b> o YT Jobs não tem API pública oficial; o coletor usa os endpoints internos "
        "do site, então pode precisar de ajuste se o ytjobs.co mudar. O Telegram é limitado e mostra "
        "só as últimas 20 publicações. A API do YouTube não serve para anúncios de vaga. O X só cobre "
        "a janela recente e o plano gratuito é pequeno."
    )
)

# ---------------------------------------------------------------- 6
story.append(para("6. Estado atual (verificado em 08/12/2026)", h1))
story.append(
    table(
        [
            ["Indicador", "Valor", "Observação"],
            ["Vagas no banco", "271", "Todas de origem ytjobs."],
            ["Ativas", "257", "Aparecem na home."],
            ["Arquivadas", "14", "active = 0, mantidas para reativação no admin."],
            ["Geridas pelo site do YT Jobs", "264", "managed_by = ytjobs-site."],
            ["Geridas pelo Telegram", "7", "managed_by = ytjobs-telegram."],
            ["Última sincronização", "08/12/2026 17:24:22 -> 17:25:19 (GMT-3)", "Código 0; ytjobs ok. Discord e X saíram com “defina o token” e código 0, ou seja, não configurados."],
            ["Saúde", "ok, 0 alertas", "Verificado em 20:32:39Z; banco não vazio, backup recente e sincronização registrada."],
            ["Backup", "cutjob-2026-12-08T11-57-00-486Z.db", "11:57:00Z; retenção de 30 dias; tarefa CUTJOB Backup às 03:00."],
            ["Build e CI", "Build ok; typecheck ok", "PR #6 mergeado; build pass no GitHub Actions."],
        ],
        [CONTENT_W * 0.26, CONTENT_W * 0.30, CONTENT_W * 0.44],
        first_col_bold=True,
    )
)
story.append(Spacer(1, 6))
story.append(
    para(
        "<b>Leitura do estado:</b> o coletor está saudável e o banco cresce de forma controlada "
        "(261 em 05/12 para 271 em 08/12). Os 14 arquivados são vagas que somaram da lista ativa por "
        "dois ciclos; vale revisar no admin se alguma saiu por erro de leitura antes de reativar. "
        "Discord e X não estão ativos porque não há token/configuração, não porque o código falhou: "
        "o scheduler os executa e eles saem com aviso e código 0."
    )
)

# ---------------------------------------------------------------- 7
story.append(para("7. Operação: comandos e rotinas", h1))
story.append(
    table(
        [
            ["Comando", "O que faz"],
            ["npm run dev", "Sobe o site em http://localhost:3000 com hot reload."],
            ["npm run build / npm start", "Build de produção e servidor de produção."],
            ["npm run sync:ytjobs", "Telegram + site (até 50 por padrão) + reconciliação."],
            ["npm run sync:ytjobs -- --site-only", "Só o site, até 50 vagas, com reconciliação."],
            ["npm run sync:ytjobs -- --telegram-only", "Só o Telegram."],
            ["npm run sync:ytjobs -- --site-only --backfill", "Backfill do site, todas as páginas (até 20 páginas por padrão)."],
            ["npm run sync:ytjobs -- --site-only --dry-run --site-limit=10", "Simula 10 vagas do site sem salvar."],
            ["npm run sync:ytjobs -- --reconcile-only", "Só confere e arquiva; sem salvar vagas novas."],
            ["npm run sync:ytjobs -- --no-reconcile", "Sincroniza sem reconciliar nesta execução."],
            ["npm run sync:ytjobs -- --missing-runs=3", "Arquiva após 3 faltas (padrão 2)."],
            ["npm run sources:status", "Mostra cada fonte, se está configurada/manual, vagas total/ativas e o passo a passo."],
            ["npm run sync:discord -- --dry-run / npm run sync:discord", "Testa sem salvar e depois coleta o canal configurado."],
            ["npm run sync:x -- --dry-run / npm run sync:x", "Testa sem salvar e depois coleta o X configurado."],
            ["npm run check:health", "Confere última sincronização (3h), banco não vazio e backup (2 dias); escreve data/health.json."],
            ["npm run backup:db", "Backup manual do SQLite em data/backups/."],
            ["npm run import -- data/jobs.json", "Importa JSON no mesmo formato do coletor, com validação e relatório."],
            ["npm run seed:demo / npm run reset", "Popula 10 vagas fictícias / recria o banco vazio de propósito."],
            ["powershell -File scripts\\setup-scheduler.ps1", "Cria/atualiza a tarefa CUTJOB Sync a cada 30 min."],
            ["powershell -File scripts\\remove-scheduler.ps1", "Remove a tarefa do scheduler."],
        ],
        [CONTENT_W * 0.42, CONTENT_W * 0.58],
        first_col_bold=False,
    )
)
story.append(Spacer(1, 6))
story.append(
    para(
        "<b>Rotinas:</b> o scheduler roda ytjobs + discord + x a cada 30 min, em janela oculta, e "
        "escreve data/sync.log e data/sync-status.json. O backup diário é às 03:00 com retenção de 30 "
        "copias; o health roda a cada 6h e alerta se a última sincronização passar de 3h, se o banco "
        "estiver vazio ou se o backup tiver mais de 2 dias. Migrações de schema usam o runner em "
        "src/lib/db.ts, com backup antes e aplicação em transação."
    )
)
story.append(
    para(
        "<b>Sobre testes:</b> npm test é tsc --noEmit, ou seja, typecheck. Não há suíte de testes "
        "unitários ou de integração configurada ainda. O build do Next.js passa e o CI do PR #6 "
        "executa build e typecheck com sucesso. Isso é uma dívida real, não um detalhe: os coletores "
        "mexem em parsing externo e o repositório não tem teste que pegue quebra de formato."
    )
)

# ---------------------------------------------------------------- 8
story.append(para("8. GitHub: estado atual e fluxo com gh", h1))
story.append(
    para(
        "O remote é https://github.com/Erickvincius-dev/CutJob.git. A main está em 74c62fe, o merge do "
        "PR #6, que inclui 0.1.4 (dd7dc34) e 0.1.5 (01c5748). A tag v0.1.5 aponta para 01c5748, "
        "que agora é ancestral da main. O PR #6 foi mergeado com merge commit, com 28 arquivos, "
        "+1537/-66 e build passando no Actions. O PR #5 apareceu como merged porque a 0.1.4 já "
        "estava incluída no #6."
    )
)
story.append(
    table(
        [
            ["Ref", "O que é", "Situação"],
            ["PR #6", "[v0.1.5] feat: fontes ativacao discord x instagram linkedin", "Mergeado em main (74c62fe), 28 arquivos, +1537/-66, CI build pass. Inclui 0.1.4 + 0.1.5."],
            ["PR #5", "[v0.1.4] feat: etapa 4.3 - fontes, qualidade, paginação e operação", "Merged automaticamente: a 0.1.4 já estava dentro do #6."],
            ["Tag v0.1.5", "01c5748", "Publicada no remoto e alcançável a partir da main."],
            ["Branch", "feat/fontes-ativas-v0.1.5", "Deletada após o merge; main em 74c62fe."],
        ],
        [CONTENT_W * 0.14, CONTENT_W * 0.50, CONTENT_W * 0.36],
        first_col_bold=True,
    )
)
story.append(Spacer(1, 6))
story.append(
    callout(
        "O que aconteceu",
        "O #6 foi mergeado com merge commit (74c62fe), preservando 01c5748 e a tag "
        "v0.1.5 na history da main. O #5 apareceu como merged automaticamente porque a 0.1.4 já "
        "estava dentro do #6. Não sobrou PR de código aberto.",
        bg=BLUE_BG,
        line=BLUE_LINE,
        title_color="#1d4ed8",
    )
)

story.append(para("8.1 Antes de começar", h2))
story.append(bullet_list([
    "Instalar o GitHub CLI: winget install --id GitHub.cli, ou o instalador oficial. Depois gh --version.",
    "Autenticar: gh auth login (escolha GitHub.com, HTTPS e login no navegador). Conferir sempre com gh auth status.",
    "O repositório precisa de permissão de repo na conta; a sessão atual já está autenticada como Erickvincius-dev com escopo repo.",
]))

story.append(para("8.2 Fluxo do dia a dia", h2))
story.append(
    table(
        [
            ["Passo", "Comando", "Para quê"],
            ["1. Conferir", "gh auth status", "Ver conta, escopos e se o token está bom."],
            ["2. Atualizar a base", "git switch main && git pull --ff-only", "Partir sempre da main atualizada."],
            ["3. Criar a branch", "git switch -c feat/minha-mudanca", "Nunca mexer direto na main."],
            ["4. Verificar", "npm test && npm run build", "Typecheck e build antes de empurrar."],
            ["5. Guardar", "git add -A && git commit -m \"feat: descrição\"", "Commits pequenos e com mensagem legível."],
            ["6. Subir", "git push -u origin HEAD", "Publica a branch e liga o upstream."],
            ["7. Abrir PR", "gh pr create --base main --fill", "Cria o PR a partir da branch, com título e corpo a partir dos commits."],
            ["8. Revisar", "gh pr view --web && gh pr checks && gh pr diff", "Abrir no navegador, ver CI e ler o diff."],
            ["9. Mergear", "gh pr merge 6 --merge --delete-branch", "Faz merge commit (preserva os commits e a tag) e apaga a branch remota."],
            ["10. Voltar para a base", "git switch main && git pull --ff-only", "Depois do merge, atualiza a local."],
        ],
        [CONTENT_W * 0.14, CONTENT_W * 0.44, CONTENT_W * 0.42],
        first_col_bold=True,
    )
)

story.append(para("8.3 Comandos úteis no projeto atual", h2))
story.append(bullet_list([
    "<b>Ver PRs:</b> gh pr list --state all; gh pr view 6 --json number,title,state,url,additions,deletions,changedFiles,mergeable.",
    "<b>Ver o diff:</b> gh pr diff 6 (ou gh pr diff 6 --name-only para só os arquivos).",
    "<b>Ver o CI:</b> gh pr checks 6; para acompanhar uma execução, gh run list e gh run watch &lt;run-id&gt;.",
    "<b>Atualizar o branch do PR:</b> gh pr update-branch 6, se a main avançar e o GitHub pedir.",
    "<b>Status dos PRs:</b> gh pr list --state all; o #5 apareceu como merged automaticamente, pois a 0.1.4 já estava no #6.",
    "<b>Mergear:</b> gh pr merge 6 --merge --delete-branch. O repo usa merge commit para preservar os commits e a tag v0.1.5 na history da main; --squash criaria um commit novo e deixaria a tag fora da main.",
    "<b>Ver commits da branch:</b> gh pr view 6 --json commits --jq '.commits[].message'.",
    "<b>Criar tag/release:</b> a versão já é tag v0.1.5. Se fizer nova release: gh release create v0.1.6 --target main --notes \"resumo\".",
    "<b>Ver o remoto sem alterar:</b> git ls-remote --heads origin; gh repo view --web.",
]))

story.append(para("8.4 Cuidados", h2))
story.append(bullet_list([
    "Nunca commitar .env.local, data/*.db, data/backups/* ou *.log. O .gitignore já exclui esses padrões; o script github-sync.ps1 aborta se encontrar algo sensível.",
    "Não usar force push na main. Se o push falhar por divergência, git pull --rebase e tentar de novo.",
    "Antes de commitar, rode git status --short e confira o que entrou. Um arquivo gerado (next-env.d.ts) pode mudar entre dev e build; se aparecer como alteração, não precisa ir para o commit.",
    "Se o PR ficar atrás da main, atualize a branch (gh pr update-branch 6 ou rebase local) antes de mergear.",
]))

story.append(para("8.5 Como o script github-sync.ps1 ajuda", h2))
story.append(
    para(
        "Ele incrementa o patch no package.json (por exemplo 0.1.4 -> 0.1.5), cria a branch "
        "<branch>-vX.Y.Z, atualiza package.json/package-lock, atualiza o bloco de status do README, "
        "verifica arquivos sensíveis, faz commit, push com upstream, cria a tag e abre o PR com gh. "
        "É útil para o ciclo completo, mas você também pode fazer tudo à mão com os comandos acima. "
        "Para um ajuste direto na main: github-sync.ps1 -Message \"fix: ajuste\" -DirectToMain."
    )
)

# ---------------------------------------------------------------- 9
story.append(para("9. Como hospedar", h1))
story.append(
    para(
        "O detalhe que muda tudo: o projeto usa SQLite em arquivo e tem rotas de servidor (admin, "
        "redirecionamento, actions). Isso não pode ser tratado como site estático, e o SQLite não "
        "funciona bem em serverless efêmero, onde cada instância tem seu próprio disco. As três "
        "opções abaixo cobrem os cenários."
    )
)
story.append(
    table(
        [
            ["Opção", "Como funciona", "Prós / contras", "Cuidado"],
            ["A. VPS gratuita com disco persistente", "Oracle Cloud Always Free (se elegível) ou similar: instalar Node, clonar, npm install, npm run build, rodar com PM2/systemd, Nginx/Caddy para HTTPS, cron/systemd para sync e backup. O banco fica no disco.", "Mais compatível com o código atual; SQLite, admin, sync e backup funcionam como em local. Contras: VM sempre ligada, manutenção e atualizações.", "Verificar requisitos e limites atuais do plano; fazer backup; não expor /admin sem senha forte e HTTPS."],
            ["B. PaaS com disco persistente", "Render/Railway/Fly e similares com volume persistente, se o plano oferecer. Build, start, variáveis de ambiente e cron do serviço para o coletor.", "Mais fácil que VPS. Contras: plano gratuito pode dormir, limitar recursos ou não manter disco; alguns têm disco efêmero.", "Confirmar por escrito que o volume persiste e que o processo continua rodando; testar restart sem perder dados."],
            ["C. Vercel/Netlify", "Deploy fácil de Next.js, mas o filesystem é efêmero/readonly: data/cutjob.db não é confiável. Para usar, migrar para Postgres (Neon/Supabase) ou Turso/libSQL e ajustar src/lib/db.ts e as queries; depois expor rota de sync e usar cron externo.", "Deploy, HTTPS e escala fáceis; boa opção depois da migração.", "Não é drop-in: é uma mudança de banco. O scheduler e o backup precisam de outro lugar."],
        ],
        [CONTENT_W * 0.19, CONTENT_W * 0.37, CONTENT_W * 0.25, CONTENT_W * 0.19],
        first_col_bold=True,
    )
)
story.append(Spacer(1, 6))
story.append(
    para(
        "<b>Teste rápido com link público:</b> dá para mandar o site para alguém sem hospedar. "
        "Deixe npm run dev rodando e use um túnel do Cloudflare (cloudflared tunnel --url "
        "http://localhost:3000) ou ngrok. A pessoa abre o link no navegador e vê o site; o túnel "
        "leva o tráfego até a sua máquina. É um espelho, não um site hospedado: se o PC desligar ou "
        "dormir, o link para. O quick tunnel muda a cada execução. O túnel não tem senha por si "
        "só; quem tiver o link vê as páginas públicas, e o /admin continua protegido por "
        "ADMIN_PASSWORD. Para restringir, use Cloudflare Access ou basic auth. Não poste o link em público."
    )
)
story.append(
    para(
        "<b>Recomendação prática:</b> para testar agora, o túnel resolve. Para o site ficar permanente "
        "sem mudar o código, a Opção A (VPS com disco persistente) é a mais direta. Para escolher "
        "Vercel, planeje antes a migração do SQLite para um banco gerenciado; essa é a parte que não "
        "fiz e é a maior pendência de infraestrutura. Em qualquer caso: backup, HTTPS, senha forte do "
        "admin, limite de tentativas e revisão de vagas (o site não verifica a autenticidade do anúncio)."
    )
)

# ---------------------------------------------------------------- 10
story.append(para("10. O que falta fazer", h1))
story.append(
    table(
        [
            ["Prioridade", "Item", "Por quê / como", "Status"],
            ["P0", "Decidir a hospedagem", "Teste com túnel agora; para permanente, VPS com SQLite (menos mudança) ou Vercel + banco gerenciado (mais trabalho).", "Decisão em aberto"],
            ["P0", "Mergear o #6 e fechar o #5", "Feito: #6 mergeado em main e #5 também aparece como merged, pois a 0.1.4 já estava nele.", "Feito"],
            ["P0", "Revisar as 14 vagas arquivadas", "Confirmar que saíram da lista de verdade e reativar falsos positivos no admin.", "Falta revisar"],
            ["P0", "Ativar Discord, se fizer sentido", "Bot + Message Content Intent + canal; DISCORD_BOT_TOKEN e DISCORD_CHANNEL_ID; dry-run e sync. Vale mais que X para a comunidade de editores.", "Bloqueado por configuração"],
            ["P1", "Ativar X", "X_BEARER_TOKEN e dry-run; o plano gratuito é limitado, então pode não valer a pena ainda.", "Bloqueado por configuração"],
            ["P1", "Migrar o banco para Postgres/Turso/Neon", "Necessário para serverless/Vercel. As funções de banco estão isoladas em src/lib/db.ts, então a mudança é concentrada, mas não é trivial.", "Não iniciado"],
            ["P1", "Testes de integração dos coletores", "Hoje só typecheck. Testes de parsing de listagem/detalhe e de upsert evitam quebra quando as fontes mudam.", "Não iniciado"],
            ["P1", "Moderação e aviso de origem", "O site não verifica autenticidade; um aviso e um filtro de duplicata/link ajudam a manter a confiança.", "Falta policy"],
            ["P2", "Notificações e favoritos", "Avisar de novas vagas por e-mail/Discord/Telegram e permitir favoritos/alertas salvos.", "Futuro"],
            ["P2", "Painel de recrutador / submissão pública", "Qualquer pessoa sugerir vaga com moderação; separa o recrutador do leitor.", "Futuro"],
        ],
        [CONTENT_W * 0.10, CONTENT_W * 0.22, CONTENT_W * 0.58, CONTENT_W * 0.10],
        first_col_bold=True,
    )
)
story.append(Spacer(1, 6))
story.append(
    para(
        "<b>O que já está resolvido e não precisa ser refeito:</b> paginação (300 por página), "
        "importação JSON, backups, health, status de sincronização, runner de migrações, dedupe entre "
        "Telegram e site, arquivamento em vez de exclusão e a visão de fontes da 0.1.5. O próximo "
        "trabalho útil é de decisão e configuração, não de nova função."
    )
)

# ---------------------------------------------------------------- 11
story.append(para("11. Resumo final", h1))
story.append(
    para(
        "O CUTJOB é um site de vagas para editores de vídeo com painel admin, redirecionamento com "
        "contador de cliques e coletores do YT Jobs via site e Telegram; hoje tem 271 vagas no SQLite "
        "(257 ativas), com reconcilição que arquiva após duas faltas, agendamento a cada 30 min, "
        "backups, health e a visão de fontes da 0.1.5. Build e typecheck passam; o PR #6 foi mergeado "
        "em main e o #5 também aparece como merged, então não sobrou PR de código aberto. O próximo passo real é escolher a "
        "hospedagem e, se for Vercel, migrar o banco; no caminho VPS, o código atual pode seguir "
        "quase como está."
    )
)
story.append(Spacer(1, 6))
story.append(
    callout(
        "Como regerar este PDF",
        "O gerador está em scripts/gerar-resumo-pdf.py e sobrescreve 'PDF RESUMO.pdf' na raiz. "
        "Primeira vez: python3 -m pip install reportlab. Depois: python3 scripts/gerar-resumo-pdf.py. "
        "O script usa dados fixos do snapshot; atualize os números e a data no topo do script antes de gerar.",
        bg=BLUE_BG,
        line=BLUE_LINE,
        title_color="#1d4ed8",
    )
)
story.append(Spacer(1, 8))
story.append(
    para(
        "Documento gerado para resumo do projeto. Não substitui o código, o README nem o banco; os "
        "números são um snapshot e mudam a cada coleta. Não inclui segredos: a senha do admin, o "
        "segredo de sessão e as chaves de API ficam no .env.local, fora do controle de versão.",
        body_small,
    )
)


doc = SimpleDocTemplate(
    str(OUT),
    pagesize=A4,
    leftMargin=MARGIN_X,
    rightMargin=MARGIN_X,
    topMargin=18 * mm,
    bottomMargin=22 * mm,
    title="CUTJOB - Resumo do projeto",
    author="CutJob",
    subject="Site de vagas para editores de video - estado atual e proximos passos",
)

doc.build(story, onFirstPage=page_bg, onLaterPages=page_bg)
print(f"Gerado: {OUT} ({OUT.stat().st_size} bytes)")
