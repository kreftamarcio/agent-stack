#!/usr/bin/env tsx

import { checkAndEnforceGitHubProtection } from '../src/protection/branch-protection.js';

checkAndEnforceGitHubProtection()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Falha fatal na execução da proteção de branch:', err);
    process.exit(1);
  });
