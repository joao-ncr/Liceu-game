import { describe, expect, it } from 'vitest';
import { LOCALES } from '../../content/locale';
import { MESSAGES } from './i18n';

/** Achata os textos em "caminho → valor"; funções são chamadas com argumentos de exemplo. */
function flatten(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function') return [[`${path}()`, String((value as (arg: never) => unknown)(2 as never))]];
  if (Array.isArray(value)) return value.flatMap((item, index) => flatten(item, `${path}[${index}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => flatten(item, path ? `${path}.${key}` : key));
  }
  throw new Error(`valor inesperado em ${path}: ${String(value)}`);
}

describe('textos da interface', () => {
  const source = flatten(MESSAGES['pt-BR']);

  it.each(LOCALES)('%s tem exatamente as mesmas chaves do português', (locale) => {
    expect(flatten(MESSAGES[locale]).map(([path]) => path)).toEqual(source.map(([path]) => path));
  });

  it.each(LOCALES)('%s não tem textos vazios', (locale) => {
    for (const [path, text] of flatten(MESSAGES[locale])) expect(text.trim(), path).not.toBe('');
  });

  it('o inglês não repete textos do português (exceto nomes e formatos neutros)', () => {
    const neutral = new Set(['minutes()']);
    const english = new Map(flatten(MESSAGES.en));
    const repeated = source
      .filter(([path, text]) => !neutral.has(path) && english.get(path) === text)
      .map(([path]) => path);
    expect(repeated).toEqual([]);
  });
});
