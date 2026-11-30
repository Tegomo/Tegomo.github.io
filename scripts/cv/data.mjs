// Données du CV. Sources : validées avec Armand au fil de la session --
// email/LinkedIn confirmés, sept ans confirmés par le CV (premier poste
// septembre 2019), formation IAI Cameroun confirmée, anglais intermédiaire,
// TCF Canada obtenu, profil Entrée express actif depuis le 14 janvier 2026.
//
// Conventions canadiennes appliquées, et c'est le cœur du sujet : aucune
// photo, aucune date de naissance, aucune situation familiale, aucune
// nationalité. Plusieurs services RH canadiens écartent par politique
// anti-discrimination les candidatures qui en portent -- le CV à la
// française est un handicap réel ici, pas une préférence de style.

export const profile = {
  name: 'Armand Tegomo Voukeng',
  title: { fr: 'Développeur Full-Stack', en: 'Full-Stack Developer' },
  email: 'tegomovarmand@gmail.com',
  phone: '+237 694 347 232',
  location: { fr: 'Douala, Cameroun', en: 'Douala, Cameroon' },
  linkedin: 'linkedin.com/in/armand-tegomo-voukeng',
  github: 'github.com/Tegomo',
  portfolio: 'tegomo.github.io',
};

export const summary = {
  fr: `Développeur full-stack, sept ans d'expérience à livrer du logiciel en production pour des clients reconnaissables — Orange, McCANN, Maviance, Media Balafon. Plateformes web et mobiles de bout en bout : conception de l'architecture, développement back-end et front-end, mise en production et exploitation. Habitué à construire sous contrainte forte — bande passante coûteuse, connexions instables, hébergement imposé — où chaque choix technique se paie comptant.`,
  en: `Full-stack developer with seven years shipping production software for recognizable clients — Orange, McCANN, Maviance, Media Balafon. End-to-end web and mobile platforms: architecture design, back-end and front-end development, deployment and operations. Used to building under hard constraints — costly bandwidth, unstable connections, imposed hosting — where every technical choice has an immediate price.`,
};

export const immigration = {
  fr: "Profil Entrée express actif depuis le 14 janvier 2026 (volet francophone). Admissible au Programme pilote d'immigration dans les communautés francophones (PPICF) : avec un employeur désigné, sa part se limite à l'offre d'emploi et à la demande de recommandation.",
  en: 'Express Entry profile active since 14 January 2026 (French-language stream). Eligible for the Francophone Community Immigration Pilot (FCIP): with a designated employer, their part is limited to the job offer and the recommendation request.',
};

export const experience = [
  {
    role: { fr: 'Responsable Développement & IT', en: 'Head of Development & IT' },
    org: 'McCANN Douala',
    period: { fr: 'Depuis octobre 2024', en: 'Since October 2024' },
    bullets: {
      fr: [
        'Prise en charge des projets de développement de bout en bout, de l’analyse à la mise en production, pour les agences de Douala, Abidjan et Dakar.',
        'Conception et livraison de la plateforme de streaming Balafon Media Hub : back-end Node.js, front React, application Flutter publiée sur iOS et Android, chaîne de transcodage ffmpeg et diffusion HLS via CDN.',
        'Livraison du dispositif d’activation Orange Ready Party — inscription, billet à QR unique généré côté serveur, contrôle des entrées au scan — sur hébergement mutualisé imposé, sans aucune dépendance externe.',
        'Définition de la stratégie IT, sécurité et protection des données conformément au RGPD et aux pratiques ISO 27001.',
      ],
      en: [
        'Own development projects end to end, from analysis through to production, for the Douala, Abidjan and Dakar offices.',
        'Designed and delivered the Balafon Media Hub streaming platform: Node.js back-end, React front-end, Flutter app published on iOS and Android, ffmpeg transcoding pipeline and HLS delivery over CDN.',
        'Delivered the Orange Ready Party activation system — registration, server-generated unique-QR tickets, scan-based door check-in — on imposed shared hosting with zero external dependencies.',
        'Set IT strategy, security and data protection in line with GDPR and ISO 27001 practices.',
      ],
    },
  },
  {
    role: { fr: 'Développeur Full-Stack', en: 'Full-Stack Developer' },
    org: 'NUSYCE SARL',
    period: { fr: 'Septembre 2022 — Septembre 2024', en: 'September 2022 — September 2024' },
    bullets: {
      fr: [
        'Analyse des besoins métier et développement d’applications web et mobiles sur mesure, intégrant des API REST.',
        'Mise en œuvre des standards de sécurité : authentification multifacteur, chiffrement des données, gestion des rôles et permissions.',
        'Tests unitaires, d’intégration et de non-régression pour garantir la stabilité des versions livrées.',
        'Optimisation des performances applicatives, avec une réduction des temps de chargement de 30 %.',
      ],
      en: [
        'Analyzed business requirements and built custom web and mobile applications integrating REST APIs.',
        'Implemented security standards: multi-factor authentication, data encryption, role and permission management.',
        'Wrote unit, integration and regression tests to guarantee release stability.',
        'Optimized application performance, cutting load times by 30%.',
      ],
    },
  },
  {
    role: { fr: 'Développeur Full-Stack & Chef de projet', en: 'Full-Stack Developer & Project Lead' },
    org: 'TEAM @ SOLUTIONS',
    period: { fr: 'Septembre 2019 — Août 2022', en: 'September 2019 — August 2022' },
    bullets: {
      fr: [
        'Direction d’une équipe de quatre personnes : deux développeurs back-end, un développeur front-end et un intégrateur d’API.',
        'Rédaction des spécifications fonctionnelles et conception de l’architecture back-end et front-end.',
        'Intégration de systèmes externes (CRM, ERP) et coordination des parties prenantes jusqu’à la mise en production.',
        'Pilotage en mode Agile, suivi des indicateurs de performance et respect des délais.',
      ],
      en: [
        'Led a team of four: two back-end developers, one front-end developer and an API integrator.',
        'Wrote functional specifications and designed back-end and front-end architecture.',
        'Integrated external systems (CRM, ERP) and coordinated stakeholders through to production.',
        'Ran projects in Agile mode, tracking performance indicators and meeting deadlines.',
      ],
    },
  },
];

