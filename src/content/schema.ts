import { z } from 'zod';
import { DIFFICULTIES } from '../core/difficulty';

/**
 * Modelo do catálogo: categoria principal → subcategoria → tema (com curiosidade).
 * Campos adicionais dependem de especificação do Product Owner e NÃO devem ser
 * inventados. Objetos estritos: campo desconhecido
 * (ex.: erro de digitação) é rejeitado em vez de ignorado.
 */

const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'id deve estar em kebab-case minúsculo (ex.: "artes-e-cultura")');

/** IDs editoriais aprovados pelo PO (prefixo da subcategoria + número). */
export const topicIdSchema = z
  .string()
  .regex(/^[A-Z]{3}-\d{3}$/, 'id de tema deve seguir o padrão "AAA-000" (ex.: "MAT-001")');

const textSchema = z.string().trim().min(1, 'texto não pode ser vazio');

export const subcategorySchema = z.strictObject({
  id: slugSchema,
  name: textSchema,
});

export const categorySchema = z.strictObject({
  id: slugSchema,
  name: textSchema,
  subcategories: z.array(subcategorySchema).min(1, 'categoria precisa de ao menos uma subcategoria'),
});

/** Referência pública da curiosidade: só HTTPS, exibida como link externo. */
export const sourceSchema = z.strictObject({
  label: textSchema,
  url: z.url({ protocol: /^https$/, error: 'fonte deve ser um endereço https://' }),
});

export const topicSchema = z.strictObject({
  id: topicIdSchema,
  title: textSchema,
  /** Direcionamento investigativo: orienta a pesquisa, não entrega a resposta. */
  guidance: textSchema,
  categoryId: slugSchema,
  subcategoryId: slugSchema,
  difficulty: z.enum(DIFFICULTIES),
  /** Curiosidade factual e verificável exibida ao fim da rodada ("Você sabia?"). */
  curiosity: textSchema,
  /** Fonte que sustenta a curiosidade; omitida quando não há referência adequada. */
  source: sourceSchema.optional(),
});

export const contentSchema = z.strictObject({
  categories: z.array(categorySchema),
  topics: z.array(topicSchema),
});

export type Source = z.infer<typeof sourceSchema>;
export type Subcategory = z.infer<typeof subcategorySchema>;
export type Category = z.infer<typeof categorySchema>;
export type Topic = z.infer<typeof topicSchema>;
export type Content = z.infer<typeof contentSchema>;

/**
 * Tradução do catálogo para um idioma, sobreposta ao português por id: nada de
 * estrutura duplicada (categoria, dificuldade e filtros vêm sempre do catálogo).
 * Tudo é opcional; o que faltar aparece em português (fallback explícito).
 */
export const topicTranslationSchema = z.strictObject({
  title: textSchema,
  guidance: textSchema,
  curiosity: textSchema,
});

export const translationSchema = z.strictObject({
  categories: z.record(z.string(), textSchema),
  subcategories: z.record(z.string(), textSchema),
  topics: z.record(z.string(), topicTranslationSchema),
});

export type TopicTranslation = z.infer<typeof topicTranslationSchema>;
export type Translation = z.infer<typeof translationSchema>;
