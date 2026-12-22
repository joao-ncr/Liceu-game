import { describe, expect, it } from 'vitest';
import { EXTERNAL_LINKS } from './links';

describe('EXTERNAL_LINKS (decisão D7)', () => {
  it('usa apenas URLs https válidas', () => {
    for (const url of Object.values(EXTERNAL_LINKS)) {
      if (url === null) continue;
      expect(new URL(url).protocol).toBe('https:');
    }
  });

  it('aponta a documentação para o README do repositório do projeto, não para o perfil', () => {
    expect(EXTERNAL_LINKS.documentation).toBe('https://github.com/joao-ncr/Liceu-game#readme');
    expect(EXTERNAL_LINKS.documentation).not.toBe(EXTERNAL_LINKS.github);
  });
});
