// Lit et modifie src/content/projects/*.md pour le tableau de bord local.
//
// Le remplacement de champ est chirurgical (regex ligne par ligne sur le
// frontmatter uniquement), jamais un round-trip YAML complet : re-sérialiser
// le fichier entier reformaterait les blocs narratifs (problem/result/
// decisions, écrits et relus à la main) sans qu'aucun octet n'ait besoin de
// changer. Seuls les champs scalaires de premier niveau sont ciblés -- le
// motif `^champ:` (sans indentation) ne peut pas confondre le `title:` du
// projet avec le `title:` imbriqué d'une décision, qui est toujours indenté.

import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'yaml';

export const PROJECTS_DIR = join(import.meta.dirname, '..', '..', 'src', 'content', 'projects');

const FRONTMATTER = /^---\n([\s\S]*?)\n---/;

function splitFrontmatter(raw) {
  const m = raw.match(FRONTMATTER);
  if (!m) throw new Error('frontmatter introuvable');
  return { fm: m[1], fmEnd: m[0].length, raw };
}

export async function listProjects() {
  const files = (await readdir(PROJECTS_DIR)).filter((f) => f.endsWith('.md'));
  const bySlug = new Map();
  for (const file of files) {
    const [slug, lang] = file.replace(/\.md$/, '').split('.');
    const raw = await readFile(join(PROJECTS_DIR, file), 'utf8');
    const { fm } = splitFrontmatter(raw);
    const data = parse(fm);
    if (!bySlug.has(slug)) bySlug.set(slug, { slug });
    bySlug.get(slug)[lang] = {
      title: data.title, tagline: data.tagline, client: data.client, year: String(data.year),
    };
    // order/published/featured sont partagés entre fr et en ; on les lit une
    // seule fois, quelle que soit la langue rencontrée en premier.
    const entry = bySlug.get(slug);
    entry.order = data.order;
    entry.published = data.published !== false;
    entry.featured = Boolean(data.featured);
    entry.hasCover = Boolean(data.cover);
  }
  return [...bySlug.values()].sort((a, b) => a.order - b.order);
}

const SHARED_FIELDS = new Set(['order', 'published', 'featured']);
const PER_LANG_FIELDS = new Set(['title', 'tagline', 'client', 'year']);

function formatValue(field, value) {
  if (field === 'published' || field === 'featured') return value ? 'true' : 'false';
  if (field === 'order') {
    const n = Number.parseInt(value, 10);
    if (!Number.isInteger(n) || n < 1) throw new Error('order doit être un entier positif');
    return String(n);
  }
  // title/tagline/client/year : toujours entre guillemets pour garantir un
  // type chaîne côté YAML (une valeur comme `year: 2026` sans guillemets
  // serait lue comme un entier, que le schéma Zod `z.string()` rejette).
  const s = String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return `"${s}"`;
}

async function patchFile(path, field, value) {
  const raw = await readFile(path, 'utf8');
  const { fm } = splitFrontmatter(raw);
  const line = `${field}: ${formatValue(field, value)}`;
  const re = new RegExp(`^${field}:.*$`, 'm');
  const newFm = re.test(fm) ? fm.replace(re, line) : `${fm}\n${line}`;
  await writeFile(path, raw.replace(fm, newFm), 'utf8');
}

/** Applique un champ à un projet. Les champs partagés (order/published/
 *  featured) s'écrivent dans les deux fichiers de langue à la fois -- il
 *  serait incohérent qu'un projet soit visible en français et masqué en
 *  anglais. Les champs de texte n'écrivent que la langue ciblée. */
