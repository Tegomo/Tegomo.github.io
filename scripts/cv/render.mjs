// Génère le CV en PDF via Chrome headless. Aucune bibliothèque PDF ajoutée :
// le moteur d'impression du navigateur gère la pagination, les césures et la
// typographie mieux qu'une génération manuelle, et Chrome est déjà présent.
//
// Format US Letter -- norme nord-américaine. A4 par défaut aurait produit un
// document au mauvais format pour le marché visé.

import { writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  profile, summary, immigration, experience, projects, skills,
  education, languages, labels,
} from './data.mjs';

const run = promisify(execFile);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT_DIR = join(import.meta.dirname, '..', '..', 'public', 'cv');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function html(lang) {
  const L = labels[lang];
  const isFr = lang === 'fr';
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<title>${esc(profile.name)} — ${esc(profile.title[lang])}</title>
<style>
  /* US Letter, marges généreuses : un CV serré bord à bord se lit mal une
     fois imprimé, et beaucoup de recruteurs impriment encore. */
  @page { size: letter; margin: 14mm 15mm; }

  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
    font-size: 9.6pt;
    line-height: 1.42;
    color: #1a1a1a;
  }
  a { color: #1a4d8f; text-decoration: none; }

  header { border-bottom: 1.5pt solid #1a1a1a; padding-bottom: 7pt; margin-bottom: 11pt; }
  h1 { margin: 0; font-size: 20pt; letter-spacing: -0.4pt; }
  .role { margin: 2pt 0 6pt; font-size: 11pt; color: #444; font-weight: 600; }
  .contact { font-size: 8.8pt; color: #333; }
  .contact span + span::before { content: " · "; color: #999; }

  /* Pas de letter-spacing sur les titres : l'espacement des lettres est
     restitué comme de vrais espaces à l'extraction de texte -- pdftotext
     rendait "S TAT U T A U C A N A D A", qu'aucun ATS cherchant "Canada"
     n'aurait reconnu. Le poids et la taille suffisent à hiérarchiser. */
  h2 {
    font-size: 8.8pt; font-weight: 700; text-transform: uppercase;
    color: #555; margin: 12pt 0 5pt; padding-bottom: 2.5pt;
    border-bottom: 0.5pt solid #ccc;
  }
  /* Un titre de section ne doit jamais rester seul en bas de page. */
  h2 { break-after: avoid; }

  p { margin: 0 0 5pt; }
  .summary { text-align: justify; }

  /* Statut d'immigration : encadré, jamais noyé dans le texte. C'est
     l'objection numéro un d'un recruteur canadien face à un profil
     international, et elle se lève en une phrase. */
  .status {
    border-left: 2.5pt solid #1a4d8f; background: #f4f7fb;
    padding: 5pt 8pt; margin: 0 0 4pt; font-size: 9pt;
  }

  .job { margin-bottom: 9pt; break-inside: avoid; }
  .job-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10pt; }
  .job-title { font-weight: 700; font-size: 10.2pt; }
  .job-org { font-weight: 600; color: #333; }
  .job-period { font-size: 8.6pt; color: #666; white-space: nowrap; }
  ul { margin: 3pt 0 0; padding-left: 12pt; }
  li { margin-bottom: 2pt; }

  .proj { margin-bottom: 6pt; break-inside: avoid; }
  .proj-name { font-weight: 700; }
  .proj-meta { font-size: 8.4pt; color: #666; }
  .proj-desc { text-align: justify; }

  /* Grille en deux colonnes pour les compétences : compacte sans nuire à la
     lecture par un ATS, qui lit le flux du document et non la mise en page. */
  .skills-row { display: flex; gap: 8pt; margin-bottom: 2.5pt; }
  .skills-label { flex: 0 0 82pt; font-weight: 700; }

  .edu { display: flex; justify-content: space-between; gap: 10pt; margin-bottom: 3pt; }
  .edu-year { color: #666; white-space: nowrap; }
</style>
</head>
<body>
  <header>
    <h1>${esc(profile.name)}</h1>
    <p class="role">${esc(profile.title[lang])}</p>
    <div class="contact">
      <span>${esc(profile.email)}</span><span>${esc(profile.phone)}</span><span>${esc(profile.location[lang])}</span>
      <br />
      <span><a href="https://${profile.portfolio}">${esc(profile.portfolio)}</a></span><span><a href="https://${profile.linkedin}">${esc(profile.linkedin)}</a></span><span><a href="https://${profile.github}">${esc(profile.github)}</a></span>
    </div>
  </header>

  <h2>${esc(L.summary)}</h2>
  <p class="summary">${esc(summary[lang])}</p>

  <h2>${esc(L.immigration)}</h2>
  <p class="status">${esc(immigration[lang])}</p>

  <h2>${esc(L.experience)}</h2>
  ${experience.map((j) => `
  <div class="job">
    <div class="job-head">
      <div><span class="job-title">${esc(j.role[lang])}</span> — <span class="job-org">${esc(j.org)}</span></div>
      <div class="job-period">${esc(j.period[lang])}</div>
    </div>
    <ul>${j.bullets[lang].map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
  </div>`).join('')}

  <h2>${esc(L.projects)}</h2>
  ${projects.map((p) => `
  <div class="proj">
    <div><span class="proj-name">${esc(p.name)}</span> <span class="proj-meta">${esc(p.meta[lang])}</span></div>
    <p class="proj-desc">${esc(p.desc[lang])}</p>
  </div>`).join('')}

  <h2>${esc(L.skills)}</h2>
  ${skills[lang].map(([k, v]) => `
  <div class="skills-row"><div class="skills-label">${esc(k)}</div><div>${esc(v)}</div></div>`).join('')}

  <h2>${esc(L.education)}</h2>
  ${education.map((e) => `
  <div class="edu"><div><strong>${esc(e.degree[lang])}</strong> — ${esc(e.org[lang])}</div><div class="edu-year">${esc(e.year)}</div></div>`).join('')}

  <h2>${esc(L.languages)}</h2>
  ${languages[lang].map((l) => `<p style="margin-bottom:2pt">${esc(l)}</p>`).join('')}
</body>
</html>`;
}

await mkdir(OUT_DIR, { recursive: true });

for (const lang of ['fr', 'en']) {
  // Le HTML intermédiaire va dans le répertoire temporaire du système, pas
  // dans public/ : tout fichier déposé dans public/ est copié tel quel dans
  // dist/ et devient une page servie par le site -- le build passait de 13 à
  // 15 pages, avec deux gabarits de CV publiés par accident.
  const tmp = join(tmpdir(), `cv-${lang}-${process.pid}.html`);
  // Doit rester synchronisé avec CV_FILES dans src/components/Contact.astro ;
  // check-links casse le build si les deux divergent.
  const names = { fr: 'armand-tegomo-voukeng-fr.pdf', en: 'armand-tegomo-en.pdf' };
  const pdf = join(OUT_DIR, names[lang]);
  await writeFile(tmp, html(lang), 'utf8');
  try {
    await run(CHROME, [
      '--headless', '--disable-gpu', '--no-pdf-header-footer',
      `--print-to-pdf=${pdf}`, `file://${tmp}`,
    ]);
  } finally {
    await rm(tmp, { force: true });
  }
  console.log(`${lang} -> ${pdf}`);
}
