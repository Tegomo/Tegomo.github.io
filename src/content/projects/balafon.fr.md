---
lang: fr
project: balafon
order: 1
title: Balafon Media Hub
tagline: Plateforme de streaming radio et TV avec transcodage, CDN et application mobile publiée.
client: Media Balafon Group
year: "2026"
role: "<!-- À VALIDER : rôle exact -->"
team: "<!-- À VALIDER : taille d'équipe -->"
duration: "<!-- À VALIDER : durée -->"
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
  direct, le catalogue à la demande, les abonnements et le téléchargement
  hors-ligne fonctionnent sur une même base de code back-end.
decisions:
  - title: HLS plutôt que diffusion progressive
    body: >-
      <!-- À VALIDER --> Le direct et le catalogue sont servis en HLS, avec un
      service nginx dédié et un encodeur qui produit plusieurs qualités. La
      diffusion progressive aurait été plus simple à mettre en place, mais elle
      impose une qualité fixe : sur une connexion mobile africaine, cela signifie
      soit une image dégradée pour tout le monde, soit des interruptions
      permanentes. Le débit adaptatif était la seule option acceptable.
  - title: Pipeline de transcodage autohébergé
    body: >-
      <!-- À VALIDER --> L'encodage est assuré par des services ffmpeg maison
      (ffmpeg-puller, video-encoder) plutôt que par un service managé de type
      MediaConvert. Le facteur décisif est le coût : la tarification à la minute
      encodée d'un service managé est calculée pour des revenus publicitaires
      occidentaux et ne tient pas face au modèle économique d'un groupe média
      camerounais. En contrepartie, l'exploitation du pipeline est à notre charge.
  - title: Téléchargement hors-ligne comme fonctionnalité de premier plan
    body: >-
      <!-- À VALIDER --> L'application mobile stocke les contenus téléchargés
      localement via Hive, avec gestion du chiffrement et de l'expiration liée à
      l'abonnement. Ce n'est pas un confort : sur le marché visé, les forfaits de
      données sont chers et les utilisateurs téléchargent en Wi-Fi pour consommer
      hors connexion. Traiter ce cas comme secondaire aurait produit un service
      inutilisable pour une grande partie de l'audience.
  - title: Docker Swarm plutôt que Kubernetes
    body: >-
      <!-- À VALIDER --> L'orchestration repose sur Docker Swarm. Kubernetes
      apportait une élasticité dont la plateforme n'avait pas besoin, au prix
      d'une complexité d'exploitation qu'aucune équipe sur place ne pouvait
      absorber. Swarm couvre le déploiement continu, les volumes persistants et
      le redémarrage automatique, ce qui correspond exactement au besoin réel.
stack:
  - group: Backend
    items: ["Node.js", "Express", "Prisma", "PostgreSQL", "Redis"]
  - group: Web
    items: ["React", "TypeScript", "Vite"]
  - group: Mobile
    items: ["Flutter", "Riverpod", "go_router", "dio", "Hive"]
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