export async function patchProject(slug, field, value, lang) {
  if (SHARED_FIELDS.has(field)) {
    await patchFile(join(PROJECTS_DIR, `${slug}.fr.md`), field, value);
    await patchFile(join(PROJECTS_DIR, `${slug}.en.md`), field, value);
  } else if (PER_LANG_FIELDS.has(field)) {
    if (lang !== 'fr' && lang !== 'en') throw new Error('lang requis pour ce champ');
    await patchFile(join(PROJECTS_DIR, `${slug}.${lang}.md`), field, value);
  } else {
    throw new Error(`champ non éditable depuis le tableau de bord : ${field}`);
  }
}

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// Marge volontaire au-delà des seuils du schéma (120 caractères pour
// `problem`, 80 pour `result` et le corps de chaque décision) : un gabarit
// qui vise juste casse le build dès qu'un mot change de langue.
const PLACEHOLDER = (fr) => (fr
  ? "<!-- À VALIDER --> Contenu à écrire à partir du dépôt réel : quel problème ce projet résout, dans quel contexte, sous quelle contrainte dominante -- à préciser avec Claude à partir du code source."
  : "<!-- À VALIDER --> Content to write from the real repository: what problem this project solves, in what context, under what dominant constraint -- to detail with Claude from the source code.");

const PLACEHOLDER_RESULT = (fr) => (fr
  ? "<!-- À VALIDER --> Résultat mesurable ou état de livraison réel du projet, à confirmer avant toute publication."
  : "<!-- À VALIDER --> Measurable result or real delivery state of the project, to confirm before any publication.");

function scaffoldBody({ project, order, title, tagline, lang, fr }) {
  return `---
lang: ${lang}
project: ${project}
order: ${order}
published: false
featured: false
title: "${title.replace(/"/g, '\\"')}"
tagline: "${(tagline || (fr ? '<!-- À VALIDER : accroche -->' : '<!-- À VALIDER: tagline -->')).replace(/"/g, '\\"')}"
client: "<!-- À VALIDER -->"
year: "<!-- À VALIDER -->"
role: "<!-- À VALIDER -->"
team: "<!-- À VALIDER -->"
duration: "<!-- À VALIDER -->"
problem: >-
  ${PLACEHOLDER(fr)}
result: >-
  ${PLACEHOLDER_RESULT(fr)}
decisions:
  - title: "<!-- À VALIDER : premier arbitrage -->"
    body: >-
      ${fr ? "<!-- À VALIDER --> Pourquoi ce choix plutôt qu'un autre était possible, et ce que ce choix a coûté en échange -- à détailler avec Claude." : "<!-- À VALIDER --> Why this choice was made over another possible one, and what it cost in exchange -- to detail with Claude."}
  - title: "<!-- À VALIDER : second arbitrage -->"
    body: >-
      ${fr ? "<!-- À VALIDER --> Pourquoi ce choix plutôt qu'un autre était possible, et ce que ce choix a coûté en échange -- à détailler avec Claude." : "<!-- À VALIDER --> Why this choice was made over another possible one, and what it cost in exchange -- to detail with Claude."}
stack:
  - group: "<!-- À VALIDER -->"
    items: ["<!-- À VALIDER -->"]
---

<!-- À VALIDER --> ${fr ? 'Corps du case study à écrire.' : 'Case study body to write.'}
`;
}

/** Crée un brouillon à partir d'un dépôt GitHub. `published: false` dès le
 *  départ : la case study n'existe pas encore, seule une coquille valide au
 *  regard du schéma. Rien de ceci n'est publié tant qu'un humain ne l'a pas
 *  réécrit avec de vrais faits -- un dépôt ne documente jamais lui-même son
 *  rôle, son équipe ou ses arbitrages. */
export async function scaffoldDraft(repo) {
  const project = slugify(repo.name);
  const existing = await listProjects();
  if (existing.some((p) => p.slug === project)) throw new Error('un projet avec ce slug existe déjà');
  const order = existing.length ? Math.max(...existing.map((p) => p.order)) + 1 : 1;
  for (const [lang, fr] of [['fr', true], ['en', false]]) {
    const path = join(PROJECTS_DIR, `${project}.${lang}.md`);
    await writeFile(path, scaffoldBody({ project, order, title: repo.name, tagline: repo.description, lang, fr }), 'utf8');
  }
  return { project, order };
}
