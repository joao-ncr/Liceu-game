import { describe, expect, it } from 'vitest';
import { EXTERNAL_LINKS } from './links';

describe('EXTERNAL_LINKS (decisão D7)', () => {
  it('usa apenas URLs https válidas', () => {
    for (const url of Object.values(EXTERNAL_LINKS)) {
      if (url === null) continue;
      expect(new URL(url).protocol).toBe('https:');
    }
  });

  it('mantém a documentação oculta até haver URL do repositório', () => {
    expect(EXTERNAL_LINKS.documentation).toBeNull();
  });
});
