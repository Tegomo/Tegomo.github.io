# Auto-hébergement en alternative à GitHub Pages -- pas un remplacement du
# déploiement en ligne actuel (voir .github/workflows/deploy.yml). Construit
# le même artefact statique que la CI (npm run build : astro check + astro
# build + vérificateur de liens), servi ensuite par nginx.

# ---- Construction ----------------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app

# Couche de dépendances isolée : ne se réinvalide que si package*.json change,
# pas à chaque modification de contenu ou de composant.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# check:links exige un `astro build` déjà fait ; `npm run build` enchaîne les
# trois : astro check, astro build, vérificateur de liens internes. Le build
# échoue -- donc l'image ne se construit pas -- dans les mêmes conditions que
# la CI : schéma Zod violé, lien interne mort, erreur de type.
RUN npm run build

# ---- Service -----------------------------------------------------------
FROM nginx:1.27-alpine AS runtime

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/en/ >/dev/null || exit 1
