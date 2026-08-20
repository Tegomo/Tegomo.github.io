# Tableau de bord (local uniquement)

Outil interne pour éditer les projets du portfolio sans toucher le YAML à la
main. Ne tourne que sur cette machine, ne fait jamais partie du build Astro,
n'est jamais déployé sur `tegomo.github.io`.

## Lancer

```bash
npm run dashboard
```

Puis ouvrir http://127.0.0.1:4400 — le serveur est lié à `127.0.0.1`
uniquement, aucune authentification n'est nécessaire.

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
