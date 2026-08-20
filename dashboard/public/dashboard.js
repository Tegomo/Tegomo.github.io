async function api(path, options) {
  const res = await fetch(path, options);
  const data = await res.json();
  if (!res.ok || data.error) throw new Error(data.error || `${res.status}`);
  return data;
}

function flash(el) {
  el.classList.add('saved');
  setTimeout(() => el.classList.remove('saved'), 900);
}

async function patch(slug, field, value, lang, fieldEl) {
  try {
    await api(`/api/projects/${slug}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ field, value, lang }),
    });
    if (fieldEl) flash(fieldEl);
  } catch (e) {
    alert(`Échec de l'enregistrement (${field}) : ${e.message}`);
  }
}

function textField(label, slug, field, lang, value) {
  const wrap = document.createElement('div');
  wrap.className = 'field';
  const l = document.createElement('label');
  l.textContent = lang ? `${label} · ${lang.toUpperCase()}` : label;
  const input = document.createElement('input');
  input.type = 'text';
  input.value = value ?? '';
  input.addEventListener('change', () => patch(slug, field, input.value, lang, wrap));
  wrap.append(l, input);
  return wrap;
}

function renderProject(p) {
  const el = document.createElement('div');
  el.className = 'project';

  const head = document.createElement('div');
  head.className = 'project-head';

  const slugEl = document.createElement('span');
  slugEl.className = 'slug';
  slugEl.textContent = p.slug;

  const pub = document.createElement('label');
  pub.className = 'toggle';
  const pubCb = document.createElement('input');
  pubCb.type = 'checkbox'; pubCb.checked = p.published;
  pubCb.addEventListener('change', () => patch(p.slug, 'published', pubCb.checked));
  pub.append(pubCb, document.createTextNode(' Visible sur le site'));

  const fav = document.createElement('label');
  fav.className = 'toggle';
  const favCb = document.createElement('input');
  favCb.type = 'checkbox'; favCb.checked = p.featured;
  favCb.addEventListener('change', () => patch(p.slug, 'featured', favCb.checked));
  fav.append(favCb, document.createTextNode(' Favori (en avant sur la grille)'));

  const orderWrap = document.createElement('div');
  orderWrap.className = 'field';
  const orderLabel = document.createElement('label');
  orderLabel.textContent = 'Ordre';
  const orderInput = document.createElement('input');
  orderInput.type = 'number'; orderInput.min = '1'; orderInput.style.width = '5rem';
  orderInput.value = p.order;
  orderInput.addEventListener('change', () => patch(p.slug, 'order', Number(orderInput.value), undefined, orderWrap));
  orderWrap.append(orderLabel, orderInput);

  const spacer = document.createElement('div');
  spacer.className = 'spacer';

  head.append(slugEl, pub, fav, spacer, orderWrap);

  const fields = document.createElement('div');
  fields.className = 'project-fields';
  for (const lang of ['fr', 'en']) {
    const d = p[lang] || {};
    fields.append(
      textField('Titre', p.slug, 'title', lang, d.title),
      textField('Client', p.slug, 'client', lang, d.client),
      textField('Accroche', p.slug, 'tagline', lang, d.tagline),
      textField('Année', p.slug, 'year', lang, d.year),
    );
  }

  el.append(head, fields);
  return el;
}

function renderRepo(r) {
  const el = document.createElement('div');
  el.className = 'repo';
  const name = document.createElement('span');
  name.className = 'name'; name.textContent = r.name;
  const desc = document.createElement('span');
  desc.className = 'desc'; desc.textContent = r.description || '(sans description)';
  const priv = document.createElement('span');
  priv.className = 'tag' + (r.isPrivate ? ' private' : '');
  priv.textContent = r.isPrivate ? 'privé' : 'public';
  el.append(name, desc, priv);

  if (r.known) {
    const tag = document.createElement('span');
    tag.className = 'tag'; tag.textContent = 'déjà représenté';
    el.append(tag);
  } else {
    const btn = document.createElement('button');
    btn.textContent = 'Créer un brouillon';
    btn.addEventListener('click', async () => {
      btn.disabled = true; btn.textContent = '…';
      try {
        await api(`/api/github/repos/${encodeURIComponent(r.name)}/scaffold`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description: r.description }),
        });
        await loadProjects();
        btn.textContent = 'Brouillon créé ✓';
      } catch (e) {
        btn.disabled = false; btn.textContent = 'Créer un brouillon';
        alert(`Échec : ${e.message}`);
      }
    });
    el.append(btn);
  }
  return el;
}

async function loadProjects() {
  const box = document.getElementById('projects');
  box.innerHTML = '';
  const projects = await api('/api/projects');
  for (const p of projects) box.append(renderProject(p));
}

async function loadRepos() {
  const box = document.getElementById('repos');
  box.innerHTML = 'Chargement…';
  const data = await api('/api/github/repos');
  box.innerHTML = '';
  if (data.error) {
    const err = document.createElement('p');
    err.className = 'error';
    err.textContent = `gh indisponible : ${data.error}`;
    box.append(err);
    return;
  }
  for (const r of data) box.append(renderRepo(r));
}

document.getElementById('verify').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  const out = document.getElementById('verify-output');
  btn.disabled = true; btn.textContent = 'Vérification…';
  out.hidden = false; out.textContent = '';
  try {
    const r = await api('/api/verify', { method: 'POST' });
    out.textContent = (r.ok ? '✓ Build réussi\n\n' : '✗ Build en échec\n\n') + r.output;
  } catch (e2) {
    out.textContent = `Erreur : ${e2.message}`;
  } finally {
    btn.disabled = false; btn.textContent = 'Vérifier le site (npm run build)';
  }
});

loadProjects();
loadRepos();
