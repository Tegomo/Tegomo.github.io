---
lang: en
project: balafon
order: 1
title: Balafon Media Hub
tagline: Radio and TV streaming platform with transcoding, CDN, and a published mobile app.
client: Media Balafon Group
year: "2026"
role: "<!-- À VALIDER : rôle exact -->"
team: "<!-- À VALIDER : taille d'équipe -->"
duration: "<!-- À VALIDER : durée -->"
problem: >-
  Media Balafon Group broadcast its radio and television through scattered
  channels, with no single point of access and no way to monetize its
  audience. Content produced daily — shows, podcasts, series — was neither
  archived nor available for later viewing. What was needed was a single
  product bringing live broadcast and catalog together, accessible on both
  web and mobile, in a context where bandwidth is costly and the connection
  often unstable.
result: >-
  The platform is in production at api.balafon.media and stream.balafon.cm.
  The mobile app is published on iOS and Android at version 1.3.3. Live
  broadcast, on-demand catalog, subscriptions, and offline downloads all run
  on the same back-end codebase.
decisions:
  - title: HLS over progressive streaming
    body: >-
      <!-- À VALIDER --> Live broadcast and catalog are served over HLS, with
      a dedicated nginx service and an encoder producing multiple quality
      renditions. Progressive streaming would have been simpler to set up,
      but it imposes a fixed quality: on an African mobile connection, that
      means either a degraded picture for everyone or constant buffering.
      Adaptive bitrate was the only acceptable option.
  - title: Self-hosted transcoding pipeline
    body: >-
      <!-- À VALIDER --> Encoding is handled by in-house ffmpeg services
      (ffmpeg-puller, video-encoder) rather than a managed service such as
      MediaConvert. The deciding factor is cost: a managed service's
      per-minute-encoded pricing is calibrated for Western advertising
      revenue and doesn't hold up against a Cameroonian media group's
      economics. In exchange, running the pipeline is on us.
  - title: Offline downloads as a first-class feature
    body: >-
      <!-- À VALIDER --> The mobile app stores downloaded content locally via
      Hive, with encryption and expiry tied to the subscription. This isn't a
      convenience feature: in the target market, data plans are expensive and
      users download over Wi-Fi to consume content offline. Treating this as
      a secondary case would have produced a service unusable for a large
      share of the audience.
  - title: Docker Swarm over Kubernetes
    body: >-
      <!-- À VALIDER --> Orchestration runs on Docker Swarm. Kubernetes would
      have brought elasticity the platform didn't need, at the cost of
      operational complexity no team on the ground could absorb. Swarm covers
      continuous deployment, persistent volumes, and automatic restarts,
      which matches the actual need exactly.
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

The platform is split into four applications sharing a single API.

The Node.js **back-end** exposes the core API — catalog, users,
subscriptions, statistics — on PostgreSQL via Prisma, with Redis for
sessions and caching the most-viewed lists.

The React **web front-end** serves live broadcast and catalog. The **admin
dashboard** is a separate application: the newsroom's needs — publishing a
show, scheduling a lineup, managing talent — have nothing to do with a
visitor's, and mixing them would have weighed down the public application
for everyone.

The Flutter **mobile app** covers iOS and Android from a single codebase,
with Riverpod for state and go_router for navigation.

The **media pipeline** is the most specific part. `ffmpeg-puller` captures
incoming live streams, `video-encoder` produces the multi-quality renditions,
`nginx-hls` serves the segments, and BunnyCDN distributes them. A separate
`subscription-worker` processes subscription billing asynchronously, so a
billing incident never affects playback.
