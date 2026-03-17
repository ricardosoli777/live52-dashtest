# CLAUDE.md — Meta Ads Dashboard (Cloudflare Pages + D1)

## O que é este projeto

Dashboard de relatórios Meta Ads construído com React + TypeScript + Vite, hospedado 100% no Cloudflare (Pages + D1 + Functions). Sem login, sem banco externo, sem servidor próprio. Os dados vêm da Meta Marketing API, são armazenados no D1 (SQLite na edge) e consumidos pelo frontend via endpoints `/api/*`.

---

## Stack

```
Frontend:  React + TypeScript + Vite
Styling:   Tailwind CSS v4 + CSS custom properties
Charts:    Recharts
Routing:   React Router v7
Datas:     date-fns + date-fns-tz
Backend:   Cloudflare Pages Functions (file-based routing)
Database:  Cloudflare D1 (SQLite)
API:       Meta Marketing API v21.0
```

---

## Estrutura do Projeto

```
my-dash/
├── index.html
├── package.json
├── vite.config.ts
│
├── src/                           # Frontend (React SPA)
│   ├── main.tsx
│   ├── App.tsx                    # Router — sem auth
│   ├── index.css                  # Design system (CSS variables)
│   ├── pages/
│   │   ├── MetaAds.tsx            # Página de relatório Meta Ads
│   │   └── Financeiro.tsx         # Gasto mensal + impostos
│   ├── components/
│   │   ├── Sidebar.tsx
│   │   ├── Layout.tsx             # Sidebar + <Outlet />
│   │   ├── KPICards.tsx           # Valor Usado, Alcance, CTR, CPM, Frequência
│   │   ├── SpendChart.tsx         # Gráfico diário (linha única)
│   │   ├── CampaignTable.tsx      # Tabela por campanha
│   │   ├── AdTable.tsx            # Tabela por anúncio
│   │   └── TimeWindowPicker.tsx   # Seletor de período
│   ├── hooks/
│   │   └── useMetaAdsData.ts
│   ├── lib/
│   │   ├── api.ts                 # fetch() wrapper para /api/*
│   │   └── format.ts              # Formatadores BRL, %, datas
│   └── types/
│       └── index.ts
│
└── functions/                     # Backend (Cloudflare Pages Functions)
    ├── api/
    │   ├── metrics/
    │   │   ├── kpis.ts            # GET — KPIs agregados
    │   │   ├── timeseries.ts      # GET — série diária de gasto
    │   │   ├── campaigns.ts       # GET — tabela de campanhas
    │   │   ├── ads.ts             # GET — tabela de anúncios
    │   │   └── financeiro.ts      # GET — gasto mensal + imposto
    │   └── sync/
    │       └── trigger.ts         # POST — busca Meta → upsert D1
    └── lib/
        ├── d1.ts                  # Helper D1
        ├── meta-api.ts            # Chamadas Meta Marketing API
        ├── date-utils.ts          # Helpers timezone São Paulo
        └── types.ts               # Interface Env
```

---

## Inicialização

```bash
npm create vite@latest my-dash -- --template react-ts
cd my-dash
npm install react-router-dom recharts date-fns date-fns-tz
npm install -D tailwindcss @tailwindcss/vite
```

---

## Variáveis de Ambiente (Cloudflare Dashboard)

ZERO segredos no código. Tudo fica no Cloudflare Dashboard → Pages → Settings → Environment variables.

| Variável | O que é | Exemplo |
|----------|---------|---------|
| `META_ACCESS_TOKEN` | Token Meta (long-lived) | `EAABs...` |
| `META_AD_ACCOUNT_ID` | ID da conta de anúncio (com prefixo `act_`) | `act_123456789` |
| `SYNC_SECRET` | Bearer token pro cron chamar /api/sync | String aleatória |

O D1 é vinculado como binding (variável `DB`) — sem credencial.

### Interface Env (functions/lib/types.ts)

```typescript
export interface Env {
  META_ACCESS_TOKEN: string;
  META_AD_ACCOUNT_ID: string;
  SYNC_SECRET: string;
  DB: D1Database;
}
```

### REGRA ABSOLUTA DE SEGURANÇA

- NUNCA colocar segredos em arquivos de código ou config
- NUNCA expor `META_ACCESS_TOKEN` no frontend — toda chamada à Meta API é server-side
- NUNCA commitar `.env` ou `.dev.vars`

---

## Design System

### Fontes

No `<head>` do `index.html`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300..700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
```

- **DM Sans** → todo texto de UI (body, labels, headings, nav)
- **JetBrains Mono** → todos os valores de dados (números, moeda, datas, %, botões de filtro)

### CSS Variables (src/index.css)

```css
@import "tailwindcss";

