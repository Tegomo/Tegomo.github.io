import { z } from 'astro/zod';

const stackGroup = z.object({
  group: z.string(),
  items: z.array(z.string()).min(1),
});

const decision = z.object({
  title: z.string(),
  body: z.string().min(80),
});

export const projectSchema = z.object({
  lang: z.enum(['fr', 'en']),
  slug: z.string().regex(/^[a-z0-9-]+$/),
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
});
