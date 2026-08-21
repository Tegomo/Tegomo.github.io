# Le contenu du dépôt est monté en volume à l'exécution (voir
# docker-compose.yml), pas copié au moment du build : ce conteneur doit voir
# et modifier les vrais fichiers de src/content/projects/, pas un instantané
# figé qui rendrait chaque écriture invisible au redémarrage.
FROM node:22-alpine

# `gh` pour l'inventaire GitHub -- authentification à apporter au conteneur
# (voir docker-compose.yml et dashboard/README.md), jamais intégrée à l'image.
RUN apk add --no-cache github-cli

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

EXPOSE 4400
CMD ["node", "dashboard/server.mjs"]
