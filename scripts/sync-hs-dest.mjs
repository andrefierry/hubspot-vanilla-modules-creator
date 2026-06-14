#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getHsConfig } from './hs-config.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const modulesDir = join(root, 'hs-src/modules');
const { dest } = getHsConfig();

let updated = 0;

for (const dir of readdirSync(modulesDir)) {
  const htmlPath = join(modulesDir, dir, 'module.html');
  if (!existsSync(htmlPath)) continue;

  const content = readFileSync(htmlPath, 'utf8');
  const next = content.replace(
    /get_asset_url\('\/[^']+\/assets\//g,
    `get_asset_url('${dest}/assets/`,
  );

  if (next !== content) {
    writeFileSync(htmlPath, next);
    console.log(`✓ ${dir}/module.html → ${dest}`);
    updated += 1;
  }
}

console.log(updated ? `\n${updated} file aggiornati.` : '\nNessun file da aggiornare.');
