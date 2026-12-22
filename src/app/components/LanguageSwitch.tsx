import { LOCALES } from '../../content/locale';
import { LOCALE_NAMES, useI18n } from '../i18n/i18n';

/**
 * Troca de idioma em qualquer tela, inclusive durante a partida: só muda textos,
 * nunca o estado do jogo. Botões alternáveis (aria-pressed) com o nome completo
 * do idioma, no próprio idioma (atributo lang), para leitores de tela.
 */
export function LanguageSwitch() {
  const { locale, t, setLocale } = useI18n();

  return (
    <div className="language-switch" role="group" aria-label={t.language.label}>
      {LOCALES.map((option) => (
        <button
          key={option}
          type="button"
          className="language-switch__option"
          lang={option}
          aria-pressed={option === locale}
          onClick={() => setLocale(option)}
        >
          <span aria-hidden="true">{LOCALE_NAMES[option].short}</span>
          <span className="visually-hidden">{LOCALE_NAMES[option].native}</span>
        </button>
      ))}
    </div>
  );
}
