import { routes, type RouteKey } from './routes';
import { ui, type UIKey } from './ui';

export const locales = ['fr', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

function segments(path: string): string[] {
  return path.split('/').filter(Boolean);
}

export function getLocaleFromPath(path: string): Locale | null {
  const first = segments(path)[0];
  return first !== undefined && isLocale(first) ? first : null;
}

/** Trouve la clé de route correspondant à un segment traduit. */
function routeKeyOf(segment: string, locale: Locale): RouteKey | null {
  for (const key of Object.keys(routes) as RouteKey[]) {
    if (routes[key][locale] === segment) return key;
  }
  return null;
}

export function localizedPath(locale: Locale, key: RouteKey, slug?: string): string {
  const segment = routes[key][locale];
  if (!segment) return `/${locale}/`;
  return slug ? `/${locale}/${segment}/${slug}` : `/${locale}/${segment}`;
}

/**
 * Renvoie l'équivalent de `path` dans la langue `target`, en conservant la
 * page courante. Retombe sur la racine de la langue cible si le chemin n'est
 * pas reconnu — mieux vaut atterrir sur l'accueil que sur un 404.
 */
export function getAlternatePath(path: string, target: Locale): string {
  const parts = segments(path);
  const source = parts[0];

  if (source === undefined || !isLocale(source)) return `/${target}/`;
  if (parts.length === 1) return `/${target}/`;

  const key = routeKeyOf(parts[1]!, source);
  if (key === null) return `/${target}/`;

  const rest = parts.slice(2);
  return rest.length > 0
    ? localizedPath(target, key, rest.join('/'))
    : localizedPath(target, key);
}

export function t(locale: Locale) {
  return (key: UIKey): string => ui[locale][key];
}
