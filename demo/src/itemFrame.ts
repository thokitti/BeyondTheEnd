import type { FrameBox } from "./cardFrame";
import { isAmmoItem, isWeaponItem, type ItemCard } from "./itemData";
import {
  PAINTED_BACK_FIELD,
  PAINTED_BACK_PAPER_SRC,
  PAINTED_LAYOUT,
  PAINTED_PAPER_SRC,
  PAINTED_WELL,
} from "./paintedFrame";
import {
  seriesBackField,
  seriesBackFrameSrc,
  seriesBackPaperSrc,
  seriesStaticFrameSrc,
  seriesStaticLayout,
  seriesStaticPaperSrc,
  seriesStaticWell,
} from "./seriesFrame";

/** Painted Item frames. Violet can hurt you, ice can be eaten, dark metal is material. */
export type ItemFrameId = "plasma" | "cryo" | "ingot";

export const ITEM_FRAMES: readonly { id: ItemFrameId; label: string; use: string }[] = [
  { id: "plasma", label: "Plasma", use: "Armory" },
  { id: "cryo", label: "Cryo", use: "Food" },
  { id: "ingot", label: "Ingot", use: "Bulk goods" },
];

/** Rules text keeps a little air to the rails, so four weapon numbers never touch the edge. */
const LAYOUT = {
  ...PAINTED_LAYOUT,
  rules: { ...PAINTED_LAYOUT.rules, left: 68, right: 700 },
} as const satisfies Record<string, FrameBox>;

/** The item decides its own frame. Helmets, backpacks, tools, and medkits keep Iron Man yellow. */
export function itemFrameId(item: ItemCard): ItemFrameId | null {
  if (isWeaponItem(item) || isAmmoItem(item)) return "plasma";
  if (item.edible || item.slotLabel === "Food") return "cryo";
  if (item.id.startsWith("item.bulk.")) return "ingot";
  return null;
}

export function itemFrameSrc(item: ItemCard): string {
  const frame = itemFrameId(item);
  return frame
    ? `/art/frame/item-${frame}-${item.quality}-front.webp`
    : seriesStaticFrameSrc("item", item.quality);
}

export function itemPaperSrc(item: ItemCard): string {
  return itemFrameId(item) ? PAINTED_PAPER_SRC : seriesStaticPaperSrc("item", item.quality);
}

export function itemLayout(item: ItemCard): Record<"name" | "art" | "rules", FrameBox> {
  return itemFrameId(item) ? LAYOUT : seriesStaticLayout("item", item.quality);
}

export function itemWell(item: ItemCard): { cx: number; cy: number } {
  return itemFrameId(item) ? PAINTED_WELL : seriesStaticWell("item", item.quality);
}

export function itemBackFrameSrc(item: ItemCard): string {
  const frame = itemFrameId(item);
  return frame
    ? `/art/frame/item-${frame}-${item.quality}-back.webp`
    : seriesBackFrameSrc("item", item.quality);
}

export function itemBackPaperSrc(item: ItemCard): string {
  return itemFrameId(item) ? PAINTED_BACK_PAPER_SRC : seriesBackPaperSrc("item", item.quality);
}

export function itemBackField(item: ItemCard): FrameBox {
  return itemFrameId(item) ? PAINTED_BACK_FIELD : seriesBackField("item", item.quality);
}
