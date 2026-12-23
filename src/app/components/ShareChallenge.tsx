import { useId, useState } from 'react';
import { buildChallengeUrl } from '../challenge';
import { useI18n } from '../i18n/i18n';
import { browserShareCapabilities, shareChallenge, type ShareCapabilities, type ShareOutcome } from '../share';
import { Button } from './Button';

interface ShareChallengeProps {
  readonly topicId: string;
  /** Título do tema no idioma de quem compartilha. */
  readonly topicTitle: string;
  readonly researchSeconds: number;
  /** Injetáveis para testes; padrão: recursos e endereço do navegador. */
  readonly capabilities?: ShareCapabilities;
  readonly currentHref?: string;
}

/** "Desafiar alguém": envia só o tema da partida, para outra pessoa viver a mesma experiência. */
export function ShareChallenge({
  topicId,
  topicTitle,
  researchSeconds,
  capabilities,
  currentHref,
}: ShareChallengeProps) {
  const { t } = useI18n();
  const linkId = useId();
  const [outcome, setOutcome] = useState<ShareOutcome | null>(null);
  const url = buildChallengeUrl(currentHref ?? window.location.href, topicId);

  async function share() {
    const result = await shareChallenge(
      { title: t.share.title, text: t.share.text(topicTitle, t.minutes(researchSeconds)), url },
      capabilities ?? browserShareCapabilities(),
    );
    setOutcome(result);
  }

  const status = outcome === 'copied' ? t.share.copied : outcome === 'shared' ? t.share.shared : '';

  return (
    <div className="share-challenge">
      <Button variant="quiet" leadingIcon="share" onClick={() => void share()}>
        {t.share.button}
      </Button>
      <p className="share-challenge__status" role="status">
        {status}
      </p>
      {outcome === 'manual' && (
        <div className="share-challenge__manual">
          <label htmlFor={linkId}>{t.share.manual}</label>
          <input
            id={linkId}
            className="share-challenge__link"
            type="text"
            readOnly
            value={url}
            onFocus={(event) => event.currentTarget.select()}
          />
        </div>
      )}
    </div>
  );
}
