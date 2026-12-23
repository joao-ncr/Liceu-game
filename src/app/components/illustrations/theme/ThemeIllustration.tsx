import type { ComponentType } from 'react';
import { AiArt } from './AiArt';
import { ArchitectureArt } from './ArchitectureArt';
import type { ArtProps } from './ArtFrame';
import { BiologyArt } from './BiologyArt';
import { BrazilArt } from './BrazilArt';
import { ChemistryArt } from './ChemistryArt';
import { CinemaArt } from './CinemaArt';
import { ComputerEngineeringArt } from './ComputerEngineeringArt';
import { ComputingArt } from './ComputingArt';
import { CourtsArt } from './CourtsArt';
import { EconomicsArt } from './EconomicsArt';
import { EngineeringArt } from './EngineeringArt';
import { FashionArt } from './FashionArt';
import { HistoryArt } from './HistoryArt';
import { MathArt } from './MathArt';
import { PhilosophyArt } from './PhilosophyArt';
import { PhysicsArt } from './PhysicsArt';
import { PoliticsArt } from './PoliticsArt';

/**
 * Uma ilustração por subcategoria do catálogo aprovado. Subcategoria sem ilustração
 * própria não recebe figura genérica: a tela mantém o símbolo minimalista de sempre.
 */
const ART_BY_SUBCATEGORY: Readonly<Record<string, ComponentType<ArtProps>>> = {
  matematica: MathArt,
  fisica: PhysicsArt,
  quimica: ChemistryArt,
  biologia: BiologyArt,
  computacao: ComputingArt,
  engenharia: EngineeringArt,
  'inteligencia-artificial': AiArt,
  'engenharia-da-computacao': ComputerEngineeringArt,
  filosofia: PhilosophyArt,
  historia: HistoryArt,
  'cortes-e-dinastias': CourtsArt,
  brasil: BrazilArt,
  cinema: CinemaArt,
  arquitetura: ArchitectureArt,
  moda: FashionArt,
  economia: EconomicsArt,
  politica: PoliticsArt,
};

/**
 * - `intro`: entra com uma animação curta e fica parada (revelação do tema, na pesquisa);
 * - `still`: parada, sem animação nem interação (apresentação e modo plateia);
 * - `live`: animação ambiente discreta e interação com o ponteiro (curiosidade, convite).
 * Com `prefers-reduced-motion`, todas ficam paradas (CSS).
 */
export type ThemeArtMode = 'intro' | 'still' | 'live';

export function hasThemeIllustration(subcategoryId: string): boolean {
  return subcategoryId in ART_BY_SUBCATEGORY;
}

export function ThemeIllustration({ subcategoryId, mode }: { subcategoryId: string; mode: ThemeArtMode }) {
  const Art = ART_BY_SUBCATEGORY[subcategoryId];
  if (!Art) return null;
  return (
    <div className={`theme-art theme-art--${mode}`} data-theme-art={subcategoryId} aria-hidden="true">
      <Art live={mode === 'live'} />
    </div>
  );
}
