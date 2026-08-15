import { describe, it, expect } from 'vitest';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'src/content/projects');

describe('parité FR/EN des case studies', () => {
  it('au moins un projet est publié', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.md'));
    expect(files.length).toBeGreaterThan(0);
  });

  it('chaque projet existe dans les deux langues', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.md'));
    const slugs = new Set(files.map((f) => f.split('.')[0]!));

    const missing: string[] = [];
    for (const slug of slugs) {
      for (const lang of ['fr', 'en']) {
        if (!files.includes(`${slug}.${lang}.md`)) missing.push(`${slug}.${lang}.md`);
      }
    }
    expect(missing).toEqual([]);
  });
});
