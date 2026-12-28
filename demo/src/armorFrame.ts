import type { FrameBox } from "./cardFrame";

/** Iron Man character series. Only Pristine XP and static are filled for now. */
export const ARMOR_SERIES_ID = "character.armor" as const;
export const IRON_MAN_SERIES_NAME = "Iron Man series";

export const ARMOR_PRISTINE_FRAME_SRC =
  "/art/frame/character-armor-pristine-xp-cut.png";
export const ARMOR_PRISTINE_PAPER_SRC =
  "/art/frame/character-armor-pristine-paper.png";
export const ARMOR_PRISTINE_TRACK_SRC =
  "/art/frame/character-armor-pristine-xp-track.png";
export const ARMOR_PRISTINE_OVERLAY_SRC =
  "/art/frame/character-armor-pristine-xp-overlay.png";

export const ARMOR_PRISTINE_STATIC_FRAME_SRC =
  "/art/frame/character-armor-pristine-static.png";
export const ARMOR_PRISTINE_STATIC_PAPER_SRC =
  "/art/frame/character-armor-pristine-static-paper.png";

export const ARMOR_PRISTINE_BACK_FRAME_SRC =
  "/art/frame/character-armor-pristine-back.png";
export const ARMOR_PRISTINE_BACK_PAPER_SRC =
  "/art/frame/character-armor-pristine-back-paper.png";

/** Measured on the 768×1024 master after the XP groove cut. */
export const ARMOR_LAYOUT = {
  name: { left: 64, top: 68, right: 548, bottom: 152 },
  art: { left: 50, top: 181, right: 716, bottom: 540 },
  rules: { left: 56, top: 600, right: 710, bottom: 940 },
} as const satisfies Record<string, FrameBox>;

/** Measured on the 768×1024 static plaque master. */
export const ARMOR_STATIC_LAYOUT = {
  name: { left: 62, top: 67, right: 560, bottom: 149 },
  art: { left: 50, top: 181, right: 716, bottom: 540 },
  rules: { left: 56, top: 590, right: 711, bottom: 963 },
} as const satisfies Record<string, FrameBox>;

/** Measured interior of the 768×1024 backside master, inset for skill text. */
export const ARMOR_BACK_FIELD = {
  left: 53,
  top: 63,
  right: 714,
  bottom: 966,
} as const satisfies FrameBox;

export const ARMOR_XP_RING = { cx: 668.35, cy: 101.15, outer: 79 };
export const ARMOR_XP_WELL = { cx: 668.35, cy: 101.15 };
export const ARMOR_STATIC_WELL = { cx: 666.62, cy: 105.39 };

export type ArmorHardware = "xp" | "static";

export function isArmorStatic(hardware?: ArmorHardware): boolean {
  return hardware === "static";
}

export function isArmorSeries(seriesId: string): boolean {
  return seriesId === ARMOR_SERIES_ID;
}