:root {
  /* Backgrounds */
  --bg: #0a0a0c;
  --surface: #121216;
  --surface-alt: #18181e;

  /* Borders */
  --border: #1f1f28;
  --border-light: #2a2a36;

  /* Text */
  --text: #e8e8ed;
  --text-dim: #7a7a8c;
  --text-muted: #4a4a58;

  /* Accent colors */
  --accent: #3b82f6;
  --accent-dim: rgba(59, 130, 246, 0.12);
  --green: #22c55e;
  --green-dim: rgba(34, 197, 94, 0.12);
  --amber: #f59e0b;
  --amber-dim: rgba(245, 158, 11, 0.12);
  --red: #ef4444;
  --red-dim: rgba(239, 68, 68, 0.12);
  --purple: #a855f7;
  --purple-dim: rgba(168, 85, 247, 0.12);

  /* Layout */
  --sidebar-w: 220px;

  /* Font tokens */
  --mono: 'JetBrains Mono', monospace;
  --sans: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
}

body {
  margin: 0;
  font-family: var(--sans);
  background: var(--bg);
  color: var(--text);
  -webkit-font-smoothing: antialiased;
}
```

### Cores por Métrica

| Métrica | Token |
|---------|-------|
| Valor Usado (spend) | `--amber` |
| Alcance (reach) | `--accent` |
| CTR | `--green` |
| CPM | `--text-dim` |
| Frequência | `--purple` |
| Resultados | `--green` |
| Custo por Resultado | `--red` |

### Padrões de Componentes

- **KPI Card:** bg `var(--surface)`, border `var(--border)`, rounded-xl, label uppercase text-xs `--text-muted`, value text-2xl font-bold font-mono
- **Tabela:** bg `var(--surface)`, header text-xs uppercase `--text-muted`, hover `var(--surface-alt)`, células numéricas font-mono text-right
- **Botões de filtro:** font-mono 12px, ativo: bg `var(--surface-alt)` border `var(--border-light)`, inativo: transparente `--text-muted`
- **Charts (Recharts):** bg `var(--surface)`, grid strokeDasharray="3 3", axis fontSize 12 fontFamily mono, strokeWidth 2 dot false type monotone

### Animações

Usar classe `fade-up` para entrada escalonada de cards e linhas (translateY 12px → 0, opacity 0 → 1, delay incrementando 0.04s por item). Status dot com animação pulse 2s.

### Noise Texture

Overlay fractal noise em body::after com opacity 0.025, position fixed, pointer-events none, z-index 9999.

### Formatação pt-BR

```typescript
// lib/format.ts
export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency', currency: 'BRL', minimumFractionDigits: 2,
  });
}

export function formatPercent(value: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }) + '%';
}

export function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR');
}

