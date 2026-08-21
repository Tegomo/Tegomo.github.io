# Tableau de bord

Outil interne pour éditer les projets du portfolio sans toucher le YAML à la
main. Ne fait jamais partie du build Astro déployé sur `tegomo.github.io` --
le site public reste statique et sans backend, quoi qu'il arrive côté
tableau de bord.

## Lancer en local (comportement d'origine)

```bash
npm run dashboard
```

Puis ouvrir http://127.0.0.1:4400 — lié à `127.0.0.1` uniquement, aucune
authentification requise : seule cette machine peut le joindre.

## Lancer exposé (accessible au-delà de cette machine)

```bash
cp .env.example .env
# éditer .env : DASHBOARD_USER, DASHBOARD_PASSWORD, éventuellement GH_TOKEN
docker compose up --build -d dashboard
```

Ouvre http://localhost:4400 (ou l'IP/le domaine de la machine qui l'exécute),
protégé par Basic Auth. Sans `DASHBOARD_USER`/`DASHBOARD_PASSWORD` définis,
le serveur **refuse de démarrer** dès que `HOST` n'est plus une adresse
locale -- pas de mode dégradé silencieux qui l'exposerait sans protection.

**Ce mot de passe ne suffit qu'derrière une vraie terminaison TLS.** Ce
conteneur ne sert que du HTTP en clair ; un Basic Auth transmis sans
chiffrement se lit en clair sur le réseau. Pour un déploiement réel, mettre
un reverse proxy devant (Caddy fait du HTTPS automatique en une ligne de
configuration), ou passer par un tunnel type Cloudflare Tunnel.

**Inventaire GitHub dans le conteneur :** nécessite `GH_TOKEN` dans `.env`
(`gh auth token` pour le récupérer depuis une session déjà authentifiée). Le
montage de `~/.config/gh` ne suffit pas si `gh` stocke son jeton dans le
trousseau système -- le cas par défaut sur macOS -- puisqu'un conteneur ne
peut pas lire le trousseau de la machine hôte. Confirmé en testant : la
requête échouait avec `401 Requires authentication` tant que `GH_TOKEN`
n'était pas fourni explicitement.

## Ce qu'il fait

- **Visibilité et ordre** — cocher/décocher un projet (`published`), le
  marquer favori (`featured`, passe devant sur la grille), changer son
  ordre.
- **Champs de la vue** — titre, accroche, client, année, par langue.
  Modification chirurgicale : seule la ligne concernée change dans le
  fichier, jamais un ré-encodage YAML complet qui reformaterait les blocs
  narratifs (`problem`, `result`, `decisions`) écrits à la main.
- **Inventaire GitHub** — liste des dépôts du compte (via `gh`, déjà
  authentifié localement). Un dépôt sans projet correspondant peut être
  scaffoldé en brouillon : deux fichiers `<slug>.fr.md` / `<slug>.en.md`
  valides au regard du schéma, marqués `published: false` et `À VALIDER`
  partout. Rien n'apparaît sur le site tant que le vrai contenu n'a pas été
  écrit — un dépôt ne documente jamais lui-même son rôle, son équipe ou ses
  arbitrages.
- **Vérification** — le bouton relance `npm run build`, le pipeline réel de
  production (schéma Zod, liens internes), plutôt que de dupliquer ces
  règles dans le serveur du tableau de bord.

## Ce qu'il ne fait pas

Le contenu profond d'un case study — `problem`, `result`, `decisions`,
`architecture`, `gallery` — reste écrit en collaboration, comme pour les
quatre projets existants. Aucune de ces informations ne peut être déduite
d'un nom de dépôt ou de sa description GitHub sans risquer d'inventer des
faits.
