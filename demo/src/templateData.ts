/** Template cards for the type × quality frame array. */

import {
  CARD_TYPE_STEPS,
  QUALITY_STEPS,
  frameSrc,
  qualityLabel,
  type CardQuality,
  type CardTypeId,
} from "./cardFrame";

export type { CardTypeId };

export type TemplateCard = {
  id: string;
  name: string;
  cardLabel: string;
  typeId: CardTypeId;
  typeLabel: string;
  quality: CardQuality;
  qualityLabel: string;
  frameSrc: string;
};

export { CARD_TYPE_STEPS };

export const TEMPLATE_CARDS: TemplateCard[] = CARD_TYPE_STEPS.flatMap((type) =>
  QUALITY_STEPS.map((step) => ({
    id: `template.${type.id}.${step.id}`,
    name: `${type.label} — ${step.label}`,
    cardLabel: type.label.toUpperCase(),
    typeId: type.id,
    typeLabel: type.label,
    quality: step.id,
    qualityLabel: qualityLabel(step.id),
    frameSrc: frameSrc(type.id, step.id),
  })),
);

export function templatesForType(typeId: CardTypeId): TemplateCard[] {
  return TEMPLATE_CARDS.filter((card) => card.typeId === typeId);
}
