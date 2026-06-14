#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getHsConfig } from './hs-config.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { dest } = getHsConfig();

console.log(`→ Build di tutti i moduli...`);
execSync('npm run build', { cwd: root, stdio: 'inherit' });

console.log(`\n→ Upload hs-src → ${dest}`);
execSync(`hs cms upload hs-src ${dest}`, { cwd: root, stdio: 'inherit' });
