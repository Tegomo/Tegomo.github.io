// Tableau de bord -- ne fait jamais partie du build Astro déployé sur
// tegomo.github.io, mais peut désormais tourner ailleurs qu'en local (voir
// docker-compose.yml, service `dashboard`).
//
// Cet outil a un accès en écriture au contenu du site et exécute des
// commandes shell (`gh`, `npm run build`) : l'exposer hors de 127.0.0.1 sans
// authentification serait dangereux. Règle appliquée ci-dessous : si HOST
// n'est pas une adresse locale, DASHBOARD_USER et DASHBOARD_PASSWORD
// deviennent obligatoires -- le serveur refuse de démarrer plutôt que
// d'exposer un outil non protégé en silence.
//
// Lancement local (comportement historique, inchangé) : npm run dashboard
// Lancement exposé : HOST=0.0.0.0 DASHBOARD_USER=... DASHBOARD_PASSWORD=... node dashboard/server.mjs

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash, timingSafeEqual } from 'node:crypto';
import { listProjects, patchProject, scaffoldDraft, PROJECTS_DIR } from './lib/content.mjs';

const run = promisify(execFile);
const PORT = Number(process.env.PORT) || 4400;
const HOST = process.env.HOST || '127.0.0.1';
const AUTH_USER = process.env.DASHBOARD_USER;
const AUTH_PASS = process.env.DASHBOARD_PASSWORD;
const PUBLIC_DIR = join(import.meta.dirname, 'public');
const REPO_ROOT = join(import.meta.dirname, '..');

const isLocalHost = HOST === '127.0.0.1' || HOST === 'localhost' || HOST === '::1';
if (!isLocalHost && (!AUTH_USER || !AUTH_PASS)) {
  console.error(
    'Refus de démarrer : HOST=' + HOST + ' expose ce serveur au-delà de cette machine, ' +
    'mais DASHBOARD_USER / DASHBOARD_PASSWORD ne sont pas définis. ' +
    'Voir dashboard/README.md.'
  );
  process.exit(1);
}

/** Compare deux chaînes en temps constant, quelle que soit leur longueur --
 *  hacher d'abord évite l'exception de timingSafeEqual sur des tampons de
 *  tailles différentes, qui fuiterait elle-même une information de timing. */
function safeEqual(a, b) {
  const ha = createHash('sha256').update(String(a)).digest();
  const hb = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

function checkAuth(req) {
  if (!AUTH_USER) return true; // aucune credential configurée : mode local historique
  const header = req.headers.authorization || '';
  const [scheme, encoded] = header.split(' ');
  if (scheme !== 'Basic' || !encoded) return false;
  let decoded;
  try { decoded = Buffer.from(encoded, 'base64').toString('utf8'); } catch { return false; }
  const sep = decoded.indexOf(':');
  if (sep === -1) return false;
  const user = decoded.slice(0, sep);
  const pass = decoded.slice(sep + 1);
  return safeEqual(user, AUTH_USER) && safeEqual(pass, AUTH_PASS);
}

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
  if (!checkAuth(req)) {
    res.writeHead(401, {
      'WWW-Authenticate': 'Basic realm="Tableau de bord", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
    });
    return res.end('Authentification requise.');
  }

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

server.listen(PORT, HOST, () => {
  console.log(`Tableau de bord — http://${HOST}:${PORT}`);
  console.log(`Contenu : ${PROJECTS_DIR}`);
  console.log(AUTH_USER ? 'Authentification : activée (Basic Auth)' : 'Authentification : aucune (accès local uniquement)');
});
