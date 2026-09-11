# TACOCLIP · Mission Control Design System 2027

**Product:** TACOCLIP · **Brand:** TACO Assessoria  
**Language:** Elon / xAI / Tesla / SpaceX — pure functional minimalism  
**Lock date:** July 2027 · AI-native SaaS default  
**Execute with:** `/taco-designer`

---

## 0. North star

> Every screen should feel like **mission control for an elite PR agency**:  
> predictive, dense, calm, expensive — never decorative.

**Promise to the user in 3 seconds:**  
*What matters now · Why · What to do next (one orange action).*

---

## 1. Philosophy (non-negotiable)

| # | Principle | Meaning in product |
|---|-----------|-------------------|
| 1 | Function over ornament | If it doesn’t change a decision, delete it |
| 2 | AI anticipates; human approves | Insights first; forms second |
| 3 | Orange scarcity | `#FF9900` = act / live / critical only (~5–8% of pixels) |
| 4 | Density with progressive disclosure | Summary → expand → drawer → full page |
| 5 | Transparent AI | Confidence % + reason + sources + Accept/Ignore |
| 6 | No theater | Motion ≤ 180ms; no bounce, blur, gradients, rainbow |
| 7 | Mission control, not Dribbble | Sharp panels, mono metrics, void gutters |

**Forbidden:** gradients, soft shadows, glass, colorful illustrations, multi-hue charts, mascots, `rounded-2xl`, rainbow status dots, decorative emoji in chrome.

---

## 2. Color tokens (strict — only these)

| Token | Value | Role |
|-------|-------|------|
| `--bg-void` | `#000000` | App shell, gutters between modules |
| `--bg-base` | `#353535` | Cards, sidebars, panels |
| `--bg-raised` | `#3F3F3F` | Hover, selected row, elevated chip |
| `--bg-sunken` | `#2A2A2A` | Inputs, code, nested tables, log wells |
| `--border` | `#4A4A4A` | Default 1px borders |
| `--border-subtle` | `rgba(255,255,255,0.08)` | Dividers, grid lines |
| `--border-strong` | `rgba(255,255,255,0.16)` | Focus (non-accent), active chrome |
| `--text-primary` | `#FFFFFF` | Titles, primary labels |
| `--text-secondary` | `#E8E8E8` | Body |
| `--text-muted` | `rgba(255,255,255,0.55)` | Meta, timestamps, secondary |
| `--text-disabled` | `rgba(255,255,255,0.32)` | Disabled |
| `--accent` | `#FF9900` | CTA, active nav, key KPI, LIVE |
| `--accent-dim` | `rgba(255,153,0,0.14)` | Selection wash, live pulse bg |
| `--accent-on` | `#000000` | Text/icons on solid orange |

**Status without rainbow:** LIVE = accent text + accent-dim · OK = muted · RISK = accent border + white label · ERROR = white + accent left bar (no red).

**Charts:** only white + orange at opacities 100% / 70% / 40% / 20%. Never multi-hue.

### CSS root

```css
:root {
  color-scheme: dark;
  --bg-void: #000000;
  --bg-base: #353535;
  --bg-raised: #3f3f3f;
  --bg-sunken: #2a2a2a;
  --border: #4a4a4a;
  --border-subtle: rgba(255,255,255,0.08);
  --border-strong: rgba(255,255,255,0.16);
  --text-primary: #ffffff;
  --text-secondary: #e8e8e8;
  --text-muted: rgba(255,255,255,0.55);
  --text-disabled: rgba(255,255,255,0.32);
  --accent: #ff9900;
  --accent-dim: rgba(255,153,0,0.14);
  --accent-on: #000000;
  --radius-sm: 2px;
  --radius-md: 4px;
  --radius-lg: 6px; /* absolute max */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;
  --font-sans: "Geist", "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Geist Mono", "JetBrains Mono", ui-monospace, monospace;
}
```

---

## 3. Typography scale

**UI:** Geist → Inter  
**Numbers / IDs / logs / confidence / timestamps / paths:** Geist Mono

| Token | Size | Weight | Line | Use |
|-------|------|--------|------|-----|
| `display` | 28–32px | 500 | 1.15 | Rare hero (auth only) |
| `h1` | 22px | 500 | 1.2 | Page title |
| `h2` | 16px | 500 | 1.3 | Bento / section |
| `h3` | 13px | 500 | 1.35 | Card title |
| `body` | 13px | 400 | 1.45 | Reading |
| `body-sm` | 12px | 400 | 1.4 | Dense lists |
| `caption` | 11px | 400 | 1.35 | Meta |
| `micro` | 10px | 500 | 1.2 | Badges; optional tracking +0.04em UPPER |
| `metric` | 28–36px mono | 500 | 1.0 | Primary KPI |
| `metric-sm` | 18px mono | 500 | 1.0 | Secondary KPI |

