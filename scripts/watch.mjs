#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getHsConfig } from './hs-config.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { dest } = getHsConfig();

console.log(`→ Watch hs-src → ${dest}`);
execSync(`hs cms watch hs-src ${dest} --initial-upload`, { cwd: root, stdio: 'inherit' });
