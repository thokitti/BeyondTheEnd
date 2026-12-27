/** Item cards — working demo catalog. Frames inherit from the shared set. */

import {
  QUALITY_STEPS,
  frameSrc,
  qualityLabel,
  type CardQuality,
} from "./cardFrame";

export type ItemQuality = CardQuality;

export type ItemCard = {
  id: string;
  name: string;
  cardLabel: string;
  quality: ItemQuality;
  qualityLabel: string;
  slotLabel: string;
  frameSrc: string;
  plateSrc: string;
};

export const IRON_PIPE_PLATE = "/art/plates/plate-iron-pipe-v1.png";
export const IRON_ORE_PLATE = "/art/plates/plate-iron-ore-v1.png";
export const IRON_BAR_PLATE = "/art/plates/plate-iron-bar-v1.png";

export {
  FRAME_ART_BOX as QUALITY_ART_BOX,
  FRAME_NAME_BOX as QUALITY_NAME_BOX,
  FRAME_RULES_BOX as QUALITY_RULES_BOX,
} from "./cardFrame";

export const IRON_PIPE_CARDS: ItemCard[] = QUALITY_STEPS.map((step) => ({
  id: `item.weapon.iron-pipe.${step.id}`,
  name: `Iron Pipe — ${step.label}`,
  cardLabel: "IRON PIPE",
  quality: step.id,
  qualityLabel: qualityLabel(step.id),
  slotLabel: "Melee",
  frameSrc: frameSrc("item", step.id),
  plateSrc: IRON_PIPE_PLATE,
}));

function bulkItem(
  id: string,
  name: string,
  cardLabel: string,
  slotLabel: string,
  plateSrc: string,
): ItemCard {
  return {
    id,
    name,
    cardLabel,
    quality: "plain",
    qualityLabel: qualityLabel("plain"),
    slotLabel,
    frameSrc: frameSrc("item", "plain"),
    plateSrc,
  };
}

export const IRON_ORE_CARD = bulkItem(
  "item.bulk.iron-ore",
  "Iron ore",
  "IRON ORE",
  "Ore",
  IRON_ORE_PLATE,
);

export const IRON_BAR_CARD = bulkItem(
  "item.bulk.iron-bar",
  "Iron bar",
  "IRON BAR",
  "Refined",
  IRON_BAR_PLATE,
);

export const BULK_ITEM_CARDS: ItemCard[] = [IRON_ORE_CARD, IRON_BAR_CARD];

export const ALL_ITEM_CARDS: ItemCard[] = [
  ...IRON_PIPE_CARDS,
  ...BULK_ITEM_CARDS,
];
