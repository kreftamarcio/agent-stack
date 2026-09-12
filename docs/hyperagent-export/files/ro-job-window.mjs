const R = 'sheenabrantleybfl8f-png/ski';
const H = { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
const want = [
  { label: 'PR#17 Unit tests', id: 101879951874, ranges: [[688, 730], [1290, 1325], [1455, 1472]] },
  { label: 'PR#17 Lockfile drift', id: 101879951863, ranges: [[175, 200]] },
  { label: 'PR#18 Lockfile drift', id: 101880156661, ranges: [[175, 200]] },
];
for (const j of want) {
  const r = await fetch(`https://api.github.com/repos/${R}/actions/jobs/${j.id}/logs`, { headers: H });
  const lines = (await r.text()).split('\n');
  for (const [a, b] of j.ranges) {
    console.log(`\n##### ${j.label} — linhas ${a}-${b}`);
    console.log(lines.slice(a - 1, b).map((l, i) => `${a + i}| ${l.replace(/^\S+Z /, '')}`).join('\n'));
  }
}
