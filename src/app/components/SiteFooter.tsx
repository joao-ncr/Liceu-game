import { useI18n } from '../i18n/i18n';
import { PixelSprite } from './pixel/PixelSprite';

interface SiteFooterProps {
  /** Bosque e gato animado; desligado nas etapas cronometradas, para não distrair. */
  readonly scenery?: boolean;
}

/** Rodapé de página pessoal: divisória xadrez, assinatura e o gato da casa. */
export function SiteFooter({ scenery = true }: SiteFooterProps) {
  const { t } = useI18n();
  return (
    <footer className={scenery ? 'site-footer site-footer--scenery' : 'site-footer'}>
      <div className="site-footer__strip" />
      <div className="site-footer__bar">
        <PixelSprite name="computer" />
        <span>{t.footer.madeFor}</span>
        <span className="site-footer__motto">{t.footer.motto}</span>
        <PixelSprite name="cat" className="site-footer__cat" />
      </div>
    </footer>
  );
}