export function formatDateBR(dateStr: string): string {
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}
```

Todas as datas usam timezone `America/Sao_Paulo`.

---

## Banco de Dados (Cloudflare D1)

### Criar no Cloudflare

1. Dashboard → Workers & Pages → D1 SQL Database → Create → nome: `meta-dash-db`
2. Bind no projeto Pages: Settings → Functions → D1 bindings → variável `DB` → selecionar `meta-dash-db`
3. No Console do D1, executar o schema abaixo

### schema.sql

```sql
CREATE TABLE IF NOT EXISTS meta_account (
  account_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  currency TEXT DEFAULT 'BRL',
  timezone TEXT DEFAULT 'America/Sao_Paulo',
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS meta_ad_metrics (
  ad_id TEXT NOT NULL,
  ad_name TEXT,
  adset_id TEXT,
  adset_name TEXT,
  campaign_id TEXT NOT NULL,
  campaign_name TEXT,
  account_id TEXT,
  spend REAL NOT NULL DEFAULT 0,
  impressions INTEGER DEFAULT 0,
  cpm REAL DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  ctr REAL DEFAULT 0,
  reach INTEGER DEFAULT 0,
  frequency REAL DEFAULT 0,
  actions_results INTEGER DEFAULT 0,
  cost_per_result REAL DEFAULT 0,
  inline_link_clicks INTEGER DEFAULT 0,
  inline_link_click_ctr REAL DEFAULT 0,
  date_ref TEXT NOT NULL,
  synced_at TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (ad_id, date_ref)
);

CREATE INDEX IF NOT EXISTS idx_metrics_date ON meta_ad_metrics(date_ref);
CREATE INDEX IF NOT EXISTS idx_metrics_campaign ON meta_ad_metrics(campaign_id);
CREATE INDEX IF NOT EXISTS idx_metrics_campaign_date ON meta_ad_metrics(campaign_id, date_ref);

CREATE TABLE IF NOT EXISTS meta_financeiro (
  account_id TEXT NOT NULL,
  month_start TEXT NOT NULL,
  month_end TEXT NOT NULL,
  spend REAL NOT NULL DEFAULT 0,
  tax REAL NOT NULL DEFAULT 0,
  total REAL NOT NULL DEFAULT 0,
  updated_at TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (account_id, month_start)
);
```

### Padrões D1

- D1 é SQLite: usar `TEXT` em vez de `TIMESTAMPTZ`, `REAL` em vez de `DECIMAL`, `datetime('now')` em vez de `NOW()`
- Sem `BIGSERIAL` — usar chave composta `(ad_id, date_ref)`
- Prepared statements com `.bind()` e `.all()` ou `.run()`
- Para inserts em massa usar `db.batch(stmts)`
- Upsert com `ON CONFLICT ... DO UPDATE SET`

---

## Backend: Meta API Sync

### Meta Marketing API (functions/lib/meta-api.ts)

Três funções, todas recebem `env: Env`:

#### 1. fetchMetaInsights — Métricas diárias por anúncio

```
GET https://graph.facebook.com/v21.0/{AD_ACCOUNT_ID}/insights
  level: ad
  time_increment: 1
  fields: ad_id, ad_name, adset_id, adset_name, campaign_id, campaign_name,
          spend, impressions, cpm, clicks, ctr, reach, frequency,
          actions, cost_per_action_type, inline_link_clicks, inline_link_click_ctr
  limit: 500
```

Paginar seguindo `json.paging.next` até null.

#### 2. fetchAccountInfo — Nome, moeda, timezone da conta

```
GET https://graph.facebook.com/v21.0/{AD_ACCOUNT_ID}
  fields: name, currency, timezone_name, account_id
```

#### 3. fetchMonthlySpend — Totais mensais (para Financeiro)

```
GET https://graph.facebook.com/v21.0/{AD_ACCOUNT_ID}/insights
  level: account
  time_increment: monthly
  fields: spend
  time_range: { since: "2025-01-01", until: hoje }
```

### Extração de Resultados (actions)

A Meta retorna `actions` como array de objetos. Para extrair "resultados":

```typescript
// Prioridade: lead > onsite_conversion.lead_grouped > omni_purchase
function extractResults(actions: any[]): number {
  if (!actions) return 0;
  const priority = ['lead', 'onsite_conversion.lead_grouped', 'omni_purchase'];
  for (const type of priority) {
    const found = actions.find((a: any) => a.action_type === type);
    if (found) return parseInt(found.value, 10);
  }
  return 0;
}
```

Mesma lógica para `extractCostPerResult` usando `cost_per_action_type`.

### Sync Trigger (functions/api/sync/trigger.ts)

Endpoint `POST` que faz tudo:
1. Valida `Authorization: Bearer {SYNC_SECRET}`
2. Busca `startDate`/`endDate` dos query params (ou default: ontem + hoje em SP)
3. Fetch insights da Meta → upsert em `meta_ad_metrics` via `db.batch()`
4. Fetch account info → upsert em `meta_account`
5. Fetch monthly spend → calcula imposto → upsert em `meta_financeiro`
6. Retorna `{ success, synced, financeiro, dateRange }`

---

## Cron

Usar cron-job.org (ou similar) — Cloudflare Pages Functions não tem cron nativo.

- URL: `POST https://my-dash.pages.dev/api/sync/trigger`
- Header: `Authorization: Bearer YOUR_SYNC_SECRET`
- Horário: diário às 5h da manhã
- Backfill manual: adicionar `?startDate=2025-01-01&endDate=2026-03-17` na URL

---

## Endpoints da API (Backend → Frontend)

Todos recebem `?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` como query params. Sem autenticação.

### GET /api/metrics/kpis

Retorna KPIs agregados:
```json
{ "valorUsado": 1234.56, "alcance": 45678, "ctr": 1.73, "cpm": 12.50, "frequencia": 1.45 }
```
Calcula: CPM = (spend/impressions)*1000, CTR = (link_clicks/impressions)*100, Frequência = impressions/reach

### GET /api/metrics/timeseries

Retorna série diária: `[{ "date": "2026-03-15", "valorUsado": 123.45 }, ...]`

### GET /api/metrics/campaigns

Retorna tabela por campanha: `[{ campaignId, campaignName, valorUsado, alcance, cpm, ctr, resultados, custoPorResultado }, ...]`
Ordenado por spend DESC.

### GET /api/metrics/ads

Retorna tabela por anúncio: `[{ adId, adName, valorUsado, alcance, cpm, ctr, impressions }, ...]`
Ordenado por spend DESC.

### GET /api/metrics/financeiro

Retorna conta + meses: `{ account: { name, accountId, currency, timezone }, months: [{ monthStart, spend, tax, total }], updatedAt }`

---

## Regra de Imposto (Financeiro)

**12,15% de imposto (ISS/PIS) a partir de janeiro de 2026.** Antes disso, imposto = 0.

```typescript
const TAX_RATE = 0.1215;
const TAX_START = '2026-01-01';

// Imposto é calculado sobre o total, não adicionado em cima:
// total = spend / (1 - 0.1215)
// tax = total - spend
```

---

## Páginas do Frontend

### 1. Meta Ads (/meta-ads)

Layout:
- Badge com nome da conta + dot pulsante
- Título "Meta Ads" + subtítulo "Relatório geral da conta"
- TimeWindowPicker: `Hoje | Ontem | 7 dias | 14 dias | 30 dias | Este mês | Mês passado | Personalizado`
- 5 KPI Cards: Valor Usado, Alcance, CTR, CPM, Frequência
- Gráfico diário de gasto (linha única, ~200px altura, cor amber)
- Tabela de campanhas: Campanha, Valor Usado, Alcance, CPM, CTR, Resultados, Custo/Resultado
- Tabela de anúncios: Anúncio, Valor Usado, Alcance, CPM, CTR, Impressões

### 2. Financeiro (/financeiro)

Layout:
- Badge com nome da conta
- Título "Financeiro" + período
- Filtro por mês/ano: `Jan | Fev | Mar | ... | 2025 | 2026 | Tudo`
- 3 Summary Cards com gradient overlay: Gasto (blue), Impostos (amber), Total Cobrado (red)
- Tabela mensal: Mês, Gasto (com barra visual relativa), Impostos, Total
- Linha de total na tabela
- Timestamp "Atualizado em DD/MM/YYYY HH:MM"

### Sidebar

Duas abas fixas:
```
[B] Account Name
    Meta Dashboard
─────────────────
RELATÓRIOS
  ▶ Meta Ads
  $ Financeiro
─────────────────
Meta Marketing API
```

### Router (src/App.tsx)

Sem login, sem auth guard:
```tsx
<BrowserRouter>
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<Navigate to="/meta-ads" />} />
      <Route path="/meta-ads" element={<MetaAds />} />
      <Route path="/financeiro" element={<Financeiro />} />
    </Route>
  </Routes>
</BrowserRouter>
```

---

## Fluxo de Dados Completo

```
cron-job.org (diário 5h)
    │
    POST /api/sync/trigger + Bearer SYNC_SECRET
    │
    ▼
Cloudflare Pages Functions
    │
    ├── env.META_ACCESS_TOKEN ──► Meta Marketing API (fetch)
    ├── env.DB (D1 binding) ──► D1 SQLite (write/upsert)
    │
    /api/metrics/* ◄── Frontend React (read, sem auth)
    │
    ▼
React SPA (Cloudflare Pages static)
    fetch('/api/metrics/kpis?startDate=...&endDate=...')
    Renderiza: KPIs, gráfico, tabelas, Financeiro
```

**Nenhum segredo toca o frontend.** O SPA só chama `/api/*`. Toda comunicação com a Meta API é server-side.

---

## Deploy

1. Conectar repo GitHub ao Cloudflare Pages
2. Build command: `npm run build`
3. Build output: `dist`
4. Functions auto-deploy da pasta `/functions`
5. Criar D1, rodar schema, bindar como `DB`
6. Configurar 3 variáveis de ambiente (Production)
7. Configurar cron externo
8. Rodar backfill manual no primeiro deploy:

```bash
curl -X POST "https://my-dash.pages.dev/api/sync/trigger?startDate=2025-01-01&endDate=2026-03-17" \
  -H "Authorization: Bearer YOUR_SYNC_SECRET"
```

---

## Regras para o Claude Code

- Sempre usar TypeScript — nunca JS puro
- Todos os valores monetários em BRL, formatados com `pt-BR` locale
- Todas as datas em `America/Sao_Paulo` timezone
- Font mono (JetBrains Mono) para TODOS os valores numéricos
- Font sans (DM Sans) para TODOS os textos de interface
- Seguir o design system dark mode — nunca usar cores claras
- Componentizar tudo — cada card, tabela, chart é seu próprio componente
- Backend: Cloudflare Pages Functions com `PagesFunction<Env>` tipado
- Banco: queries D1 com prepared statements e `.bind()`
- NUNCA expor tokens no frontend
- Upsert com `ON CONFLICT DO UPDATE` para idempotência
- Paginar chamadas à Meta API seguindo `paging.next`
