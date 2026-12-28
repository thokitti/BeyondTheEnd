/** Template cards for the type × quality frame array and paper series. */

import {
  CARD_TYPE_STEPS,
  QUALITY_STEPS,
  qualityLabel,
  type CardQuality,
  type CardTypeId,
} from "./cardFrame";
import {
  TEMPLATE_SERIES,
  defaultSeriesForType,
  templateFaceSrc,
  type TemplateSeriesId,
} from "./cardLibrary";

export type { CardTypeId, TemplateSeriesId };

export type TemplateCard = {
  id: string;
  name: string;
  cardLabel: string;
  seriesId: TemplateSeriesId;
  seriesName: string;
  typeId: CardTypeId;
  typeLabel: string;
  quality: CardQuality;
  qualityLabel: string;
  frameSrc: string;
  compose: "standard" | "paper-face";
};

export { CARD_TYPE_STEPS, TEMPLATE_SERIES };

function typeLabel(typeId: CardTypeId): string {
  return CARD_TYPE_STEPS.find((type) => type.id === typeId)?.label ?? typeId;
}

function templateId(seriesId: TemplateSeriesId, quality: CardQuality): string {
  if (seriesId.startsWith("standard.")) {
    return `template.${seriesId.slice("standard.".length)}.${quality}`;
  }
  return `template.${seriesId}.${quality}`;
}

export const TEMPLATE_CARDS: TemplateCard[] = TEMPLATE_SERIES.flatMap((series) =>
  QUALITY_STEPS.filter(
    (step) => series.family !== "character-armor" || step.id === "pristine",
  ).map((step) => ({
    id: templateId(series.id, step.id),
    name: `${series.name} — ${step.label}`,
    cardLabel: series.family === "blueprint-paper" ? "BLUEPRINT" : typeLabel(series.typeId).toUpperCase(),
    seriesId: series.id,
    seriesName: series.name,
    typeId: series.typeId,
    typeLabel: typeLabel(series.typeId),
    quality: step.id,
    qualityLabel: qualityLabel(step.id),
    frameSrc: templateFaceSrc(series, step.id),
    compose: series.compose,
  })),
);

export function templatesForType(typeId: CardTypeId): TemplateCard[] {
  const series = defaultSeriesForType(typeId);
  return TEMPLATE_CARDS.filter((card) => card.seriesId === series.id);
}

export function templatesForSeries(seriesId: TemplateSeriesId): TemplateCard[] {
  return TEMPLATE_CARDS.filter((card) => card.seriesId === seriesId);
}
