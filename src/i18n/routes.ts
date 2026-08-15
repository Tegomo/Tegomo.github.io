export const routes = {
  home: { fr: '', en: '' },
  projects: { fr: 'projets', en: 'projects' },
  about: { fr: 'parcours', en: 'about' },
} as const;

export type RouteKey = keyof typeof routes;