export const projects = [
  {
    name: 'Balafon Media Hub',
    meta: { fr: 'Media Balafon Group · 2026', en: 'Media Balafon Group · 2026' },
    desc: {
      fr: 'Plateforme de streaming radio et TV. HLS à débit adaptatif plutôt que diffusion progressive, pour tenir sur des connexions mobiles instables ; transcodage ffmpeg autohébergé plutôt qu’un service managé, dont la tarification à la minute ne tenait pas face au modèle économique du client. Application publiée sur l’App Store et Google Play.',
      en: 'Radio and TV streaming platform. Adaptive-bitrate HLS over progressive streaming, to hold up on unstable mobile connections; self-hosted ffmpeg transcoding over a managed service whose per-minute pricing did not fit the client’s economics. App published on the App Store and Google Play.',
    },
  },
  {
    name: 'Juresia',
    meta: { fr: 'Produit personnel · 2025 — 2026', en: 'Personal product · 2025 — 2026' },
    desc: {
      fr: 'Assistant conversationnel sur le droit camerounais (RAG, Python/FastAPI). Découpage suivant la structure juridique du texte — article, alinéa — plutôt qu’une taille fixe qui coupe un article en son milieu ; recherche hybride vectorielle et BM25 avec fusion de rangs ; analyseur de citations dédié pour rendre chaque réponse vérifiable.',
      en: 'Conversational assistant over Cameroonian law (RAG, Python/FastAPI). Chunking along the text’s legal structure — article, clause — rather than a fixed size that cuts an article in half; hybrid vector and BM25 retrieval with rank fusion; a dedicated citation parser making every answer verifiable.',
    },
  },
  {
    name: 'Menouh',
    meta: { fr: 'Produit personnel · 2026, en cours', en: 'Personal product · 2026, ongoing' },
    desc: {
      fr: 'SaaS de gestion d’événements à trois rôles (NestJS + Next.js, treize modules métier). Moteur budgétaire calculé côté serveur avec historique, plutôt qu’une somme dans le navigateur : c’est le chiffre sur lequel un organisateur décide.',
      en: 'Three-sided event management SaaS (NestJS + Next.js, thirteen domain modules). Budget engine computed server-side with history rather than summed in the browser: it is the number an organizer makes decisions on.',
    },
  },
];

export const skills = {
  fr: [
    ['Langages', 'TypeScript, JavaScript, Python, PHP'],
    ['Frontend', 'React, Next.js, Astro, HTML/CSS'],
    ['Backend', 'Node.js, NestJS, Express, Laravel, API REST'],
    ['Bases de données', 'PostgreSQL, MySQL, Redis, Prisma'],
    ['Mobile', 'Flutter'],
    ['IA & données', 'RAG, recherche vectorielle (Qdrant), BM25, n8n'],
    ['Infra & DevOps', 'Docker, Docker Swarm, Nginx, CI/CD (GitHub Actions), Linux'],
  ],
  en: [
    ['Languages', 'TypeScript, JavaScript, Python, PHP'],
    ['Frontend', 'React, Next.js, Astro, HTML/CSS'],
    ['Backend', 'Node.js, NestJS, Express, Laravel, REST APIs'],
    ['Databases', 'PostgreSQL, MySQL, Redis, Prisma'],
    ['Mobile', 'Flutter'],
    ['AI & data', 'RAG, vector search (Qdrant), BM25, n8n'],
    ['Infra & DevOps', 'Docker, Docker Swarm, Nginx, CI/CD (GitHub Actions), Linux'],
  ],
};

export const education = [
  {
    degree: {
      fr: 'Diplôme d’ingénieur des travaux informatiques, option génie logiciel',
      en: 'Ingénieur des Travaux Informatiques (bachelor-level engineering degree), software engineering',
    },
    org: { fr: 'IAI Cameroun, Yaoundé', en: 'IAI Cameroon, Yaoundé' },
    year: '2017',
  },
  {
    degree: { fr: 'Diplôme de technicien supérieur en informatique', en: 'Higher Technician Diploma in computer science' },
    org: { fr: 'IAI Cameroun, Yaoundé', en: 'IAI Cameroon, Yaoundé' },
    year: '2016',
  },
];

export const languages = {
  fr: ['Français — langue maternelle, TCF Canada obtenu', 'Anglais — niveau intermédiaire'],
  en: ['French — native, TCF Canada certified', 'English — intermediate'],
};

export const labels = {
  fr: {
    summary: 'Profil', immigration: 'Statut au Canada', experience: 'Expérience professionnelle',
    projects: 'Réalisations marquantes', skills: 'Compétences techniques',
    education: 'Formation', languages: 'Langues',
  },
  en: {
    summary: 'Profile', immigration: 'Status in Canada', experience: 'Professional experience',
    projects: 'Selected work', skills: 'Technical skills',
    education: 'Education', languages: 'Languages',
  },
};
