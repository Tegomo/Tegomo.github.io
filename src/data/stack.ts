import type { UIKey } from '../i18n/ui';

type Level = Extract<UIKey, 'stack.daily' | 'stack.solid' | 'stack.familiar'>;

export interface StackItem { name: string; level: Level }
export interface StackGroup { group: { fr: string; en: string }; items: StackItem[] }

// Niveaux confirmés par Armand le 16/08/2026. Une compétence surdéclarée se
// paie en entretien technique, à un coût très supérieur au gain d'affichage :
// ces mentions sont volontairement conservatrices.
export const stack: StackGroup[] = [
  {
    group: { fr: 'Frontend', en: 'Frontend' },
    items: [
      { name: 'TypeScript', level: 'stack.daily' },
      { name: 'React', level: 'stack.daily' },
      { name: 'Next.js', level: 'stack.daily' },
      { name: 'Astro', level: 'stack.solid' },
      { name: 'Vue', level: 'stack.familiar' },
    ],
  },
  {
    group: { fr: 'Backend', en: 'Backend' },
    items: [
      { name: 'Node.js', level: 'stack.daily' },
      { name: 'NestJS', level: 'stack.daily' },
      { name: 'PostgreSQL', level: 'stack.daily' },
      { name: 'Prisma', level: 'stack.solid' },
      { name: 'Redis', level: 'stack.solid' },
      // Orange Ready Party a été livré entièrement en PHP 8 (PDO, Imagick/GD)
      // en une journée : « notions » sous-évaluait nettement.
      { name: 'PHP / Laravel', level: 'stack.solid' },
    ],
  },
  {
    group: { fr: 'Mobile', en: 'Mobile' },
    items: [
      { name: 'Flutter', level: 'stack.solid' },
      { name: 'Kotlin', level: 'stack.familiar' },
    ],
  },
  {
    group: { fr: 'IA & données', en: 'AI & data' },
    items: [
      { name: 'Python', level: 'stack.solid' },
      { name: 'RAG', level: 'stack.solid' },
      { name: 'n8n', level: 'stack.solid' },
    ],
  },
  {
    group: { fr: 'Infra', en: 'Infra' },
    items: [
      { name: 'Docker', level: 'stack.daily' },
      { name: 'Docker Swarm', level: 'stack.solid' },
      { name: 'Nginx', level: 'stack.solid' },
      { name: 'CI/CD', level: 'stack.solid' },
    ],
  },
];
