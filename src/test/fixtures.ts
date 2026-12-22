import type { Content, Translation } from '../content/schema';

// Fixture de teste (NÃO é o catálogo real): pequena o bastante para prever o sorteio.
export const FIXTURE: Content = {
  categories: [
    {
      id: 'cat-a',
      name: 'Categoria A',
      subcategories: [
        { id: 'sub-a1', name: 'Sub A1' },
        { id: 'sub-a2', name: 'Sub A2' },
      ],
    },
    { id: 'cat-b', name: 'Categoria B', subcategories: [{ id: 'sub-b1', name: 'Sub B1' }] },
  ],
  topics: [
    { id: 'AAA-001', title: 'Tema A1', guidance: 'Investigue A1.', categoryId: 'cat-a', subcategoryId: 'sub-a1', difficulty: 'easy', curiosity: 'Curiosidade A1.', source: { label: 'Fonte A1', url: 'https://example.org/a1' } },
    { id: 'AAA-002', title: 'Tema A2', guidance: 'Investigue A2.', categoryId: 'cat-a', subcategoryId: 'sub-a2', difficulty: 'easy', curiosity: 'Curiosidade A2.' },
    { id: 'BBB-001', title: 'Tema B1', guidance: 'Investigue B1.', categoryId: 'cat-b', subcategoryId: 'sub-b1', difficulty: 'easy', curiosity: 'Curiosidade B1.' },
    { id: 'BBB-002', title: 'Tema B2', guidance: 'Investigue B2.', categoryId: 'cat-b', subcategoryId: 'sub-b1', difficulty: 'hard', curiosity: 'Curiosidade B2.' },
  ],
};

// Tradução de teste parcial: cobre "cat-a" e "AAA-001"; em inglês só AAA-001 é sorteável.
export const FIXTURE_EN: Translation = {
  categories: { 'cat-a': 'Category A' },
  subcategories: { 'sub-a1': 'Sub A1 (en)', 'sub-a2': 'Sub A2 (en)' },
  topics: { 'AAA-001': { title: 'Topic A1', guidance: 'Investigate A1.', curiosity: 'Curiosity A1.' } },
};
