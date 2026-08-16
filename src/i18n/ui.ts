const en = {
  'nav.projects': 'Projects',
  'nav.about': 'Background',
  'nav.contact': 'Contact',
  'hero.role': 'Full-Stack Developer',
  'hero.promise':
    'I build web products end to end — and put AI in them when it actually solves a problem.',
  'hero.status': 'Canadian permanent residence in progress — no employer sponsorship required.',
  'proof.label': 'Shipped for',
  'projects.title': 'Selected work',
  'project.context': 'Context',
  'project.problem': 'The problem',
  'project.built': 'What I built',
  'project.decisions': 'Decisions worth explaining',
  'project.result': 'Result',
  'project.stack': 'Stack',
  'project.client': 'Client',
  'project.year': 'Year',
  'project.role': 'Role',
  'project.team': 'Team',
  'project.duration': 'Duration',
  'project.noCodeLink': 'This work lives in a private client repository.',
  'decision.chosen': 'Chosen',
  'decision.rejected': 'Ruled out',
  'stack.title': 'Stack',
  'stack.daily': 'daily',
  'stack.solid': 'solid',
  'stack.familiar': 'familiar',
  'timeline.title': 'Background',
  'contact.title': 'Get in touch',
  'contact.cv': 'Download résumé (PDF)',
  'lang.switch': 'Français',
  'skip.content': 'Skip to content',
} as const;

export type UIKey = keyof typeof en;

/**
 * Typée explicitement avec les clés de `en` : une clé manquante ou en trop
 * dans `fr` est une erreur de compilation, pas un trou détecté à l'exécution.
 */
const fr: Record<UIKey, string> = {
  'nav.projects': 'Projets',
  'nav.about': 'Parcours',
  'nav.contact': 'Contact',
  'hero.role': 'Full-Stack Developer',
  'hero.promise':
    "Je construis des produits web de bout en bout — et j'y mets de l'IA quand elle résout vraiment un problème.",
  'hero.status': "Résidence permanente canadienne en cours — aucune démarche employeur requise.",
  'proof.label': 'Livré pour',
  'projects.title': 'Projets choisis',
  'project.context': 'Contexte',
  'project.problem': 'Le problème',
  'project.built': "Ce que j'ai construit",
  'project.decisions': 'Les décisions intéressantes',
  'project.result': 'Résultat',
  'project.stack': 'Stack',
  'project.client': 'Client',
  'project.year': 'Année',
  'project.role': 'Rôle',
  'project.team': 'Équipe',
  'project.duration': 'Durée',
  'project.noCodeLink': 'Ce travail réside dans un dépôt client privé.',
  'decision.chosen': 'Retenu',
  'decision.rejected': 'Écarté',
  'stack.title': 'Stack',
  'stack.daily': 'quotidien',
  'stack.solid': 'solide',
  'stack.familiar': 'notions',
  'timeline.title': 'Parcours',
  'contact.title': 'Me contacter',
  'contact.cv': 'Télécharger le CV (PDF)',
  'lang.switch': 'English',
  'skip.content': 'Aller au contenu',
};

export const ui = { en, fr } as const;
