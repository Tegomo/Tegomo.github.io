#!/usr/bin/env node
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname } from 'node:path';

const DIST = resolve('dist');

if (!existsSync(DIST)) {
  console.error('dist/ introuvable — lancer `astro build` avant.');
  process.exit(1);
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}

/** Un lien interne résout s'il pointe vers un fichier, ou vers un dossier contenant index.html. */
function resolves(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (clean === '' || clean === '/') return existsSync(join(DIST, 'index.html'));
  const target = join(DIST, clean);
  if (existsSync(target) && statSync(target).isFile()) return true;
  if (existsSync(join(target, 'index.html'))) return true;
  return extname(clean) === '' && existsSync(`${target}.html`);
}

const pages = walk(DIST).filter((f) => f.endsWith('.html'));
const dead = [];

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const hrefs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    // Externes, ancres et protocoles non-http : hors périmètre.
    if (/^(https?:)?\/\//.test(href)) continue;
    if (/^(mailto:|tel:|data:|#)/.test(href)) continue;
    if (!href.startsWith('/')) continue;
    if (!resolves(href)) dead.push(`${page.replace(DIST, '')} → ${href}`);
  }
}

if (dead.length > 0) {
  console.error(`\n${dead.length} lien(s) interne(s) mort(s) :\n`);
  for (const d of dead) console.error(`  ${d}`);
  process.exit(1);
}

console.log(`OK : ${pages.length} pages, aucun lien interne mort.`);
