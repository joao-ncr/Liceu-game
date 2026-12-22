import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
  // Cada teste começa sem preferência de idioma salva e com o idioma padrão do documento.
  localStorage.clear();
  document.documentElement.lang = 'pt-BR';
});
