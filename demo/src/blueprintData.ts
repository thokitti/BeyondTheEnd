/** Blueprint cards — mirrors design/blueprints.md */

import {
  QUALITY_STEPS,
  qualityForLevel,
  qualityLabel,
  type CardQuality,
} from "./cardFrame";
import { PAPER_FACE_LAYOUT, whitepaperPaperSrc } from "./cardLibrary";
import { WORK_CYCLE_MS } from "./clock";
import { ICON_META, locationById, type ResourceIconId } from "./locationData";
import { locationLayout } from "./locationFrame";

export type BlueprintGoods = {
  itemId: string;
  count: number;
  name: string;
  icon: ResourceIconId;
};

export type BlueprintOutput =
  | { kind: "stackCap"; amount: number }
  | { kind: "location"; locationId: string }
  /** New land on the side of the camp where the card lies. */
  | { kind: "land" };

export type BlueprintCard = {
  id: string;
  name: string;
  cardLabel: string;
  level: number;
  quality: CardQuality;
  qualityLabel: string;
  frameSrc: string;
  rules: string;
  effect: string;
  /** Line between the picture and the goods, naming what the finish makes. */
  flavour?: string;
  effortCostMs: number;
  goods: BlueprintGoods[];
  output: BlueprintOutput;
  usesLeft: number;
  /** Smaller product flavour plate in the picture zone. */
  plateSrc?: string;
};

/** Blue ring around the level numeral, same well size as Location and Item cards. */
export const BLUEPRINT_LEVEL_WELL = { cx: 658, cy: 112, r: 46 } as const;

export const BLUEPRINT_LEVEL_BOX = {
  left: BLUEPRINT_LEVEL_WELL.cx - BLUEPRINT_LEVEL_WELL.r,
  top: BLUEPRINT_LEVEL_WELL.cy - BLUEPRINT_LEVEL_WELL.r,
  right: BLUEPRINT_LEVEL_WELL.cx + BLUEPRINT_LEVEL_WELL.r,
  bottom: BLUEPRINT_LEVEL_WELL.cy + BLUEPRINT_LEVEL_WELL.r,
} as const;

/** Name stays centered on the paper; the level ring sits over the right rail. */
export const BLUEPRINT_NAME_BOX = {
  left: PAPER_FACE_LAYOUT.name.left,
  top: PAPER_FACE_LAYOUT.name.top,
  right: PAPER_FACE_LAYOUT.name.right,
  bottom: PAPER_FACE_LAYOUT.name.bottom,
} as const;

export const BLUEPRINT_KIND_BOX = {
  left: PAPER_FACE_LAYOUT.name.left,
  top: 158,
  right: PAPER_FACE_LAYOUT.name.right,
  bottom: 206,
} as const;

/** Flavour sits in the paper gap under the picture. */
export const BLUEPRINT_FLAVOUR_BOX = {
  left: PAPER_FACE_LAYOUT.rules.left,
  top: 556,
  right: PAPER_FACE_LAYOUT.rules.right,
  bottom: 636,
} as const;

export const BLUEPRINT_GOODS_BOX = {
  left: PAPER_FACE_LAYOUT.rules.left,
  top: 644,
  right: PAPER_FACE_LAYOUT.rules.right,
  bottom: 852,
} as const;

export const BLUEPRINT_USES_BOX = {
  left: PAPER_FACE_LAYOUT.rules.left,
  top: 860,
  right: PAPER_FACE_LAYOUT.rules.right,
  bottom: 944,
} as const;

/** Goods icon size, matching the drawn icon on a location face. Keep in step with .loc-card-blueprint-good. */
export const BLUEPRINT_GOODS_ICON_CQW = 17.6;

export function blueprintUsesText(card: BlueprintCard): string {
  const uses = Math.max(0, card.usesLeft);
  if (uses === 1) return "This card has 1 use and is discarded.";
  return `This card has ${uses} uses and is discarded.`;
}

export function blueprintGoodIconSrc(good: BlueprintGoods): string {
  return ICON_META[good.icon].src;
}

/** Inset product plate: same crop as the finished card, smaller on the paper. */
export const BLUEPRINT_PLATE_SCALE = 0.78;

function plateAspect(card: BlueprintCard): number {
  if (card.output.kind === "location") {
    const loc = locationById(card.output.locationId);
    if (loc) {
      const art = locationLayout(loc).art;
      return (art.right - art.left) / (art.bottom - art.top);
    }
  }
  const art = PAPER_FACE_LAYOUT.art;
  return (art.right - art.left) / (art.bottom - art.top);
}

