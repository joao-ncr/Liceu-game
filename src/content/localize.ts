import { DEFAULT_LOCALE, type Locale } from './locale';
import type { Content, Source, Topic, Translation } from './schema';

/** Texto exibível e o idioma em que ele realmente está (para o atributo `lang`). */
export interface LocalizedText {
  readonly text: string;
  readonly lang: Locale;
}

export interface LocalizedTopic {
  readonly title: string;
  readonly guidance: string;
  readonly curiosity: string;
  /** Referência da curiosidade (a mesma em todos os idiomas), quando existe. */
  readonly source?: Source;
  /** Idioma dos textos; difere do pedido só quando houve fallback para o português. */
  readonly lang: Locale;
}

/** Leitura do catálogo em um idioma, com fallback explícito para o português. */
export interface CatalogView {
  readonly locale: Locale;
  readonly name: (categoryOrSubcategoryId: string) => LocalizedText;
  readonly topic: (topic: Topic) => LocalizedTopic;
  /**
   * Se o tema existe por completo neste idioma. Só esses entram no sorteio: o
   * jogador nunca recebe, ao iniciar, um tema em outro idioma.
   */
  readonly isAvailable: (topic: Topic) => boolean;
}

export type Translations = Readonly<Partial<Record<Locale, Translation>>>;

/**
 * Monta a leitura do catálogo no idioma pedido. Ids, filtros e sorteio não mudam:
 * a tradução só substitui textos, tema a tema. O fallback para o português (marcado
 * com o idioma real) só aparece se o idioma for trocado durante uma partida cujo
 * tema não tenha tradução; no sorteio, `isAvailable` já exclui esses temas.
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
  const translatedTopic = (topic: Topic) => translation?.topics[topic.id];

  return {
    locale,
    name: (id) => {
      const translated = translatedNames.get(id);
      if (translated !== undefined) return { text: translated, lang: locale };
      return { text: source.get(id) ?? id, lang: DEFAULT_LOCALE };
    },
    topic: (topic) => {
      const texts = translatedTopic(topic) ?? topic;
      return {
        title: texts.title,
        guidance: texts.guidance,
        curiosity: texts.curiosity,
        ...(topic.source && { source: topic.source }),
        lang: translatedTopic(topic) ? locale : DEFAULT_LOCALE,
      };
    },
    isAvailable: (topic) => locale === DEFAULT_LOCALE || translatedTopic(topic) !== undefined,
  };
}
