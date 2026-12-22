/**
 * Shared mat-frame set.
 *
 * Cards store type + quality. Frame art and layout boxes are resolved here,
 * so swapping the master set updates every face that inherits this catalog.
 *
 * To replace the frames later:
 * 1. Drop new keyed PNGs at `type-{type}-{quality}-keyed.png`
 * 2. Remeasure FRAME_LAYOUT on the 768×1024 master
 * 3. Leave card data unchanged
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
  filePattern: "type-{type}-{quality}-keyed.png",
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
  item: "teal / cobalt",
  event: "rust red",
  blueprint: "khaki",
};

/**
 * Layout on the current 768×1024 master.
 * Location faces split the lower parchment into theme + recipe bands.
 */
export const FRAME_LAYOUT = {
  art: { left: 62, top: 190, right: 706, bottom: 544 },
  name: { left: 108, top: 82, right: 668, bottom: 158 },
  rules: { left: 110, top: 600, right: 658, bottom: 900 },
  theme: { left: 122, top: 612, right: 646, bottom: 742 },
  io: { left: 122, top: 748, right: 646, bottom: 896 },
} as const satisfies Record<string, FrameBox>;

export const FRAME_ART_BOX = FRAME_LAYOUT.art;
export const FRAME_NAME_BOX = FRAME_LAYOUT.name;
export const FRAME_RULES_BOX = FRAME_LAYOUT.rules;
export const FRAME_THEME_BOX = FRAME_LAYOUT.theme;
export const FRAME_IO_BOX = FRAME_LAYOUT.io;

export function qualityLabel(quality: CardQuality): string {
  const step = QUALITY_STEPS.find((entry) => entry.id === quality);
  return `${step?.label ?? quality} quality`;
}

export function frameSrc(typeId: CardTypeId, quality: CardQuality): string {
  return `${FRAME_SET.assetRoot}/type-${typeId}-${quality}-keyed.png`;
}

export function allFrameSrcs(): string[] {
  return CARD_TYPE_STEPS.flatMap((type) =>
    QUALITY_STEPS.map((quality) => frameSrc(type.id, quality.id)),
  );
}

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
