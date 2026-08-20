---
lang: en
project: balafon
order: 1
published: true
featured: false
title: Balafon Media Hub
tagline: "Radio and TV streaming platform with transcoding, CDN, and a published mobile app."
client: Media Balafon Group
year: "2026"
role: "End-to-end design and development"
team: "Sole developer"
duration: "Three months, delivered June 2026"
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
  broadcast, on-demand catalog, and subscriptions all run on the same back-end
  codebase.
cover:
  src: /img/balafon/balafon-web-radio.webp
  alt: "Balafon+ web player streaming Radio Balafon Cameroon live"
  width: 1200
  height: 611
gallery:
  - src: /img/balafon/balafon-web-bibliotheque.webp
    full: /img/balafon/balafon-web-bibliotheque-full.webp
    alt: "Site library: continue watching, shows, podcasts and replays"
    width: 760
    height: 523
    caption: "Library — continue watching, podcasts, replays"
    surface: web
  - src: /img/balafon/balafon-web-grille.webp
    full: /img/balafon/balafon-web-grille-full.webp
    alt: "Radio and TV schedule, filterable by day and time slot"
    width: 760
    height: 523
    caption: "Schedule, filterable by day"
    surface: web
  - src: /img/balafon/balafon-web-animateurs.webp
    full: /img/balafon/balafon-web-animateurs-full.webp
    alt: "Presenters page, one card per talent"
    width: 760
    height: 523
    caption: "The group presenters"
    surface: web
  - src: /img/balafon/balafon-app-radio.webp
    full: /img/balafon/balafon-app-radio-full.webp
    alt: "Mobile app: listening to live radio"
    width: 420
    height: 911
    caption: "Live radio"
    surface: mobile
  - src: /img/balafon/balafon-app-bibliotheque.webp
    full: /img/balafon/balafon-app-bibliotheque-full.webp
    alt: "Mobile app: replays, podcasts and favourites"
    width: 420
    height: 911
    caption: "Replays and favourites"
    surface: mobile
  - src: /img/balafon/balafon-app-actus.webp
    full: /img/balafon/balafon-app-actus-full.webp
    alt: "Mobile app: news feed with section filters"
    width: 420
    height: 911
    caption: "News feed"
    surface: mobile
links:
  - label: "The live site"
    url: https://balafon.media
  - label: "App Store"
    url: https://apps.apple.com/cm/app/balafon/id6762742157
  - label: "Google Play"
    url: https://play.google.com/store/apps/details?id=com.balafon.media
decisions:
  - title: HLS over progressive streaming
    chosen: "HLS with adaptive bitrate"
    rejected: "Progressive streaming, fixed quality"
    body: >-
      Live broadcast and catalog are served over HLS, with
      a dedicated nginx service and an encoder producing multiple quality
      renditions. Progressive streaming would have been simpler to set up,
      but it imposes a fixed quality: on an African mobile connection, that
      means either a degraded picture for everyone or constant buffering.
      Adaptive bitrate was the only acceptable option.
  - title: Self-hosted transcoding pipeline
    chosen: "In-house ffmpeg services"
    rejected: "Managed service, per-minute pricing"
    body: >-
      Encoding is handled by in-house ffmpeg services
      (ffmpeg-puller, video-encoder) rather than a managed service such as
      MediaConvert. The deciding factor is cost: a managed service's
      per-minute-encoded pricing is calibrated for Western advertising
      revenue and doesn't hold up against a Cameroonian media group's
      economics. In exchange, running the pipeline is on us.
  - title: Docker Swarm over Kubernetes
    chosen: "Docker Swarm"
    rejected: "Kubernetes and its elasticity"
    body: >-
      Orchestration runs on Docker Swarm. Kubernetes would
      have brought elasticity the platform didn't need, at the cost of
      operational complexity no team on the ground could absorb. Swarm covers
      continuous deployment, persistent volumes, and automatic restarts,
      which matches the actual need exactly.
architecture:
  rows:
    - mode: chain
      nodes:
        - name: "incoming feed"
          role: "Live radio and TV"
        - name: "ffmpeg-puller"
          role: "Captures and normalizes feeds"
        - name: "video-encoder"
          role: "Multi-quality renditions"
          kind: guard
    - mode: chain
      nodes:
        - name: "nginx-hls"
          role: "Serves the segments"
        - name: "BunnyCDN"
          role: "Delivery"
        - name: "web · flutter"
          role: "iOS, Android, browser"
          kind: term
  caption: >-
    A chain, one service per responsibility. The channel is hostile from end
    to end: the multi-quality encoder absorbs the instability, not the
    player.
stack:
  - group: Backend
    items: ["Node.js", "Express", "Prisma", "PostgreSQL", "Redis"]
  - group: Web
    items: ["React", "TypeScript", "Vite"]
  - group: Mobile
    items: ["Flutter", "Riverpod", "go_router", "dio"]
  - group: Media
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
