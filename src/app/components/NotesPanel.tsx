import { useId, useState } from 'react';
import { useI18n } from '../i18n/i18n';
import { Button } from './Button';
import { Icon } from './Icon';

/** Limite generoso: o bloco é para tópicos da apresentação, não para um texto longo. */
export const NOTES_MAX_LENGTH = 2000;

interface NotesPanelProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  /** Aberto na pesquisa (onde se escreve); recolhido na apresentação (onde só se consulta). */
  readonly defaultOpen: boolean;
  /** Área de transferência injetável para testes; padrão: a do navegador, quando existe. */
  readonly clipboard?: Pick<Clipboard, 'writeText'> | null;
}

type CopyStatus = 'idle' | 'copied' | 'failed';

function browserClipboard(): Pick<Clipboard, 'writeText'> | null {
  return typeof navigator !== 'undefined' && navigator.clipboard ? navigator.clipboard : null;
}

/**
 * Bloco de notas efêmero da partida. O texto vive só no estado em memória do App:
 * nada é gravado no navegador (a única preferência persistida continua sendo o idioma).
 */
export function NotesPanel({ value, onChange, defaultOpen, clipboard = browserClipboard() }: NotesPanelProps) {
  const { t } = useI18n();
  const fieldId = useId();
  const [status, setStatus] = useState<CopyStatus>('idle');

  async function copy() {
    if (!clipboard) return;
    try {
      await clipboard.writeText(value);
      setStatus('copied');
    } catch {
      // Permissão negada ou contexto inseguro: o jogador ainda pode selecionar e copiar à mão.
      setStatus('failed');
    }
  }

  const statusText = status === 'copied' ? t.notes.copied : status === 'failed' ? t.notes.copyFailed : '';

  return (
    <details className="notes" open={defaultOpen}>
      <summary className="notes__summary">
        <Icon name="pen" size={20} />
        <span className="notes__title">{t.notes.title}</span>
        <span className="notes__count">{value.length > 0 ? t.notes.characters(value.length) : ''}</span>
        <Icon name="chevron-down" size={20} className="notes__chevron" />
      </summary>
      <div className="notes__body">
        <label htmlFor={fieldId} className="notes__label">
          {t.notes.label}
        </label>
        <textarea
          id={fieldId}
          className="notes__field"
          value={value}
          maxLength={NOTES_MAX_LENGTH}
          rows={5}
          placeholder={t.notes.placeholder}
          onChange={(event) => {
            onChange(event.target.value);
            setStatus('idle');
          }}
        />
        <div className="notes__meta">
          <span className="notes__hint">{t.notes.ephemeral}</span>
          {clipboard && (
            <Button variant="quiet" onClick={() => void copy()} disabled={value.trim() === ''}>
              {t.notes.copy}
            </Button>
          )}
        </div>
        <p className="notes__status" role="status">
          {statusText}
        </p>
      </div>
    </details>
  );
}
