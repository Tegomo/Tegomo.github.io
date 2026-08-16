import { describe, it, expect } from 'vitest';
import { projectSchema } from './schema';

/** Un case study minimal mais valide, servant de base aux cas négatifs. */
function valid() {
  return {
    lang: 'fr',
    project: 'balafon',
    order: 1,
    title: 'Balafon Media Hub',
    tagline: 'Plateforme de streaming.',
    client: 'Media Balafon Group',
    year: '2026',
    role: 'Développeur',
    team: 'Solo',
    duration: '6 mois',
    problem: 'x'.repeat(120),
    result: 'y'.repeat(80),
    decisions: [
      { title: 'A', body: 'a'.repeat(80) },
      { title: 'B', body: 'b'.repeat(80) },
    ],
    stack: [{ group: 'Backend', items: ['Node.js'] }],
  };
}

describe('projectSchema', () => {
  it('accepte un case study complet', () => {
    expect(projectSchema.safeParse(valid()).success).toBe(true);
  });

  it('refuse moins de deux arbitrages', () => {
    const one = { ...valid(), decisions: [{ title: 'A', body: 'a'.repeat(80) }] };
    expect(projectSchema.safeParse(one).success).toBe(false);
  });

  it('refuse plus de quatre arbitrages', () => {
    const five = {
      ...valid(),
      decisions: Array.from({ length: 5 }, (_, i) => ({
        title: `T${i}`,
        body: 'x'.repeat(80),
      })),
    };
    expect(projectSchema.safeParse(five).success).toBe(false);
  });

  it('refuse un arbitrage trop court pour dire quoi que ce soit', () => {
    const thin = {
      ...valid(),
      decisions: [
        { title: 'A', body: 'trop court' },
        { title: 'B', body: 'b'.repeat(80) },
      ],
    };
    expect(projectSchema.safeParse(thin).success).toBe(false);
  });

  it('refuse un problème ou un résultat creux', () => {
    expect(projectSchema.safeParse({ ...valid(), problem: 'court' }).success).toBe(false);
    expect(projectSchema.safeParse({ ...valid(), result: 'court' }).success).toBe(false);
  });

  it('refuse une langue hors FR/EN et un identifiant de projet mal formé', () => {
    expect(projectSchema.safeParse({ ...valid(), lang: 'de' }).success).toBe(false);
    expect(projectSchema.safeParse({ ...valid(), project: 'Balafon Media' }).success).toBe(false);
  });

  it("refuse le champ `slug`, réservé par le glob() loader d'Astro", () => {
    // Nommer ce champ `slug` fait dédupliquer silencieusement les entrées FR/EN
    // par Astro : le build reste vert et la moitié des pages disparaît.
    expect(projectSchema.safeParse({ ...valid(), slug: 'balafon' }).success).toBe(false);
  });
});
