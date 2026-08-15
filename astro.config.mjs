import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://tegomo.github.io',
  // Pas de `base` : le dépôt s'appelle Tegomo.github.io, donc le site est
  // servi à la racine du domaine. Ajouter un `base` casserait tous les liens.
  trailingSlash: 'ignore',
  i18n: {
    locales: ['fr', 'en'],
    defaultLocale: 'en',
    routing: {
      // Les deux langues sont préfixées : /fr/ et /en/. Aucune n'est
      // privilégiée dans l'URL, ce qui évite d'avoir à choisir laquelle
      // « mérite » la racine.
      prefixDefaultLocale: true,
    },
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: { fr: 'fr-CA', en: 'en-CA' },
      },
    }),
  ],
});
