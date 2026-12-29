import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { Emblem } from '../components/Emblem';
import { SiteFooter } from '../components/SiteFooter';
import { useI18n } from '../i18n/i18n';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface PresentationDoneScreenProps {
  readonly onConclude: () => void;
}

/** Tela 6: conclusão positiva, sem notas, pontuação ou avaliação (D3). */
export function PresentationDoneScreen({ onConclude }: PresentationDoneScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);
  const { t } = useI18n();

  return (
    <div className="screen screen--transition">
      <BrandHeader page="presentation" />
      <main className="transition">
        <Emblem sprite="star" />
        <h1 ref={headingRef} tabIndex={-1}>
          {t.presentationDone.title}
        </h1>
        <p className="transition__message">{t.presentationDone.message}</p>
        <Button trailingIcon="arrow-right" onClick={onConclude}>
          {t.presentationDone.conclude}
        </Button>
      </main>
      <SiteFooter />
    </div>
  );
}
