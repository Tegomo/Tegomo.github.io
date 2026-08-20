// Tableau de bord local -- ne tourne jamais en production, ne fait jamais
// partie du build Astro, n'est jamais déployé. Lié à 127.0.0.1 uniquement :
// aucune authentification n'est nécessaire pour un outil que seule cette
// machine peut joindre.
//
// Lancement : npm run dashboard  ->  http://127.0.0.1:4400

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { listProjects, patchProject, scaffoldDraft, PROJECTS_DIR } from './lib/content.mjs';

const run = promisify(execFile);
const PORT = 4400;
const PUBLIC_DIR = join(import.meta.dirname, 'public');
const REPO_ROOT = join(import.meta.dirname, '..');

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };

async function serveStatic(res, path) {
  try {
    const body = await readFile(join(PUBLIC_DIR, path));
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('introuvable');
  }
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
}

/** Inventaire GitHub : les dépôts déjà représentés par un projet publié ou
 *  brouillon sont marqués `known`, le reste alimente le picker de scaffolding.
 *  `gh` réutilise l'authentification déjà en place sur cette machine --
 *  aucun jeton n'est stocké dans ce dépôt. */
async function githubRepos() {
  const { stdout } = await run('gh', [
    'repo', 'list', '--limit', '50',
    '--json', 'name,description,isPrivate,isFork,updatedAt,url',
  ]);
  const repos = JSON.parse(stdout);
  const projects = await listProjects();
  const known = new Set(projects.map((p) => p.slug));
  return repos.map((r) => ({
    ...r,
    slug: r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
    known: known.has(r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')),
  }));
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const { pathname } = url;

  try {
    if (pathname === '/' ) return serveStatic(res, 'index.html');
    if (pathname === '/dashboard.css' || pathname === '/dashboard.js') return serveStatic(res, pathname.slice(1));

    if (pathname === '/api/projects' && req.method === 'GET') {
      return json(res, 200, await listProjects());
    }

    const patchMatch = pathname.match(/^\/api\/projects\/([a-z0-9-]+)$/);
    if (patchMatch && req.method === 'PATCH') {
      const { field, value, lang } = await readBody(req);
      await patchProject(patchMatch[1], field, value, lang);
      return json(res, 200, { ok: true });
    }

    if (pathname === '/api/github/repos' && req.method === 'GET') {
      try {
        return json(res, 200, await githubRepos());
      } catch (e) {
        // `gh` absent ou non authentifié : on le dit clairement plutôt que
        // de renvoyer une erreur 500 muette.
        return json(res, 200, { error: String(e.message || e), repos: [] });
      }
    }

    const scaffoldMatch = pathname.match(/^\/api\/github\/repos\/([^/]+)\/scaffold$/);
    if (scaffoldMatch && req.method === 'POST') {
      const { description } = await readBody(req);
      const result = await scaffoldDraft({ name: scaffoldMatch[1], description });
      return json(res, 201, result);
    }

    // Vérification à la demande : fait tourner exactement le pipeline de
    // production (astro check + build) sur les fichiers modifiés, plutôt que
    // de dupliquer les règles du schéma Zod dans ce serveur. Volontairement
    // séparée de chaque sauvegarde de champ, qui reste instantanée.
    if (pathname === '/api/verify' && req.method === 'POST') {
      try {
        const { stdout } = await run('npm', ['run', 'build'], { cwd: REPO_ROOT, timeout: 60_000 });
        return json(res, 200, { ok: true, output: stdout.slice(-4000) });
      } catch (e) {
        return json(res, 200, { ok: false, output: (e.stdout || '') + (e.stderr || String(e)) });
      }
    }

    json(res, 404, { error: 'route inconnue' });
  } catch (e) {
    json(res, 400, { error: String(e.message || e) });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Tableau de bord — http://127.0.0.1:${PORT}`);
  console.log(`Contenu : ${PROJECTS_DIR}`);
});
