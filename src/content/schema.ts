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
  title: z.string(),
  tagline: z.string().max(160),
  client: z.string(),
  year: z.string(),
  role: z.string(),
  team: z.string(),
  duration: z.string(),
  cover: z.string().optional(),
  problem: z.string().min(120),
  result: z.string().min(80),
  // Le bloc qui porte la valeur du portfolio. Deux arbitrages minimum : en
  // dessous, le case study n'a rien à raconter qu'un junior ne pourrait
  // écrire. Au-delà de quatre, plus personne ne lit.
  decisions: z.array(decision).min(2).max(4),
  stack: z.array(stackGroup).min(1),
// `strict` : tout champ inconnu casse le build au lieu d'être silencieusement
// ignoré. C'est ce qui empêche `slug` de revenir par inadvertance, et ce qui
// transforme une faute de frappe dans le frontmatter en erreur visible.
}).strict();
