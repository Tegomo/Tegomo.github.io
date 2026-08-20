import { z } from 'astro/zod';

const stackGroup = z.object({
  group: z.string(),
  items: z.array(z.string()).min(1),
});

const decision = z.object({
  title: z.string(),
  body: z.string().min(80),
  // Les deux branches de la bifurcation. Optionnelles au schéma, mais rendues
  // ensemble : un arbitrage n'a de sens que si l'on nomme aussi ce qui a été
  // écarté. Ces valeurs ne sont pas nouvelles — elles reformulent ce que le
  // corps du texte dit déjà.
  chosen: z.string().optional(),
  rejected: z.string().optional(),
});

/* Schéma d'architecture.
   Le modèle décrit des rangs plutôt qu'un graphe libre : les quatre systèmes
   n'ont pas la même forme — chaîne, bifurcation puis fusion, convergence,
   boucle — et c'est la forme qui porte l'information. Un rang `chain` se lit
   de gauche à droite ; un rang `split` montre des branches parallèles. */
const archNode = z.object({
  name: z.string(),
  role: z.string(),
  // `guard` marque le nœud où se joue l'arbitrage, `term` le point d'arrivée.
  // Rendu par une bordure ET une description : jamais la couleur seule.
  kind: z.enum(['step', 'guard', 'term']).optional(),
});

const archRow = z.object({
  mode: z.enum(['chain', 'split']),
  label: z.string().optional(),
  nodes: z.array(archNode).min(1),
});

/* Captures d'écran. `alt` est requis : une capture sans alternative textuelle
   est invisible pour un lecteur d'écran et fait chuter le score
   d'accessibilité, ce qui est précisément ce qu'un tech lead vérifie. */
const shot = z.object({
  src: z.string().regex(/^\/img\//),
  alt: z.string().min(15),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  // Légende visible, courte. Distincte de `alt`, qui décrit l'image pour qui
  // ne la voit pas : la même chaîne ne peut pas faire les deux métiers.
  caption: z.string().optional(),
  // Surface d'où vient la capture. Explicite plutôt que déduite de la largeur :
  // c'est le regroupement qui donne sa lisibilité à la galerie.
  surface: z.enum(['web', 'mobile']).optional(),
  // Version intégrale, ouverte au clic. La vignette de la galerie est recadrée
  // en 16/11 et ne montre que le haut de la page : sans ce lien, il n'existe
  // aucun moyen de voir la capture entière.
  full: z.string().regex(/^\/img\//).optional(),
});

/* Liens publics vérifiables — site en ligne, fiche App Store, fiche Play
   Store. La spec interdit les liens vers un dépôt de code, tous privés : un
   404 coûte plus cher que l'absence de lien. Un produit publié n'est pas
   concerné, c'est au contraire la preuve la plus forte du dossier. */
const link = z.object({
  label: z.string(),
  url: z.string().url(),
});

export const projectSchema = z.object({
  lang: z.enum(['fr', 'en']),
  // Identifiant du projet, volontairement identique en FR et en EN : c'est lui
  // qui apparie les deux versions et qui forme le dernier segment d'URL.
  // Surtout pas `slug` : le glob() loader d'Astro traite ce nom de champ comme
  // l'identifiant canonique de l'entrée et exige son unicité dans toute la
  // collection. Deux fichiers partageant `slug: balafon` sont alors dédupliqués
  // silencieusement — le build reste vert et la moitié des pages disparaît.
  project: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().positive(),
  // Pilotés par le tableau de bord local (dashboard/), jamais édités à la
  // main : masquer un brouillon sans supprimer son contenu, ou le mettre en
  // avant sur la grille. Valeurs par défaut pour que les huit fichiers
  // existants restent valides sans y toucher.
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
  title: z.string(),
  tagline: z.string().max(160),
  client: z.string(),
  year: z.string(),
  role: z.string(),
  team: z.string(),
  duration: z.string(),
  cover: shot.optional(),
  gallery: z.array(shot).min(1).optional(),
  links: z.array(link).min(1).optional(),
  problem: z.string().min(120),
  result: z.string().min(80),
  // Le bloc qui porte la valeur du portfolio. Deux arbitrages minimum : en
  // dessous, le case study n'a rien à raconter qu'un junior ne pourrait
  // écrire. Au-delà de quatre, plus personne ne lit.
  decisions: z.array(decision).min(2).max(4),
  architecture: z.object({
    rows: z.array(archRow).min(1),
    caption: z.string().min(40),
  }).optional(),
  stack: z.array(stackGroup).min(1),
// `strict` : tout champ inconnu casse le build au lieu d'être silencieusement
// ignoré. C'est ce qui empêche `slug` de revenir par inadvertance, et ce qui
// transforme une faute de frappe dans le frontmatter en erreur visible.
}).strict();