export function blueprintPlateBox(card: BlueprintCard): {
  left: number;
  top: number;
  right: number;
  bottom: number;
} {
  const art = PAPER_FACE_LAYOUT.art;
  const artW = art.right - art.left;
  const artH = art.bottom - art.top;
  const aspect = plateAspect(card);
  let width = artW;
  let height = width / aspect;
  if (height > artH) {
    height = artH;
    width = height * aspect;
  }
  width *= BLUEPRINT_PLATE_SCALE;
  height *= BLUEPRINT_PLATE_SCALE;
  const left = art.left + (artW - width) / 2;
  const top = art.top + (artH - height) / 2;
  return { left, top, right: left + width, bottom: top + height };
}

/** Working finish cost: 5 person-minutes. */
export const BLUEPRINT_EFFORT_MS = 5 * WORK_CYCLE_MS;

/** Uses follow quality: Crude 1 … Pristine 5. */
export function usesForQuality(quality: CardQuality): number {
  const index = QUALITY_STEPS.findIndex((step) => step.id === quality);
  return Math.max(1, index + 1);
}

export function withBlueprintLevel(
  card: BlueprintCard,
  level: number,
): BlueprintCard {
  const clamped = Math.min(60, Math.max(1, Math.round(level)));
  const quality = qualityForLevel(clamped);
  const maxUses = usesForQuality(quality);
  const usesLeft =
    card.quality === quality && Number.isFinite(card.usesLeft)
      ? Math.min(Math.max(0, card.usesLeft), maxUses)
      : maxUses;
  return {
    ...card,
    level: clamped,
    quality,
    qualityLabel: qualityLabel(quality),
    usesLeft,
  };
}

function authoredBlueprint(
  card: Omit<BlueprintCard, "level" | "quality" | "qualityLabel" | "usesLeft" | "frameSrc"> & {
    level?: number;
  },
): BlueprintCard {
  const level = card.level ?? 1;
  const quality = qualityForLevel(level);
  return {
    ...card,
    level,
    quality,
    qualityLabel: qualityLabel(quality),
    frameSrc: whitepaperPaperSrc(),
    usesLeft: usesForQuality(quality),
  };
}

/** Same plan, found three times. Each engineered copy raises stack size by 1. */
export const STACK_BLUEPRINT: BlueprintCard = authoredBlueprint({
  id: "blueprint.stack.size",
  name: "Stack Size",
  cardLabel: "STACK SIZE",
  rules: "Increases the ability to stack cards by 1 card",
  effect: "stackCap+1",
  effortCostMs: BLUEPRINT_EFFORT_MS,
  goods: [],
  output: { kind: "stackCap", amount: 1 },
});

/** Location plan. Own card. Finish to make location.building.smelter. */
export const SMELTER_BLUEPRINT: BlueprintCard = authoredBlueprint({
  id: "blueprint.smelter",
  name: "Smelter",
  cardLabel: "SMELTER",
  rules: "Iron bar ×10, Wood ×5.",
  flavour: "Developing this blueprint gives a smelter.",
  effect: "location.building.smelter",
  effortCostMs: BLUEPRINT_EFFORT_MS,
  goods: [
    { itemId: "item.bulk.iron-bar", count: 10, name: "Iron bar", icon: "bar" },
    { itemId: "item.bulk.wood", count: 5, name: "Wood", icon: "wood" },
  ],
  output: { kind: "location", locationId: "location.building.smelter" },
  plateSrc: "/art/plates/plate-smelter-krea-style-v1.webp",
});

/** Opens new land on the side of the camp where the card lies. */
export const CLEAR_LAND_BLUEPRINT: BlueprintCard = authoredBlueprint({
  id: "blueprint.clear-land",
  name: "Clear Land",
  cardLabel: "CLEAR LAND",
  rules: "Wood ×5.",
  flavour: "Clears new land at the edge nearest to this card.",
  effect: "land+1",
  effortCostMs: BLUEPRINT_EFFORT_MS,
  goods: [{ itemId: "item.bulk.wood", count: 5, name: "Wood", icon: "wood" }],
  output: { kind: "land" },
  plateSrc: "/art/plates/plate-clear-land-v1.webp",
});

export const LAND_BLUEPRINTS: BlueprintCard[] = [CLEAR_LAND_BLUEPRINT];
export const STACK_BLUEPRINTS: BlueprintCard[] = [STACK_BLUEPRINT];
export const LOCATION_BLUEPRINTS: BlueprintCard[] = [SMELTER_BLUEPRINT];

export const BLUEPRINT_CARDS: BlueprintCard[] = [
  ...STACK_BLUEPRINTS,
  ...LOCATION_BLUEPRINTS,
  ...LAND_BLUEPRINTS,
];
