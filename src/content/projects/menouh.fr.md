---
lang: fr
project: menouh
order: 2
published: true
featured: false
title: Menouh
tagline: SaaS de gestion d'événements à trois faces — organisateurs, prestataires, invités — conçu pour l'Afrique francophone.
client: Produit personnel
year: "2026 — en cours"
role: "Conception produit et développement"
team: "Solo"
duration: "En cours depuis août 2026"
problem: >-
  Organiser un mariage ou une soirée d'entreprise à Douala se fait aujourd'hui
  au carnet et à WhatsApp : le budget vit dans un tableur, les prestataires se
  trouvent par bouche-à-oreille, les invités se relancent un par un. Aucun des
  outils occidentaux ne tient sur ce marché — ils supposent une carte bancaire,
  une connexion stable et un annuaire de prestataires qui n'existe pas
  localement. Le problème n'est pas de traduire un produit existant, c'est de
  concevoir celui qui manque.
result: >-
  L'incrément 1 est livré : moteur budgétaire côté serveur, entonnoir de
  sélection des prestataires avec simulation en temps réel, comparateur, devis
  rattachés au budget et journal d'activité. Le monorepo tourne sur PostgreSQL
  et couvre treize modules métier. Les incréments suivants — tâches, planning,
  messagerie — sont en cours.
decisions:
  - title: Monorepo plutôt que deux dépôts séparés
    chosen: "Monorepo, cohérence vérifiée à la compilation"
    rejected: "Deux dépôts et un paquet de types versionné"
    body: >-
      L'API NestJS et le front Next.js vivent dans un seul dépôt, sous
      `apps/api` et `apps/web`. Deux dépôts auraient imposé de versionner et
      publier un paquet de types partagés pour garder les DTO synchronisés, à
      un moment où le modèle de données change encore toutes les semaines. Le
      monorepo fait de la cohérence front/back une erreur de compilation plutôt
      qu'un bug découvert en recette. Le découpage viendra quand une contrainte
      réelle le réclamera — équipe, conformité ou cadence de release.
  - title: Un seul schéma pour les trois rôles
    chosen: "Base unique, gardes par rôle"
    rejected: "Trois produits juxtaposés"
    body: >-
      Organisateur, prestataire et invité sont trois expériences très
      différentes, mais reposent sur une base de données unique avec des gardes
      par rôle, et non sur trois produits juxtaposés. La raison est métier : le
      même utilisateur est prestataire un jour et organisateur le lendemain, et
      un devis relie les deux faces. Trois bases auraient transformé chaque
      interaction entre rôles en synchronisation inter-services, pour un
      bénéfice d'isolation dont un produit à ce stade n'a aucun besoin.
  - title: Moteur budgétaire côté serveur
    chosen: "Calcul par l'API, avec historique"
    rejected: "Somme calculée dans le navigateur"
    body: >-
      Le calcul du budget — total, engagé, payé, disponible — est fait par
      l'API, pas par le navigateur, et chaque mouvement laisse une trace dans
      l'historique. Faire la somme côté client aurait été plus rapide à écrire
      et plus fluide à l'usage, mais le budget est le chiffre sur lequel un
      organisateur prend ses décisions : deux onglets ouverts et deux totaux
      divergents suffisent à faire perdre confiance dans tout le produit.
architecture:
  rows:
    - mode: chain
      nodes:
        - name: "favori"
          role: "Prestataire repéré"
        - name: "comparateur"
          role: "Côte à côte, devis intégrés"
        - name: "confirmé"
          role: "Engagement au budget"
          kind: term
    - mode: chain
      nodes:
        - name: "moteur budgétaire"
          role: "Total, engagé, payé, disponible — calculé côté serveur"
          kind: guard
        - name: "simulation"
          role: "L'impact s'affiche avant de valider"
  caption: >-
    La boucle est le produit. Faire la somme côté client aurait été plus
    fluide, mais deux onglets ouverts et deux totaux divergents suffisent à
    faire perdre confiance dans tout le reste.
stack:
  - group: Backend
    items: ["NestJS 11", "Prisma 6", "PostgreSQL 16", "JWT", "bcrypt"]
  - group: Web
    items: ["Next.js 15", "React 19", "TypeScript", "PWA"]
  - group: Qualité
    items: ["Jest"]
  - group: Infra
    items: ["Docker", "Docker Compose"]
---

Menouh est un monorepo à deux applications qui partagent un même modèle de
données.

L'**API** NestJS est un monolithe modulaire : treize modules métier —
`events`, `budget`, `expenses`, `quotes`, `vendors`, `event-vendors`,
`guests`, `invitations`, `tasks`, `planning`, `documents`, `activity`, `auth`
— calqués sur les domaines réels du produit plutôt que sur des couches
techniques. L'authentification est en JWT avec des gardes par rôle, et Prisma
porte le schéma et les migrations sur PostgreSQL 16.

Le **front web** Next.js 15 en App Router sert deux publics dans une seule
application. Les pages publiques — fiche prestataire, page RSVP partagée par
lien — sont rendues côté serveur, parce qu'elles doivent être indexables et
s'ouvrir vite sur un mobile à faible débit. Les tableaux de bord, eux, restent
applicatifs. L'interface repose sur un design system CSS maison et des polices
auto-hébergées, sans framework utilitaire : sur ce marché, chaque kilo-octet
transféré a un coût réel pour l'utilisateur.

Le **cœur du produit** est l'entonnoir de sélection des prestataires. Un
organisateur passe un prestataire de « favori » à « confirmé » et voit
l'impact sur son budget se recalculer avant de valider, avec un comparateur
côté à côte et des devis qui alimentent directement les postes budgétaires.
C'est là que se joue la différence avec un tableur.

Le **studio d'invitation** génère la carte de l'événement avec une assistance
IA branchée sur OpenRouter, conçue pour se replier proprement sur un mode
manuel quand aucune clé n'est configurée — la fonctionnalité ne peut pas
dépendre d'un service tiers pour rester utilisable.
