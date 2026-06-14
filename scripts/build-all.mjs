#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const modulesDir = join(root, 'modules');

let built = 0;

for (const name of readdirSync(modulesDir)) {
  if (name.startsWith('.')) continue;

  const dir = join(modulesDir, name);
  if (!existsSync(join(dir, 'package.json'))) continue;

  console.log(`\n→ Building ${name}...`);
  execSync('npm run build', { cwd: dir, stdio: 'inherit' });
  built += 1;
}

if (!built) {
  console.log('\nNessun modulo da buildare. Crea il primo con: npm run new -- <nome>');
} else {
  console.log('\n✓ Build completata per tutti i moduli.');
}
