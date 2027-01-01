/**
 * Shared mat-frame set.
 *
 * Cards store type + quality. Frame art, paper, and layout boxes are resolved
 * here, so swapping the master set updates every face that inherits this catalog.
 *
 * Face stack: paper (quality) → plate → punched frame (type + quality) → text.
 *
 * To replace the frames later:
 * 1. Drop new keyed PNGs in art-src/frame as `type-{type}-{quality}-keyed.png`
 * 2. Drop matching papers there as `paper-{quality}-keyed.png`, then `npm run art`
 * 3. Remeasure FRAME_LAYOUT on the 768×1024 master
 * 4. Leave card data unchanged
 */

export type CardQuality = "crude" | "plain" | "good" | "superior" | "pristine";

export type CardTypeId =
  | "character"
  | "location"
  | "item"
  | "event"
  | "blueprint";

export type FrameBox = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export const FRAME_SET = {
  id: "quality-master-v6",
  face: { width: 768, height: 1024 },
  assetRoot: "/art/frame",
  filePattern: "type-{type}-{quality}-keyed.webp",
  paperPattern: "paper-{quality}-keyed.webp",
} as const;

export const FRAME_FACE = FRAME_SET.face;

export const QUALITY_STEPS: { id: CardQuality; label: string }[] = [
  { id: "crude", label: "Crude" },
  { id: "plain", label: "Plain" },
  { id: "good", label: "Good" },
  { id: "superior", label: "Superior" },
  { id: "pristine", label: "Pristine" },
];

export const CARD_TYPE_STEPS: { id: CardTypeId; label: string }[] = [
  { id: "character", label: "Character" },
  { id: "location", label: "Location" },
  { id: "item", label: "Item" },
  { id: "event", label: "Event" },
  { id: "blueprint", label: "Blueprint" },
];

/** Working type paint on the shared master. Bulk-goods color stays open. */
export const CARD_TYPE_COLOR: Record<CardTypeId, string> = {
  character: "olive",
  location: "brown",
  item: "yellow",
  event: "rust red",
  blueprint: "blue",
};

/** Sampled from the good keyed frame rail, used when a contribution glow takes the source card color. */
export const CARD_TYPE_TINT: Record<
  CardTypeId,
  { r: number; g: number; b: number }
> = {
  character: { r: 104, g: 142, b: 65 },
  location: { r: 111, g: 83, b: 68 },
  item: { r: 142, g: 108, b: 42 },
  event: { r: 142, g: 46, b: 37 },
  blueprint: { r: 53, g: 116, b: 142 },
};

/**
 * Layout on the current 768×1024 master.
 * Location faces split the lower parchment into theme + recipe bands.
 */
export const FRAME_LAYOUT = {
  art: { left: 62, top: 190, right: 706, bottom: 544 },
  name: { left: 108, top: 82, right: 668, bottom: 158 },
  /** Metal level badge in the top-right card corner, overlaying the frame. */
  level: { left: 594, top: 8, right: 758, bottom: 172 },
  /** Character level badge with wrapped XP ring, same top-right corner. */
  characterLevel: { left: 590, top: 6, right: 760, bottom: 176 },
  rules: { left: 110, top: 600, right: 658, bottom: 900 },
  theme: { left: 122, top: 612, right: 646, bottom: 742 },
  io: { left: 122, top: 748, right: 646, bottom: 896 },
} as const satisfies Record<string, FrameBox>;

export const FRAME_ART_BOX = FRAME_LAYOUT.art;
export const FRAME_NAME_BOX = FRAME_LAYOUT.name;
export const FRAME_LEVEL_BOX = FRAME_LAYOUT.level;
export const FRAME_RULES_BOX = FRAME_LAYOUT.rules;
export const FRAME_THEME_BOX = FRAME_LAYOUT.theme;
export const FRAME_IO_BOX = FRAME_LAYOUT.io;

export function qualityLabel(quality: CardQuality): string {
  const step = QUALITY_STEPS.find((entry) => entry.id === quality);
  return `${step?.label ?? quality} quality`;
}

/** Working: frame quality follows level in 12-step bands on 1–60. */
export function qualityForLevel(level: number): CardQuality {
  const safe = Number.isFinite(level) ? level : 1;
  const band = Math.min(
    QUALITY_STEPS.length - 1,
    Math.max(0, Math.floor((Math.max(1, safe) - 1) / 12)),
  );
  return QUALITY_STEPS[band]!.id;
}

export function frameSrc(typeId: CardTypeId, quality: CardQuality): string {
  return `${FRAME_SET.assetRoot}/type-${typeId}-${quality}-keyed.webp`;
}

export function paperSrc(quality: CardQuality): string {
  return `${FRAME_SET.assetRoot}/paper-${quality}-keyed.webp`;
}

export function allFrameSrcs(): string[] {
  return CARD_TYPE_STEPS.flatMap((type) =>
    QUALITY_STEPS.map((quality) => frameSrc(type.id, quality.id)),
  );
}

export function allPaperSrcs(): string[] {
  return QUALITY_STEPS.map((quality) => paperSrc(quality.id));
}

/**
 * Transparent margin of the keyed master, in 768×1024 pixels.
 * Hover chrome should follow this silhouette, not the full face plane.
 */
export const FRAME_VISUAL_INSET: Record<
  CardQuality,
  { left: number; top: number; right: number; bottom: number }
> = {
  crude: { left: 20, top: 9, right: 12, bottom: 19 },
  plain: { left: 8, top: 14, right: 5, bottom: 10 },
  good: { left: 16, top: 18, right: 13, bottom: 13 },
  superior: { left: 14, top: 16, right: 11, bottom: 16 },
  pristine: { left: 17, top: 18, right: 13, bottom: 17 },
};

/** CSS % helpers for absolute boxes on the 3:4 face. */
export function frameBoxCss(box: FrameBox): {
  left: string;
  top: string;
  width: string;
  height: string;
} {
  const w = FRAME_FACE.width;
  const h = FRAME_FACE.height;
  return {
    left: `${((box.left / w) * 100).toFixed(3)}%`,
    top: `${((box.top / h) * 100).toFixed(3)}%`,
    width: `${(((box.right - box.left) / w) * 100).toFixed(3)}%`,
    height: `${(((box.bottom - box.top) / h) * 100).toFixed(3)}%`,
  };
}
