#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { getHsConfig } from './hs-config.mjs';

const name = process.argv[2];

if (!name || !/^[a-z][a-z0-9-]*$/.test(name)) {
  console.error('Uso: npm run new -- <nome-modulo>');
  console.error('Esempio: npm run new -- slider');
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const templateDir = join(root, 'templates/module');
const moduleDir = join(root, 'modules', name);
const hsModuleDir = join(root, 'hs-src/modules', `${name}.module`);
const assetsDir = join(root, 'hs-src/assets', name);

const { dest: hsDest } = getHsConfig();

if (existsSync(moduleDir) || existsSync(hsModuleDir)) {
  console.error(`Errore: il modulo "${name}" esiste già.`);
  process.exit(1);
}

const fill = (content) => content
  .replaceAll('__NAME__', name)
  .replaceAll('__HS_DEST__', hsDest);

const copyTemplate = (relativePath) => {
  const source = join(templateDir, relativePath);
  const target = join(moduleDir, relativePath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, fill(readFileSync(source, 'utf8')));
};

console.log(`\n→ Creazione modulo "${name}"...\n`);

mkdirSync(moduleDir, { recursive: true });
mkdirSync(assetsDir, { recursive: true });

for (const file of ['package.json', 'vite.config.js', 'index.html', 'src/main.js', 'src/style.css']) {
  copyTemplate(file);
}

try {
  execSync(
    `hs cms module create ${name} hs-src/modules/${name}.module --module-label="${name}" --react-type=false --content-types=ANY`,
    { cwd: root, stdio: 'inherit' },
  );
} catch {
  console.warn('\n⚠ hs cms module create fallito — creo la cartella HubSpot manualmente.');
  mkdirSync(hsModuleDir, { recursive: true });
  writeFileSync(join(hsModuleDir, 'meta.json'), JSON.stringify({
    label: name,
    css_assets: [],
    external_js: [],
    global: false,
    host_template_types: ['PAGE'],
    js_assets: [],
    other_assets: [],
    smart_type: 'NOT_SMART',
    tags: [],
    is_available_for_new_content: true,
  }, null, 2) + '\n');
}

writeFileSync(join(hsModuleDir, 'module.html'), fill(readFileSync(join(templateDir, 'module.html'), 'utf8')));
writeFileSync(join(hsModuleDir, 'fields.json'), fill(readFileSync(join(templateDir, 'fields.json'), 'utf8')));

console.log('\n→ npm install...');
execSync('npm install', { cwd: moduleDir, stdio: 'inherit' });

console.log('\n→ Build iniziale...');
execSync('npm run build', { cwd: moduleDir, stdio: 'inherit' });

console.log(`
✓ Modulo "${name}" pronto!

  Dev locale:   cd modules/${name} && npm run dev
  Build solo:   cd modules/${name} && npm run build
  Build tutti:  npm run build
  Deploy HS:    npm run deploy
`);
