import { DEFAULT_LOCALE, type Locale } from './locale';
import type { Content, Topic, Translation } from './schema';

/** Texto exibível e o idioma em que ele realmente está (para o atributo `lang`). */
export interface LocalizedText {
  readonly text: string;
  readonly lang: Locale;
}

export interface LocalizedTopic {
  readonly title: string;
  readonly guidance: string;
  /** Idioma do título e do direcionamento; difere do pedido quando houve fallback. */
  readonly lang: Locale;
}

/** Leitura do catálogo em um idioma, com fallback explícito para o português. */
export interface CatalogView {
  readonly locale: Locale;
  readonly name: (categoryOrSubcategoryId: string) => LocalizedText;
  readonly topic: (topic: Topic) => LocalizedTopic;
}

export type Translations = Readonly<Partial<Record<Locale, Translation>>>;

/**
 * Monta a leitura do catálogo no idioma pedido. Ids, filtros e sorteio não mudam:
 * a tradução só substitui textos, tema a tema; o que não tiver tradução fica em
 * português e é marcado como tal.
 */
export function createCatalogView(content: Content, translations: Translations, locale: Locale): CatalogView {
  const source = new Map(
    content.categories.flatMap((category) => [
      [category.id, category.name] as const,
      ...category.subcategories.map((subcategory) => [subcategory.id, subcategory.name] as const),
    ]),
  );
  const translation = locale === DEFAULT_LOCALE ? undefined : translations[locale];
  const translatedNames = new Map(Object.entries({ ...translation?.categories, ...translation?.subcategories }));

  return {
    locale,
    name: (id) => {
      const translated = translatedNames.get(id);
      if (translated !== undefined) return { text: translated, lang: locale };
      return { text: source.get(id) ?? id, lang: DEFAULT_LOCALE };
    },
    topic: (topic) => {
      const translated = translation?.topics[topic.id];
      if (translated) return { title: translated.title, guidance: translated.guidance, lang: locale };
      return { title: topic.title, guidance: topic.guidance, lang: DEFAULT_LOCALE };
    },
  };
}
