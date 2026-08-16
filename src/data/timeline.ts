interface Bilingual { fr: string; en: string }

export interface TimelineEntry {
  // Écart assumé par rapport au plan : `period` et `role` sont bilingues, et
  // non des chaînes uniques. Un intitulé de poste français sur la page
  // anglaise dessert exactement le lecteur que ce site vise. `org` reste une
  // chaîne : un nom propre ne se traduit pas.
  period: Bilingual;
  role: Bilingual;
  org: string;
  summary: Bilingual;
}

// À VALIDER : dates exactes, intitulés de poste et nombre d'années
// d'expérience doivent correspondre au CV et à LinkedIn.
export const timeline: TimelineEntry[] = [
  {
    period: { fr: 'Depuis octobre 2024', en: 'Since October 2024' },
    role: {
      fr: 'Responsable Développement & IT',
      en: 'Head of Development & IT',
    },
    org: 'McCANN Douala',
    summary: {
      fr: "Pilotage de la livraison web et mobile pour les agences de Douala, Abidjan et Dakar. Stratégie IT, coordination des équipes internes et externes, sécurité et protection des données.",
      en: 'Running web and mobile delivery for the Douala, Abidjan and Dakar offices. IT strategy, coordination of internal and external teams, security and data protection.',
    },
  },
  {
    period: { fr: '2022 — 2024', en: '2022 — 2024' },
    role: { fr: 'Développeur Full-Stack', en: 'Full-Stack Developer' },
    org: 'NUSYCE SARL',
    summary: {
      fr: "Analyse des besoins métier et développement d'applications web et mobiles sur mesure. Authentification multifacteur, gestion des rôles et permissions, tests unitaires et d'intégration.",
      en: 'Business analysis and delivery of custom web and mobile applications. Multi-factor authentication, role and permission management, unit and integration testing.',
    },
  },
  {
    period: { fr: '2019 — 2022', en: '2019 — 2022' },
    role: {
      fr: 'Développeur Full-Stack & Chef de projet',
      en: 'Full-Stack Developer & Project Lead',
    },
    org: 'TEAM @ SOLUTIONS',
    summary: {
      fr: "Spécifications fonctionnelles, conception back-end et front-end, intégration de systèmes externes (CRM, ERP), et coordination des parties prenantes jusqu'à la mise en production.",
      en: 'Functional specifications, back-end and front-end design, integration with external systems (CRM, ERP), and stakeholder coordination through to production.',
    },
  },
];
