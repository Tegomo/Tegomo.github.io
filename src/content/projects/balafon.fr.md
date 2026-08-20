---
lang: fr
project: balafon
order: 1
published: true
featured: false
title: Balafon Media Hub
tagline: Plateforme de streaming radio et TV avec transcodage, CDN et application mobile publiée.
client: Media Balafon Group
year: "2026"
role: "Conception et développement de bout en bout"
team: "Seul développeur"
duration: "Trois mois, livré en juin 2026"
problem: >-
  Media Balafon Group diffusait sa radio et sa télévision par des canaux
  dispersés, sans point d'accès unique ni moyen de monétiser son audience.
  Les contenus produits quotidiennement — émissions, podcasts, séries —
  n'étaient ni archivés ni consultables après diffusion. Il fallait un
  produit unique rassemblant le direct et le catalogue, accessible sur le web
  comme sur mobile, dans un contexte où la bande passante est coûteuse et la
  connexion souvent instable.
result: >-
  La plateforme est en production sur api.balafon.media et stream.balafon.cm.
  L'application mobile est publiée sur iOS et Android en version 1.3.3. Le
  direct, le catalogue à la demande et les abonnements fonctionnent sur une
  même base de code back-end.
cover:
  src: /img/balafon/balafon-web-radio.webp
  alt: "Lecteur web de Balafon+ diffusant Radio Balafon Cameroun en direct"
  width: 1200
  height: 611
gallery:
  - src: /img/balafon/balafon-web-bibliotheque.webp
    full: /img/balafon/balafon-web-bibliotheque-full.webp
    alt: "Bibliotheque du site : reprise de lecture, programmes, podcasts et replays"
    width: 760
    height: 523
    caption: "Bibliothèque — reprise de lecture, podcasts, replays"
    surface: web
  - src: /img/balafon/balafon-web-grille.webp
    full: /img/balafon/balafon-web-grille-full.webp
    alt: "Grille des programmes radio et TV, filtrable par jour et par tranche horaire"
    width: 760
    height: 523
    caption: "Grille des programmes, filtrable par jour"
    surface: web
  - src: /img/balafon/balafon-web-animateurs.webp
    full: /img/balafon/balafon-web-animateurs-full.webp
    alt: "Page des animateurs du groupe, une fiche par talent"
    width: 760
    height: 523
    caption: "Les animateurs du groupe"
    surface: web
  - src: /img/balafon/balafon-app-radio.webp
    full: /img/balafon/balafon-app-radio-full.webp
    alt: "Application mobile : ecoute de la radio en direct"
    width: 420
    height: 911
    caption: "Direct radio"
    surface: mobile
  - src: /img/balafon/balafon-app-bibliotheque.webp
    full: /img/balafon/balafon-app-bibliotheque-full.webp
    alt: "Application mobile : replays, podcasts et favoris"
    width: 420
    height: 911
    caption: "Replays et favoris"
    surface: mobile
  - src: /img/balafon/balafon-app-actus.webp
    full: /img/balafon/balafon-app-actus-full.webp
    alt: "Application mobile : fil d'actualites avec filtres par rubrique"
    width: 420
    height: 911
    caption: "Fil d'actualités"
    surface: mobile
links:
  - label: "Le site en ligne"
    url: https://balafon.media
  - label: "App Store"
    url: https://apps.apple.com/cm/app/balafon/id6762742157
  - label: "Google Play"
    url: https://play.google.com/store/apps/details?id=com.balafon.media
decisions:
  - title: HLS plutôt que diffusion progressive
    chosen: "HLS, débit adaptatif multi-qualités"
    rejected: "Diffusion progressive, qualité fixe"
    body: >-
      Le direct et le catalogue sont servis en HLS, avec un
      service nginx dédié et un encodeur qui produit plusieurs qualités. La
      diffusion progressive aurait été plus simple à mettre en place, mais elle
      impose une qualité fixe : sur une connexion mobile africaine, cela signifie
      soit une image dégradée pour tout le monde, soit des interruptions
      permanentes. Le débit adaptatif était la seule option acceptable.
  - title: Pipeline de transcodage autohébergé
    chosen: "Services ffmpeg maison"
    rejected: "Service managé, facturé à la minute encodée"
    body: >-
      L'encodage est assuré par des services ffmpeg maison
      (ffmpeg-puller, video-encoder) plutôt que par un service managé de type
      MediaConvert. Le facteur décisif est le coût : la tarification à la minute
      encodée d'un service managé est calculée pour des revenus publicitaires
      occidentaux et ne tient pas face au modèle économique d'un groupe média
      camerounais. En contrepartie, l'exploitation du pipeline est à notre charge.
  - title: Docker Swarm plutôt que Kubernetes
    chosen: "Docker Swarm"
    rejected: "Kubernetes et son élasticité"
    body: >-
      L'orchestration repose sur Docker Swarm. Kubernetes
      apportait une élasticité dont la plateforme n'avait pas besoin, au prix
      d'une complexité d'exploitation qu'aucune équipe sur place ne pouvait
      absorber. Swarm couvre le déploiement continu, les volumes persistants et
      le redémarrage automatique, ce qui correspond exactement au besoin réel.
architecture:
  rows:
    - mode: chain
      nodes:
        - name: "flux entrant"
          role: "Direct radio et TV"
        - name: "ffmpeg-puller"
          role: "Capte et normalise les flux"
        - name: "video-encoder"
          role: "Rendus multi-qualités"
          kind: guard
    - mode: chain
      nodes:
        - name: "nginx-hls"
          role: "Sert les segments"
        - name: "BunnyCDN"
          role: "Distribution"
        - name: "web · flutter"
          role: "iOS, Android, navigateur"
          kind: term
  caption: >-
    Une chaîne, un service par responsabilité. Le canal est hostile d'un bout
    à l'autre : c'est l'encodeur multi-qualités qui absorbe l'instabilité,
    pas le lecteur.
stack:
  - group: Backend
    items: ["Node.js", "Express", "Prisma", "PostgreSQL", "Redis"]
  - group: Web
    items: ["React", "TypeScript", "Vite"]
  - group: Mobile
    items: ["Flutter", "Riverpod", "go_router", "dio"]
  - group: Média
    items: ["HLS", "ffmpeg", "nginx-rtmp", "BunnyCDN", "Cloudinary"]
  - group: Infra
    items: ["Docker", "Docker Swarm", "Nginx"]
---

La plateforme est découpée en quatre applications qui partagent une seule API.

Le **back-end** Node.js expose l'API métier — catalogue, utilisateurs,
abonnements, statistiques — sur PostgreSQL via Prisma, avec Redis pour les
sessions et le cache des listes les plus consultées.

Le **front web** React sert le direct et le catalogue. Le **dashboard admin**
est une application séparée : les besoins de la rédaction — publier une
émission, programmer une grille, gérer les talents — n'ont rien à voir avec
ceux du visiteur, et les mélanger aurait alourdi l'application publique pour
tout le monde.

L'**application mobile** Flutter couvre iOS et Android depuis une base de code
unique, avec Riverpod pour l'état et go_router pour la navigation.

La **chaîne média** est la partie la plus spécifique. `ffmpeg-puller` capte les
flux entrants du direct, `video-encoder` produit les rendus multi-qualités,
`nginx-hls` sert les segments, et BunnyCDN les distribue. Un
`subscription-worker` séparé traite les échéances d'abonnement de manière
asynchrone, pour qu'un incident de facturation n'affecte jamais la lecture.
