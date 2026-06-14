import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export function getHsConfig() {
  const config = JSON.parse(readFileSync(join(root, 'hs.config.json'), 'utf8'));

  if (!config.dest?.startsWith('/')) {
    throw new Error('hs.config.json: "dest" deve iniziare con / (es. "/VITE")');
  }

  return config;
}
