---
lang: fr
project: juresia
order: 3
published: true
featured: false
title: Juresia
tagline: Assistant conversationnel sur le droit camerounais — RAG sur corpus juridique réel, avec citation systématique des sources.
client: Produit personnel
year: "2025 — 2026"
role: "Conception et développement"
team: "Solo"
duration: "Novembre 2025 – janvier 2026"
problem: >-
  Au Cameroun, retrouver la règle applicable à une situation donnée suppose de
  savoir dans quel décret la chercher. Les textes existent, publiés en PDF et
  dispersés, sans moteur de recherche exploitable ni index consolidé. Un
  assistant généraliste répond à ces questions avec assurance et se trompe
  régulièrement, ce qui est pire que de ne pas répondre : sur un sujet
  juridique, une réponse plausible mais fausse engage celui qui la suit.
result: >-
  Le système ingère des décrets en PDF, les découpe selon leur structure
  juridique, les indexe dans une base vectorielle et répond en citant les
  passages sur lesquels il s'appuie. La recherche combine similarité
  vectorielle et BM25 avec fusion de rangs, et l'extraction des citations est
  une étape de génération à part entière.
decisions:
  - title: Découpage suivant la structure du texte, pas une taille fixe
    chosen: "Frontières juridiques : article, alinéa"
    rejected: "Découpage à taille fixe"
    body: >-
      Le découpage s'appuie sur les marqueurs propres au texte de loi — article,
      alinéa, chapitre, section — avant d'appliquer une limite de taille. Un
      découpage à taille fixe, l'option par défaut de tous les tutoriels RAG,
      coupe régulièrement un article en plein milieu : la moitié récupérée
      change alors le sens de la règle, et l'assistant cite un fragment
      juridiquement faux tout en paraissant sourcé. La structure du document
      était la seule frontière de découpage défendable ici.
  - title: Recherche hybride vectorielle et lexicale
    chosen: "Vectoriel et BM25, fusion de rangs"
    rejected: "Un seul mode de récupération"
    body: >-
      La récupération combine la similarité vectorielle et BM25, les deux
      classements étant réconciliés par fusion de rangs puis reclassés. Le
      vectoriel seul rate les requêtes qui portent sur une référence exacte —
      un numéro de décret, un intitulé précis — là où le lexical excelle ; le
      lexical seul rate les reformulations. En droit, l'utilisateur fait les
      deux dans la même conversation, ce qui rendait le choix de l'un ou de
      l'autre intenable.
  - title: La citation comme étape de génération, pas comme habillage
    chosen: "Analyseur de citations dédié"
    rejected: "Références en texte libre du modèle"
    body: >-
      Les réponses passent par un analyseur de citations dédié qui extrait et
      structure les sources invoquées, plutôt que de laisser le modèle produire
      des références en texte libre. Un LLM à qui l'on demande simplement de
      « citer ses sources » invente des numéros d'article avec le même aplomb
      qu'il invente une règle. Traiter la citation comme une donnée à extraire
      et à vérifier était la seule façon de rendre la réponse contrôlable par
      le lecteur.
  - title: Streamlit pour l'interface, budget d'effort sur la récupération
    chosen: "Streamlit devant une API FastAPI"
    rejected: "Front sur mesure, plusieurs semaines"
    body: >-
      L'interface est en Streamlit, adossée à une API FastAPI qui porte toute
      la logique. Un front sur mesure aurait coûté plusieurs semaines pour un
      produit dont la valeur ne tient pas à son interface mais à la qualité de
      ce qu'il récupère et à l'honnêteté de ce qu'il cite. La logique restant
      derrière une API, remplacer la couche de présentation plus tard n'engage
      rien du reste du système.
architecture:
  rows:
    - mode: chain
      nodes:
        - name: "décrets pdf"
          role: "Corpus officiel"
        - name: "extracteur"
          role: "Texte et métadonnées"
        - name: "découpeur"
          role: "Article, alinéa — jamais une taille fixe"
          kind: guard
    - mode: split
      label: "Interrogés en parallèle"
      nodes:
        - name: "qdrant"
          role: "Similarité vectorielle — capte les reformulations"
        - name: "bm25"
          role: "Lexical — capte la référence exacte"
    - mode: chain
      nodes:
        - name: "fusion de rangs"
          role: "Réconcilie les deux classements"
        - name: "llm"
          role: "Réponse depuis le contexte"
        - name: "analyseur de citations"
          role: "Sources extraites et rattachées"
          kind: term
  caption: >-
    La bifurcation est l'arbitrage : le vectoriel seul rate un numéro de
    décret, le lexical seul rate une reformulation. En droit, l'utilisateur
    fait les deux dans la même conversation.
stack:
  - group: Backend
    items: ["Python", "FastAPI", "SQLAlchemy", "Pydantic", "Celery"]
  - group: IA & données
    items: ["RAG", "Qdrant", "BM25", "Sentence Transformers", "OpenAI GPT-4"]
  - group: Données
    items: ["PostgreSQL", "Redis"]
  - group: Interface
    items: ["Streamlit"]
  - group: Infra
    items: ["Docker", "Docker Compose", "Nginx", "Gunicorn"]
---

Juresia est un ensemble de services conteneurisés articulés autour d'une seule
chaîne : ingérer, indexer, récupérer, répondre en citant.

L'**ingestion** part de PDF de décrets collectés automatiquement depuis les sources officielles.
Un détecteur identifie le type de document, un extracteur en tire le texte, et
le découpeur applique les frontières juridiques du texte avant de respecter la
limite de taille des segments. Les traitements longs passent par des workers
Celery, pour qu'un dépôt de document n'occupe jamais le fil de la requête.

La **récupération** interroge en parallèle l'index vectoriel Qdrant et un
index BM25, puis fusionne les deux classements et les reclasse avant de
constituer le contexte. Des filtres par type de document, domaine et
juridiction permettent de restreindre la recherche quand l'utilisateur sait
déjà où chercher.

La **génération** construit le prompt à partir du contexte récupéré, appelle le
modèle, puis fait passer la réponse par un analyseur qui isole les citations et
les rattache aux segments d'origine. La réponse rendue à l'utilisateur porte
donc ses sources et un score de confiance, et non seulement un texte.

L'**API** FastAPI expose trois surfaces — documents, recherche, génération —
derrière une authentification JWT et une limitation de débit. PostgreSQL porte
les métadonnées et l'historique, Redis le cache et la file de tâches, Nginx la
terminaison TLS devant Gunicorn.
