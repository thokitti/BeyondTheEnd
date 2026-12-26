/** Blueprint cards — mirrors design/blueprints.md */

import {
  frameSrc,
  qualityLabel,
  type CardQuality,
} from "./cardFrame";

export type BlueprintCard = {
  id: string;
  name: string;
  cardLabel: string;
  quality: CardQuality;
  qualityLabel: string;
  frameSrc: string;
  rules: string;
  effect: string;
};

const stackQuality: CardQuality = "plain";

/** Same plan, found three times. Each engineered copy raises stack size by 1. */
export const STACK_BLUEPRINT: BlueprintCard = {
  id: "blueprint.stack.size",
  name: "Stack Size",
  cardLabel: "STACK SIZE",
  quality: stackQuality,
  qualityLabel: qualityLabel(stackQuality),
  frameSrc: frameSrc("blueprint", stackQuality),
  rules: "Increases the ability to stack cards by 1 card",
  effect: "stackCap+1",
};

export const STACK_BLUEPRINTS: BlueprintCard[] = [STACK_BLUEPRINT];

export const BLUEPRINT_CARDS: BlueprintCard[] = [...STACK_BLUEPRINTS];
