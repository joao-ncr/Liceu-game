import type { CatalogView } from '../../content/localize';
import type { Topic } from '../../content/schema';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { PixelSprite } from '../components/pixel/PixelSprite';
import { ShareChallenge } from '../components/ShareChallenge';
import { SiteFooter } from '../components/SiteFooter';
import { useI18n } from '../i18n/i18n';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface FinalScreenProps {
  /** Tema da partida concluída: é o que o convite de desafio envia. */
  readonly topic: Topic;
  readonly view: CatalogView;
  readonly researchSeconds: number;
  readonly onPlayAgain: () => void;
  readonly onHome: () => void;
}

/**
 * Tela 7: encerramento com ilustração, as duas ações aprovadas (D3) e, discreto abaixo
 * delas, o convite para desafiar alguém com o mesmo tema.
 */
export function FinalScreen({ topic, view, researchSeconds, onPlayAgain, onHome }: FinalScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);
  const { t } = useI18n();

  return (
    <div className="screen screen--final">
      <BrandHeader page="final" />
      <main className="final">
        <div className="final__art">
          <div className="postcard" aria-hidden="true">
            <PixelSprite name="globe" scale={4} className="postcard__globe" />
            <PixelSprite name="saturn" scale={2} className="postcard__saturn" />
            <PixelSprite name="star" scale={3} className="postcard__star" />
            <span className="postcard__ground" />
            <PixelSprite name="books" scale={5} className="postcard__books" />
            <PixelSprite name="cat" scale={4} className="postcard__cat" />
          </div>
        </div>
        <section className="final__content" aria-labelledby="final-title">
          <h1 id="final-title" ref={headingRef} tabIndex={-1} className="final__title">
            {t.final.title}
          </h1>
          <p className="final__message">{t.final.message}</p>
          <p className="final__closing">{t.final.closing}</p>
          <div className="final__actions">
            <Button trailingIcon="refresh" onClick={onPlayAgain}>
              {t.final.playAgain}
            </Button>
            <Button variant="secondary" onClick={onHome}>
              {t.final.home}
            </Button>
          </div>
          <ShareChallenge topicId={topic.id} topicTitle={view.topic(topic).title} researchSeconds={researchSeconds} />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
