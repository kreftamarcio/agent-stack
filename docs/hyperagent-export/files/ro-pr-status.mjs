// read-only: PR state + check runs + job logs for kreftamarcio/q1-agent-stack
const R = 'kreftamarcio/q1-agent-stack';
const T = process.env.GITHUB_TOKEN;
if (!T) { console.error('sem GITHUB_TOKEN'); process.exit(3); }
const H = { Authorization: `Bearer ${T}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
async function get(path) {
  const r = await fetch(`https://api.github.com${path}`, { headers: H });
  const txt = await r.text();
  let body; try { body = JSON.parse(txt); } catch { body = txt; }
  return { status: r.status, body };
}
const out = {};
const mainC = await get(`/repos/${R}/commits/main`);
out.main = mainC.status === 200
  ? { sha: mainC.body.sha, date: mainC.body.commit.committer.date, msg: mainC.body.commit.message.split('\n')[0] }
  : mainC;
out.prs = [];
for (const n of [17, 18]) {
  const p = await get(`/repos/${R}/pulls/${n}`);
  if (p.status !== 200) { out.prs.push({ n, error: p }); continue; }
  const b = p.body;
  const rec = {
    n, title: b.title, state: b.state, draft: b.draft, merged: b.merged,
    mergeable: b.mergeable, mergeable_state: b.mergeable_state,
    head: b.head.ref, head_sha: b.head.sha, base: b.base.ref, base_sha: b.base.sha,
    commits: b.commits, changed_files: b.changed_files,
    created_at: b.created_at, updated_at: b.updated_at, url: b.html_url,
  };
  const cr = await get(`/repos/${R}/commits/${b.head.sha}/check-runs?per_page=100`);
  rec.check_runs_status = cr.status;
  rec.check_runs = cr.status === 200
    ? cr.body.check_runs.map(c => ({
        name: c.name, status: c.status, conclusion: c.conclusion, id: c.id,
        started_at: c.started_at, completed_at: c.completed_at,
        workflow: c.check_suite && c.check_suite.id, app: c.app && c.app.slug,
        details_url: c.details_url,
        summary: c.output && (c.output.summary || c.output.title),
      }))
    : cr.body;
  const st = await get(`/repos/${R}/commits/${b.head.sha}/status`);
  rec.combined_status = st.status === 200
    ? { state: st.body.state, statuses: st.body.statuses.map(s => ({ ctx: s.context, state: s.state, desc: s.description })) }
    : st.body;
  const runs = await get(`/repos/${R}/actions/runs?head_sha=${b.head.sha}&per_page=20`);
  rec.actions_runs_status = runs.status;
  rec.actions_runs = runs.status === 200
    ? runs.body.workflow_runs.map(w => ({ id: w.id, name: w.name, path: w.path, event: w.event, status: w.status, conclusion: w.conclusion, created_at: w.created_at, url: w.html_url }))
    : runs.body;
  out.prs.push(rec);
}
console.log(JSON.stringify(out, null, 2));
