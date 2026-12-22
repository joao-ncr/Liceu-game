import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import { DIFFICULTIES, DIFFICULTY_CONFIG } from '../../core/difficulty';
import { useI18n } from '../i18n/i18n';
import { Icon } from './Icon';

interface RulesDialogProps {
  readonly onClose: () => void;
}

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Painel modal de regras. Foco vai para o botão de fechar ao abrir, fica preso no
 * painel (Tab/Shift+Tab), Esc fecha e o foco volta para quem abriu.
 */
export function RulesDialog({ onClose }: RulesDialogProps) {
  const { t } = useI18n();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    return () => opener?.focus();
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = [...(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="dialog-backdrop" onKeyDown={handleKeyDown}>
      <div
        ref={panelRef}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="dialog__header">
          <h2 id={titleId}>{t.rules.title}</h2>
          <button ref={closeRef} type="button" className="icon-link" onClick={onClose}>
            <Icon name="close" size={20} />
            <span className="visually-hidden">{t.rules.close}</span>
          </button>
        </header>

        <ol className="dialog__steps">
          {t.rules.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>

        <table className="dialog__times">
          <caption>{t.rules.timesCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{t.rules.columns.difficulty}</th>
              <th scope="col">{t.rules.columns.research}</th>
              <th scope="col">{t.rules.columns.presentation}</th>
            </tr>
          </thead>
          <tbody>
            {DIFFICULTIES.map((difficulty) => (
              <tr key={difficulty}>
                <th scope="row">{t.difficulty[difficulty]}</th>
                <td>{t.minutes(DIFFICULTY_CONFIG[difficulty].researchSeconds)}</td>
                <td>{t.minutes(DIFFICULTY_CONFIG[difficulty].presentationSeconds)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul className="dialog__notes">
          {t.rules.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
