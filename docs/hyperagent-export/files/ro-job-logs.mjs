const R = 'sheenabrantleybfl8f-png/ski';
const T = process.env.GITHUB_TOKEN;
const H = { Authorization: `Bearer ${T}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
const jobs = [
  { pr: 17, name: 'Unit tests', id: 101879951874 },
  { pr: 17, name: 'Lockfile drift', id: 101879951863 },
  { pr: 18, name: 'Lockfile drift', id: 101880156661 },
];
for (const j of jobs) {
  console.log(`\n##### PR#${j.pr} ${j.name} (job ${j.id})`);
  const r = await fetch(`https://api.github.com/repos/${R}/actions/jobs/${j.id}/logs`, { headers: H, redirect: 'follow' });
  if (!r.ok) { console.log(`HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`); continue; }
  const txt = await r.text();
  const lines = txt.split('\n');
  console.log(`-- total ${lines.length} linhas; trecho relevante:`);
  const hits = [];
  lines.forEach((l, i) => {
    if (/error|fail|not ok|Error:|##\[error\]|exit code|npm ERR|EUSAGE|drift|✖|✗/i.test(l)) hits.push(`${i + 1}: ${l.trim().slice(0, 400)}`);
  });
  console.log(hits.slice(-40).join('\n') || '(nenhum match)');
  console.log('-- ultimas 15 linhas --');
  console.log(lines.slice(-16).map((l, i) => l.trim().slice(0, 400)).join('\n'));
}
