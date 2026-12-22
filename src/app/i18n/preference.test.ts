import { describe, expect, it } from 'vitest';
import {
  LOCALE_STORAGE_KEY,
  readLocalePreference,
  writeLocalePreference,
  type PreferenceStorage,
} from './preference';

function memoryStorage(initial: Record<string, string> = {}): PreferenceStorage & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
  };
}

const failingStorage: PreferenceStorage = {
  getItem: () => {
    throw new DOMException('bloqueado', 'SecurityError');
  },
  setItem: () => {
    throw new DOMException('cheio', 'QuotaExceededError');
  },
};

describe('readLocalePreference', () => {
  it('devolve o idioma salvo quando é suportado', () => {
    expect(readLocalePreference(memoryStorage({ [LOCALE_STORAGE_KEY]: 'en' }))).toBe('en');
    expect(readLocalePreference(memoryStorage({ [LOCALE_STORAGE_KEY]: 'pt-BR' }))).toBe('pt-BR');
  });

  it('cai para o português sem preferência, com valor inválido ou sem armazenamento', () => {
    expect(readLocalePreference(memoryStorage())).toBe('pt-BR');
    expect(readLocalePreference(memoryStorage({ [LOCALE_STORAGE_KEY]: 'fr' }))).toBe('pt-BR');
    expect(readLocalePreference(memoryStorage({ [LOCALE_STORAGE_KEY]: 'EN' }))).toBe('pt-BR');
    expect(readLocalePreference(null)).toBe('pt-BR');
  });

  it('cai para o português quando o armazenamento lança', () => {
    expect(readLocalePreference(failingStorage)).toBe('pt-BR');
  });
});

describe('writeLocalePreference', () => {
  it('salva o idioma na chave do Liceu', () => {
    const storage = memoryStorage();
    expect(writeLocalePreference(storage, 'en')).toBe(true);
    expect(storage.data).toEqual({ [LOCALE_STORAGE_KEY]: 'en' });
  });

  it('informa a falha sem lançar quando não há armazenamento ou ele recusa', () => {
    expect(writeLocalePreference(null, 'en')).toBe(false);
    expect(writeLocalePreference(failingStorage, 'en')).toBe(false);
  });
});
