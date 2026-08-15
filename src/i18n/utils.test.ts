import { describe, it, expect } from 'vitest';
import { getAlternatePath, getLocaleFromPath, localizedPath, t } from './utils';
import { ui, type UIKey } from './ui';

describe('getLocaleFromPath', () => {
  it('extrait la locale du premier segment', () => {
    expect(getLocaleFromPath('/fr/projets/balafon')).toBe('fr');
    expect(getLocaleFromPath('/en/')).toBe('en');
  });

  it('renvoie null hors des locales connues', () => {
    expect(getLocaleFromPath('/')).toBeNull();
    expect(getLocaleFromPath('/de/foo')).toBeNull();
  });
});

describe('getAlternatePath', () => {
  it('bascule la racine de langue', () => {
    expect(getAlternatePath('/fr/', 'en')).toBe('/en/');
    expect(getAlternatePath('/fr', 'en')).toBe('/en/');
    expect(getAlternatePath('/en/', 'fr')).toBe('/fr/');
  });

  it('conserve la page courante en traduisant le segment de route', () => {
    expect(getAlternatePath('/fr/projets/balafon', 'en')).toBe('/en/projects/balafon');
    expect(getAlternatePath('/en/projects/balafon', 'fr')).toBe('/fr/projets/balafon');
    expect(getAlternatePath('/fr/parcours', 'en')).toBe('/en/about');
    expect(getAlternatePath('/en/about', 'fr')).toBe('/fr/parcours');
  });

  it('ignore la barre oblique finale', () => {
    expect(getAlternatePath('/fr/projets/balafon/', 'en')).toBe('/en/projects/balafon');
  });

  it('retombe sur la racine de la langue cible si le chemin est inconnu', () => {
    expect(getAlternatePath('/', 'fr')).toBe('/fr/');
    expect(getAlternatePath('/de/foo', 'fr')).toBe('/fr/');
    expect(getAlternatePath('/fr/inconnu', 'en')).toBe('/en/');
  });

  it('est involutif sur les routes connues', () => {
    for (const p of ['/fr/', '/fr/projets/balafon', '/fr/parcours']) {
      expect(getAlternatePath(getAlternatePath(p, 'en'), 'fr')).toBe(
        p.endsWith('/') && p !== '/fr/' ? p.slice(0, -1) : p,
      );
    }
  });
});

describe('localizedPath', () => {
  it('construit les chemins par langue', () => {
    expect(localizedPath('fr', 'home')).toBe('/fr/');
    expect(localizedPath('en', 'home')).toBe('/en/');
    expect(localizedPath('fr', 'about')).toBe('/fr/parcours');
    expect(localizedPath('en', 'about')).toBe('/en/about');
    expect(localizedPath('fr', 'projects', 'balafon')).toBe('/fr/projets/balafon');
    expect(localizedPath('en', 'projects', 'balafon')).toBe('/en/projects/balafon');
  });
});

describe('t', () => {
  it('résout la chaîne de la langue demandée pour une même clé', () => {
    expect(t('fr')('nav.projects')).toBe('Projets');
    expect(t('en')('nav.projects')).toBe('Projects');
    expect(t('fr')('nav.projects')).not.toBe(t('en')('nav.projects'));
  });

  it("verrouille hero.role comme intitulé de poste volontairement non traduit", () => {
    expect(t('fr')('hero.role')).toBe('Full-Stack Developer');
    expect(t('en')('hero.role')).toBe('Full-Stack Developer');
  });

  it('renvoie une chaîne non vide pour toutes les clés, dans les deux langues', () => {
    const keys = Object.keys(ui.en) as UIKey[];
    for (const locale of ['fr', 'en'] as const) {
      for (const key of keys) {
        const value = t(locale)(key);
        expect(typeof value).toBe('string');
        expect(value.length).toBeGreaterThan(0);
      }
    }
  });
});
