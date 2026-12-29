import { formatClock } from '../../core/countdown';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { Emblem } from '../components/Emblem';
import { Icon } from '../components/Icon';
import { SiteFooter } from '../components/SiteFooter';
import { useI18n } from '../i18n/i18n';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface ResearchDoneScreenProps {
  readonly presentationSeconds: number;
  /** Inicia a apresentação: só aqui o cronômetro dela começa (D2). */
  readonly onContinue: () => void;
}

/** Tela 4: transição sem cronômetro em andamento; mostra a duração que virá. */
export function ResearchDoneScreen({ presentationSeconds, onContinue }: ResearchDoneScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);
  const { t } = useI18n();

  return (
    <div className="screen screen--transition">
      <BrandHeader page="research">
        <p className="stage-duration">
          <Icon name="clock" size={20} />
          <span className="visually-hidden">{t.researchDone.presentationLength} </span>
          {formatClock(presentationSeconds * 1000)}
        </p>
      </BrandHeader>
      <main className="transition">
        <Emblem sprite="hourglass" />
        <h1 ref={headingRef} tabIndex={-1}>
          {t.researchDone.title}
        </h1>
        <p className="transition__message">{t.researchDone.message}</p>
        <Button trailingIcon="arrow-right" onClick={onContinue}>
          {t.researchDone.continue}
        </Button>
      </main>
      <SiteFooter />
    </div>
  );
}
