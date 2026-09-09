#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build a self-contained HTML dashboard (PT-BR) from skillscraper output.
Usage: python3 build_dashboard.py --out out_final --html dashboard.html [--max-rows 2500]
"""
import argparse, json, html, datetime as dt, collections

ap = argparse.ArgumentParser()
ap.add_argument("--out", default="out_final")
ap.add_argument("--html", default="dashboard.html")
ap.add_argument("--max-rows", type=int, default=2500)
args = ap.parse_args()

skills = json.load(open("%s/skills.json" % args.out, encoding="utf-8"))
repos = json.load(open("%s/repos.json" % args.out, encoding="utf-8"))
summary = json.load(open("%s/summary.json" % args.out, encoding="utf-8"))

# Dashboard rows: official + registry + community sources, without intra-repo duplicates.
# Aggregator items (bulk mirrors of other repos) are counted in the KPIs but not listed.
rows = [s for s in skills if s["tier"] != "aggregator" and not s.get("is_intra_repo_duplicate")]
rows = rows[: args.max_rows]

def compact(s):
    return {
        "r": s["rank"], "sc": s["score"], "n": s["name"], "co": s["company"], "t": s["tier"], "o": s["official"],
        "rp": s["repo_full"], "c": s["category"], "rel": s["ai_engineer_relevance"], "v": s["valid"],
        "m": bool(s.get("is_mirror_copy")), "d": (s["description"] or "")[:260], "u": s["url"],
        "st": s["repo_stars"] or 0, "in": s.get("registry_installs") or 0, "wk": s.get("registry_weekly_installs") or 0,
        "sp": s["has_scripts"], "rf": s["has_references"], "as": s["has_assets"], "w": s["body_words"],
        "p": s.get("repo_pushed_at") or "", "lic": s.get("license") or s.get("repo_license") or "",
    }

data = [compact(s) for s in rows]
scraped = summary["scraped_at"][:16].replace("T", " ") + " UTC"

by_company = collections.Counter()
valid_by_company = collections.Counter()
for s in skills:
    if s["tier"] == "aggregator":
        continue
    by_company[s["company"]] += 1
    if s["valid"]:
        valid_by_company[s["company"]] += 1
companies = sorted(by_company.items(), key=lambda kv: -kv[1])

official_repos = [r for r in repos if r["official"]]
n_official_skills = sum(1 for s in skills if s["tier"] == "official")
n_registry_skills = sum(1 for s in skills if s["tier"] == "registry")
n_agg = sum(1 for s in skills if s["tier"] == "aggregator")
n_mirror = sum(1 for s in skills if s.get("is_mirror_copy"))

cats = sorted(set(s["c"] for s in data))
comps = sorted(set(s["co"] for s in data))

company_bars = "".join(
    '<div class="bar"><span class="bar-label">%s</span><span class="bar-track"><span class="bar-fill" style="width:%.1f%%"></span></span><span class="bar-num">%d <small>(%d válidas)</small></span></div>'
    % (html.escape(c), 100.0 * n / companies[0][1], n, valid_by_company[c]) for c, n in companies[:14]
)

repo_rows = "".join(
    '<tr><td><a href="%s" target="_blank" rel="noopener noreferrer">%s</a></td><td>%s</td><td><span class="tag tag-%s">%s</span></td><td class="num">%s</td><td class="num">%d</td><td class="num">%d</td><td>%s</td><td>%s</td></tr>'
    % (html.escape(r["url"]), html.escape(r["repo_full"]), html.escape(r["company"] or ""), r["tier"], r["tier"],
       format(r["stars"] or 0, ","), r["skill_count"], r["valid_count"], (r["pushed_at"] or "")[:10], html.escape(r["license"] or "—"))
    for r in sorted(repos, key=lambda r: (0 if r["official"] else 1, -(r["stars"] or 0))) if r["skill_count"] > 0
)

page = r"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Índice Global de Agent Skills para Engenheiros de IA — %(scraped)s</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{--bg:#ffffff;--ink:#0b1220;--muted:#5b6474;--line:#e3e7ee;--blue:#0b4fd6;--blue-soft:#e8effc;--green:#0f8a4b;--amber:#b9770e;--red:#b42318;--panel:#f6f8fb;--mono:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,monospace;--sans:'IBM Plex Sans',system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);font-size:14px;line-height:1.45}
a{color:var(--blue);text-decoration:none}a:hover{text-decoration:underline}
.wrap{max-width:1440px;margin:0 auto;padding:28px 40px 64px}
header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:2px solid var(--ink);padding-bottom:18px;margin-bottom:22px}
.kicker{font-family:var(--mono);font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--blue);margin:0 0 8px}
h1{font-size:30px;line-height:1.15;margin:0;font-weight:700;letter-spacing:-.01em}
.sub{color:var(--muted);margin:8px 0 0;max-width:820px}
.stamp{font-family:var(--mono);font-size:12px;color:var(--muted);text-align:right}
.stamp b{color:var(--ink)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:0 0 22px}
.kpi{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:14px 16px}
.kpi .v{font-family:var(--mono);font-size:26px;font-weight:600;letter-spacing:-.02em}
.kpi .l{color:var(--muted);font-size:12px;margin-top:2px}
.grid2{display:grid;grid-template-columns:1.1fr .9fr;gap:20px;margin-bottom:26px}
@media(max-width:1000px){.grid2{grid-template-columns:1fr}.wrap{padding:20px 18px 48px}}
.panel{border:1px solid var(--line);border-radius:8px;padding:16px 18px;background:#fff}
.panel h2{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 12px;font-family:var(--mono);font-weight:600}
.bar{display:grid;grid-template-columns:190px 1fr 130px;align-items:center;gap:10px;margin:6px 0;font-size:13px}
.bar-track{height:10px;background:var(--blue-soft);border-radius:3px;overflow:hidden}
.bar-fill{display:block;height:100%%;background:var(--blue)}
.bar-num{font-family:var(--mono);text-align:right}
.bar-num small{color:var(--muted)}
.method{font-size:13px;color:var(--ink)}
.method li{margin:4px 0}
.method code{font-family:var(--mono);background:var(--panel);padding:1px 5px;border-radius:4px;font-size:12px}
.controls{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 12px}
.controls input[type=search]{flex:1;min-width:240px;padding:9px 12px;border:1px solid var(--line);border-radius:6px;font:inherit;font-size:14px}
.controls select{padding:8px 10px;border:1px solid var(--line);border-radius:6px;font:inherit;background:#fff}
.controls label.chk{display:flex;gap:6px;align-items:center;color:var(--muted);font-size:13px;white-space:nowrap}
.count{font-family:var(--mono);font-size:12px;color:var(--muted);margin-left:auto}
table{width:100%%;border-collapse:collapse;font-size:13px}
th,td{padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top;text-align:left}
th{position:sticky;top:0;background:#fff;font-family:var(--mono);font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);cursor:pointer;user-select:none;white-space:nowrap;border-bottom:2px solid var(--line)}
th.sorted{color:var(--blue)}
td.num{font-family:var(--mono);text-align:right;white-space:nowrap}
th.num{text-align:right}
.name{font-weight:600}
.desc{color:var(--muted);font-size:12.5px;margin-top:2px;max-width:560px}
.tag{display:inline-block;font-family:var(--mono);font-size:10.5px;letter-spacing:.04em;text-transform:uppercase;padding:2px 6px;border-radius:4px;border:1px solid var(--line);color:var(--muted);white-space:nowrap}
.tag-official{background:var(--blue-soft);color:var(--blue);border-color:#c9d8f7}
.tag-registry{background:#eefbf3;color:var(--green);border-color:#c8ecd6}
.tag-community{background:#fff7e8;color:var(--amber);border-color:#f3dfb5}
.tag-aggregator{background:#f3f4f6;color:#6b7280}
.rel-high{color:var(--green);font-weight:600}.rel-medium{color:var(--amber)}.rel-low{color:var(--muted)}
.score{font-family:var(--mono);font-weight:600}
.flags{font-family:var(--mono);font-size:11px;color:var(--muted);white-space:nowrap}
.mirror{color:var(--red);font-size:11px;font-family:var(--mono)}
.tblwrap{max-height:70vh;overflow:auto;border:1px solid var(--line);border-radius:8px}
.foot{color:var(--muted);font-size:12px;margin-top:26px;border-top:1px solid var(--line);padding-top:12px;font-family:var(--mono)}
details summary{cursor:pointer;color:var(--blue);font-weight:600;margin:12px 0}
.repos td,.repos th{font-size:12.5px}
</style>
</head>
<body><div class="wrap">
<header>
  <div>
    <p class="kicker">skillscraper · agentskills.io standard · GitHub + skills.sh</p>
    <h1>Índice Global de Agent Skills para Engenheiros de IA</h1>
    <p class="sub">Todas as skills (<code>SKILL.md</code>) extraídas dos repositórios oficiais de Anthropic, OpenAI, Google/Gemini, xAI/Grok, Z.ai/GLM, Moonshot/Kimi e Alibaba/Qwen, mais as fontes com mais instalações no registro global skills.sh. Cada skill foi baixada, parseada e validada contra a especificação aberta na data indicada.</p>
  </div>
  <div class="stamp">Validado em<br><b>%(scraped)s</b><br>%(nrepos)d repositórios · %(nofficial)d oficiais</div>
</header>

<div class="kpis">
  <div class="kpi"><div class="v">%(total)s</div><div class="l">SKILL.md encontrados (todas as fontes)</div></div>
  <div class="kpi"><div class="v">%(valid)s</div><div class="l">válidos pela spec (frontmatter, name, description)</div></div>
  <div class="kpi"><div class="v">%(nofficialskills)s</div><div class="l">skills em repositórios oficiais das empresas de IA</div></div>
  <div class="kpi"><div class="v">%(nregistry)s</div><div class="l">skills das fontes top do skills.sh</div></div>
  <div class="kpi"><div class="v">%(nmirror)s</div><div class="l">cópias espelhadas detectadas por hash (rebaixadas −15)</div></div>
  <div class="kpi"><div class="v">%(nagg)s</div><div class="l">itens do agregador sickn33 (contados nos totais, não listados)</div></div>
</div>

<div class="grid2">
  <div class="panel"><h2>Skills por empresa / fonte (sem agregador)</h2>%(bars)s</div>
  <div class="panel"><h2>Metodologia de validação e score (0–100)</h2>
    <ul class="method">
      <li><b>Proveniência (30)</b>: repositório oficial da empresa = 30 · fonte top do skills.sh = 18 · comunidade = 10 · agregador = 4.</li>
      <li><b>Popularidade (25)</b>: log das estrelas do repositório (satura em ~180k).</li>
      <li><b>Manutenção (15)</b>: último push ≤30d = 15 · ≤90d = 12 · ≤180d = 8 · ≤365d = 4.</li>
      <li><b>Conformidade com a spec (10)</b>: frontmatter YAML válido, <code>name</code> em kebab-case ≤64, <code>name</code> igual à pasta, <code>description</code> 1–1024 chars.</li>
      <li><b>Riqueza (10)</b>: <code>scripts/</code>, <code>references/</code>, <code>assets/</code> e tamanho do corpo.</li>
      <li><b>Adoção (10)</b>: instalações no skills.sh (log, satura em 1M).</li>
      <li><b>Penalidades</b>: cópia espelhada (mesmo conteúdo em fonte de tier superior) −15 · repositório arquivado −20.</li>
    </ul>
  </div>
</div>

<div class="panel">
  <h2>Explorar skills</h2>
  <div class="controls">
    <input id="q" type="search" placeholder="Buscar por nome, descrição, repositório…">
    <select id="fco"><option value="">Todas as empresas</option>%(compopts)s</select>
    <select id="ft"><option value="">Todos os tiers</option><option value="official">Oficial</option><option value="registry">Top skills.sh</option><option value="community">Comunidade</option></select>
    <select id="fc"><option value="">Todas as categorias</option>%(catopts)s</select>
    <select id="fr"><option value="">Relevância p/ Eng. IA</option><option value="high">Alta</option><option value="medium">Média</option><option value="low">Baixa</option></select>
    <label class="chk"><input id="fv" type="checkbox" checked> só válidas</label>
    <label class="chk"><input id="fm" type="checkbox" checked> ocultar espelhos</label>
    <span class="count" id="count"></span>
  </div>
  <div class="tblwrap"><table id="t"><thead><tr>
    <th data-k="r" class="num">#</th><th data-k="sc" class="num sorted">Score</th><th data-k="n">Skill</th><th data-k="co">Empresa</th><th data-k="t">Tier</th><th data-k="c">Categoria</th><th data-k="rel">Relev.</th><th data-k="st" class="num">★ Repo</th><th data-k="in" class="num">Installs</th><th data-k="p">Push</th><th>Extras</th>
  </tr></thead><tbody id="tb"></tbody></table></div>
</div>

<details><summary>Repositórios varridos (%(nrepos)d) — clique para expandir</summary>
<div class="panel repos"><div class="tblwrap" style="max-height:60vh"><table><thead><tr><th>Repositório</th><th>Empresa</th><th>Tier</th><th class="num">★</th><th class="num">Skills</th><th class="num">Válidas</th><th>Último push</th><th>Licença</th></tr></thead><tbody>%(reporows)s</tbody></table></div></div>
</details>

<p class="foot">Gerado por skillscraper em %(scraped)s · fontes: api.github.com, codeload.github.com, skills.sh · spec: agentskills.io/specification · Score e categorias são heurísticos e reproduzíveis pelo script incluído.</p>
</div>
<script>
const DATA=%(data)s;
const fmt=n=>n?n.toLocaleString('pt-BR'):'—';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sortK='sc',sortDir=-1;
const $=id=>document.getElementById(id);
function relLabel(r){return r==='high'?'alta':r==='medium'?'média':'baixa'}
function render(){
  const q=$('q').value.trim().toLowerCase(),co=$('fco').value,t=$('ft').value,c=$('fc').value,r=$('fr').value,v=$('fv').checked,m=$('fm').checked;
  let rows=DATA.filter(s=>(!q||(s.n+' '+s.d+' '+s.rp+' '+s.co).toLowerCase().includes(q))&&(!co||s.co===co)&&(!t||s.t===t)&&(!c||s.c===c)&&(!r||s.rel===r)&&(!v||s.v)&&(!m||!s.m));
  rows.sort((a,b)=>{const x=a[sortK],y=b[sortK];if(x===y)return a.r-b.r;return (x>y?1:-1)*sortDir});
  $('count').textContent=rows.length.toLocaleString('pt-BR')+' skills';
  const lim=rows.slice(0,1500);
  $('tb').innerHTML=lim.map(s=>`<tr>
    <td class="num">${s.r}</td><td class="num"><span class="score">${s.sc.toFixed(1)}</span></td>
    <td><div class="name"><a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.n)}</a>${s.m?' <span class="mirror">espelho</span>':''}${s.v?'':' <span class="mirror">inválida</span>'}</div><div class="desc">${esc(s.d)}</div><div class="flags">${esc(s.rp)}${s.lic?' · '+esc(s.lic):''}</div></td>
    <td>${esc(s.co)}</td><td><span class="tag tag-${s.t}">${s.t}</span></td><td>${esc(s.c)}</td><td class="rel-${s.rel}">${relLabel(s.rel)}</td>
    <td class="num">${fmt(s.st)}</td><td class="num">${fmt(s.in)}${s.wk?'<br><small>'+fmt(s.wk)+'/8 sem</small>':''}</td><td class="num">${esc(s.p.slice(0,10))}</td>
    <td class="flags">${s.sp?'scripts ':''}${s.rf?'refs ':''}${s.as?'assets ':''}${s.w}w</td></tr>`).join('');
  if(rows.length>lim.length){$('tb').innerHTML+=`<tr><td colspan="11" style="color:#5b6474;text-align:center">Mostrando ${lim.length} de ${rows.length} — refine a busca para ver o restante.</td></tr>`}
}
document.querySelectorAll('th[data-k]').forEach(th=>th.addEventListener('click',()=>{const k=th.dataset.k;if(sortK===k)sortDir*=-1;else{sortK=k;sortDir=(k==='n'||k==='co'||k==='t'||k==='c'||k==='rel')?1:-1}document.querySelectorAll('th').forEach(x=>x.classList.remove('sorted'));th.classList.add('sorted');render()}));
['q','fco','ft','fc','fr','fv','fm'].forEach(id=>$(id).addEventListener('input',render));
render();
</script>
</body></html>
"""

out = page % {
    "scraped": html.escape(scraped), "nrepos": len([r for r in repos if r["skill_count"] > 0]), "nofficial": len([r for r in official_repos if r["skill_count"] > 0]),
    "total": format(summary["skills_total"], ","), "valid": format(summary["skills_valid"], ","),
    "nofficialskills": format(n_official_skills, ","), "nregistry": format(n_registry_skills, ","),
    "nmirror": format(n_mirror, ","), "nagg": format(n_agg, ","), "bars": company_bars,
    "compopts": "".join('<option value="%s">%s</option>' % (html.escape(c), html.escape(c)) for c in comps),
    "catopts": "".join('<option value="%s">%s</option>' % (html.escape(c), html.escape(c)) for c in cats),
    "reporows": repo_rows, "data": json.dumps(data, ensure_ascii=False).replace("</", "<\\/"),
}
with open(args.html, "w", encoding="utf-8") as f:
    f.write(out)
print("dashboard rows:", len(data), "| html bytes:", len(out.encode("utf-8")), "->", args.html)
