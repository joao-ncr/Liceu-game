import type { Content } from '../content/schema';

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
    { id: 'AAA-001', title: 'Tema A1', guidance: 'Investigue A1.', categoryId: 'cat-a', subcategoryId: 'sub-a1', difficulty: 'easy' },
    { id: 'AAA-002', title: 'Tema A2', guidance: 'Investigue A2.', categoryId: 'cat-a', subcategoryId: 'sub-a2', difficulty: 'easy' },
    { id: 'BBB-001', title: 'Tema B1', guidance: 'Investigue B1.', categoryId: 'cat-b', subcategoryId: 'sub-b1', difficulty: 'easy' },
    { id: 'BBB-002', title: 'Tema B2', guidance: 'Investigue B2.', categoryId: 'cat-b', subcategoryId: 'sub-b1', difficulty: 'hard' },
  ],
};