**Rules:** max weight 600 · max 2 type sizes per card · unit of metric always caption muted, never inside mono number · path crumbs always mono micro.

---

## 4. Spacing, radius, grid

- **Base unit:** 8px  
- **Page padding:** 24 desktop / 16 mobile  
- **Bento gap:** 8 or 16 only  
- **Sidebar:** 220 expanded / 56 rail  
- **Top bar:** 48  
- **Table row:** 40 dense / 48 default  
- **Radius:** 2 chips · 4 cards · **max 6**  
- **Content max (settings forms):** 720  
- **Dashboards:** full bleed into void gutters  

---

## 5. Interaction principles (2027 best practice)

| Pattern | Spec |
|---------|------|
| Primary action | 1 per viewport; solid accent, black text, h-36, r-4 |
| Keyboard | ⌘K command · j/k lists · Enter open · Esc close |
| Focus | 1px accent outline, offset 2px |
| Loading | 1px accent line on panel top (not spinners everywhere) |
| Motion | 120–180ms opacity + ≤4px translate; linear/ease-out |
| AI write actions | Always confirm (Aplicar) |
| Errors | Plain PT-BR + next step; never stack traces |
| Hit targets | ≥32px (dense tables 28px with clear hit area) |
| Density modes | Default dense; Comfort +8px row (settings toggle) |

---

## 6. Component rules

### Buttons
| Variant | Style |
|---------|--------|
| Primary | `bg #FF9900` · text black · h-36 · px-16 · r-4 · no shadow |
| Secondary | transparent · border strong · text white |
| Ghost | no border · text secondary · hover raised |
| Danger | secondary + accent left 2px bar · label “Remover” |
| Disabled | opacity 32% |

### Inputs
- bg sunken · border default · h-36/40 · label caption above  
- Focus: border accent 1px · **no glow**  
- Error: accent border + caption below  

### Cards / bento
- bg base · border subtle · r-4 · p-16  
- Header: h3 left · mono meta right  
- Separation = void gap or border · **never shadow**  

### Tables (data density)
- Sticky header · micro uppercase labels  
- Numbers mono right-aligned  
- Row hover raised · selected = accent-dim + accent left inset  
- Optional AI column: “next action” + confidence micro  

### AI block (mandatory whenever AI speaks)
```
┌──────────────────────────────────────────────────┐
│ AI · 87% confiança          [Aplicar] [Ignorar]  │
│ Insight em uma linha (white)                     │
│ Razão: máx 2 linhas muted                        │
│ Fontes: mono ids / paths                         │
└──────────────────────────────────────────────────┘
```

### Badges
- Chip: border subtle · micro mono · px-8 py-2 · r-2  
- LIVE: accent on accent-dim  
- ACTION: accent border  

### Empty state (no illustration)
```
VAZIO
Uma frase.
[CTA primary]
AI · 72% — sugestão opcional
```

### Auth card
- Void full screen · centered base card 400px · wordmark + 1px accent line · one CTA  

### Toast
- Bottom-right · base + border · 3s · accent bar if success  

---

## 7. Navigation system

### Left rail (order = product IA)
1. **Comando** `/dashboard` — AI home  
2. **Pipeline** `/pipeline`  
3. **Clientes** `/clientes`  
4. **Leads** `/leads`  
5. **Projetos** `/projetos`  
6. **Inteligência** `/inteligencia`  
7. **Busca** `/busca`  
8. **Social** `/social`  
9. **Agentes** `/agentes`  
10. **Fontes** `/fontes`  
11. **Integrações** `/integracoes`  
12. **Sistema** `/configuracoes`  

**States:** muted default · hover white + raised · **active:** accent text + 2px left accent + accent-dim fill  

### Top command bar (48px)
| Zone | Content |
|------|---------|
| Left | Mono breadcrumb `COMANDO / CLIENTES / …` |
| Center-right | **AI Command** `Pergunte ou execute…` (⌘K) — always visible |
| Right | Health pill `LIVE` · user menu |

### Contextual right drawer (360px)
AI reasoning, dossier, run logs — not a second nav.

### Role personalization
| Role | Default home modules |
|------|----------------------|
| Owner/Admin | AI Brief · Agents · Integrações risk · KPI sync |
| Agency ops | Pipeline · Work queue · Clientes |
| Analyst | Inteligência · Fontes · Signal stream |

---

## 8. Screen layouts (TACOCLIP)

### 8.1 Comando (Main Dashboard) — AI-native first

