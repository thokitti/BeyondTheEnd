/** Item cards — working demo catalog. Frames inherit from the shared set. */

import {
  QUALITY_STEPS,
  frameSrc,
  qualityLabel,
  type CardQuality,
} from "./cardFrame";

export type ItemQuality = CardQuality;

export type WeaponItem = {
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

export {
  FRAME_ART_BOX as QUALITY_ART_BOX,
  FRAME_NAME_BOX as QUALITY_NAME_BOX,
  FRAME_RULES_BOX as QUALITY_RULES_BOX,
} from "./cardFrame";

export const IRON_PIPE_CARDS: WeaponItem[] = QUALITY_STEPS.map((step) => ({
  id: `item.weapon.iron-pipe.${step.id}`,
  name: `Iron Pipe — ${step.label}`,
  cardLabel: "IRON PIPE",
  quality: step.id,
  qualityLabel: qualityLabel(step.id),
  slotLabel: "Melee",
  frameSrc: frameSrc("item", step.id),
  plateSrc: IRON_PIPE_PLATE,
}));
