// Fixture: script autônomo COM freios.
import { execSync } from 'node:child_process';

if (process.env.AUTO_UPDATE_DISABLED === '1') { console.log('kill switch ativo'); process.exit(0); }
const DRY_RUN = process.env.DRY_RUN === '1';
const FORBIDDEN_PATHS = ['src/', 'scripts/', '.gitlab/', '.github/', 'migrations/'];
const ALLOWED_STAGE = ['.agents/skills/registry.json'];

const branch = execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8' }).trim();
if (branch === 'main' || branch === 'master') { console.error('recusado: branch protegida'); process.exit(2); }

for (const p of ALLOWED_STAGE) {
  if (FORBIDDEN_PATHS.some((f) => p.startsWith(f))) throw new Error(`caminho proibido: ${p}`);
  if (!DRY_RUN) execSync(`git add ${p}`);
}
if (!DRY_RUN) {
  execSync('git commit -m "chore(registry): atualização gerada"');
  execSync(`git push origin ${branch}`);
}