```
┌ rail ┬ top: crumb | AI ⌘K | LIVE | user ─────────────────────┐
│      ├─ AI BRIEF (span 8) ──────────┬ KPI ┬ KPI ┬ KPI ──────┤
│ NAV  │ 3 ranked actions             │ mono metrics + Δ      │
│      │ confidence + reason + CTA    │                       │
│      ├─ WORK QUEUE (7) ─────────────┴─ SIGNAL STREAM (5) ───┤
│      │ tasks: cliente · due · owner │ feed score mono       │
│      └─ AGENTS PULSE (full): last run · latency · fails ────┘
```

**Predictive defaults:**
- Drive off → Brief #1 = Conectar Drive  
- Pipeline stalled → #1 = destravar deal  
- Clipagem atrasada → #1 = gerar relatório  

**Visual hierarchy:** F-pattern — AI Brief is strongest; orange only on primary CTA + live metrics.

### 8.2 Pipeline
- Columns = sharp base panels  
- Card: name · value mono · days-in-stage muted · AI risk chip  
- Drag feedback = accent border only  
- Filters: stage · owner · “só risco alto”  

### 8.3 Clientes
**List:** dense table · search · filter · column **Next best action** (AI + conf%)  
**Detail:** header + accent CTA · tabs Visão | Docs | Social | Timeline | Notas · **right rail AI dossier**

### 8.4 Leads
Split 60/40 · table | AI qualify panel · score ≥70 accent mono · bulk sticky bar  

### 8.5 Projetos
Toggle grid/table · progress = sunken track + accent fill · due mono  

### 8.6 Inteligência / Busca / Social / Fontes
Full-width command query · chip filters · expandable rows for AI extract  

### 8.7 Agentes (mission board)
Modules LIVE / IDLE / DEGRADED · Run = primary · log mono drawer · last decision + confidence  

### 8.8 Integrações
Drive first · state machine DESCONECTADO → ATIVO · security panel scopes/email/sync mono · STRICT badge accent  

### 8.9 Configurações
Subnav 160 + form max 720 · Conta | Org | Segurança | Agentes | API | Aparência (locked dark)  

### 8.10 Auth
Void · card 400 · TACOCLIP + accent line · email/password · single primary  

### 8.11 Onboarding
`01 CONTA · 02 DRIVE · 03 PIPELINE · 04 AGENTES` · one task per step · AI auto-skip done  

### 8.12 Empty states (all lists)
Pattern above · PT-BR short · optional AI line with confidence  

---

## 9. Visual hierarchy checklist (Elon bar)

- [ ] Accent ≤ ~8% of screen  
- [ ] One primary CTA  
- [ ] Metric mono before label  
- [ ] AI always shows % + reason  
- [ ] Radius ≤ 6px  
- [ ] Zero non-palette hues  
- [ ] Readable at 100% and 125% zoom  
- [ ] Status clear in one glance  

---

## 10. Copy tone (PT-BR)

- Short, technical, imperative: Conectar · Executar · Aplicar · Sincronizar  
- AI as system: “Detectei 3 leads sem dono.” — not a mascot  
- No decorative emoji in chrome  

---

## 11. Implementation order (code)

1. Tokens → `app/globals.css` + theme  
2. Primitives → `components/ui/*`  
3. Shell → sidebar + top command bar  
4. Dashboard AI Brief  
5. Pipeline / Clientes / Leads / Agentes / Integrações  
6. Empty + auth + settings  
7. QA grep: ban `blue-` `green-` `red-` `gradient` `shadow-lg` `rounded-2xl`  

**Agent:** `/taco-designer implementa o design system no TACOCLIP`

---

## 12. Component recipes (Tailwind-ready)

```
Primary btn:  bg-[#FF9900] text-black h-9 px-4 rounded-[4px] text-[13px] font-medium
Card:         bg-[#353535] border border-white/10 rounded-[4px] p-4
Page shell:   bg-black · panels #353535
Active nav:   text-[#FF9900] bg-[rgba(255,153,0,0.14)] border-l-2 border-[#FF9900]
Metric:       font-mono text-[28px] text-white tabular-nums
Input:        bg-[#2A2A2A] border border-[#4A4A4A] focus:border-[#FF9900]
```

---

## 13. What “best UX 2027” means here

Not trend-chasing. The best SaaS UX right now for expert tools is:

1. **Agentic surface** that proposes work  
2. **Transparent confidence** so trust scales  
3. **Dense tables + progressive detail** for power users  
4. **Ruthless color discipline** for speed of recognition  
5. **Keyboard-first command** (⌘K) as first-class citizen  
6. **Zero visual noise** so data and decisions dominate  

TACOCLIP Mission Control is built exactly for that.

---

*TACO Assessoria · #FF9900 · #353535 · #FFFFFF · void black · no decoration.*
