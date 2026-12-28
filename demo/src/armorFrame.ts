import type { CardQuality, FrameBox } from "./cardFrame";

/** Iron Man character series. All five XP fronts are filled. */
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

export const ARMOR_CRUDE_FRAME_SRC =
  "/art/frame/character-armor-crude-xp-cut.png";
export const ARMOR_CRUDE_PAPER_SRC =
  "/art/frame/character-armor-crude-paper.png";
export const ARMOR_CRUDE_TRACK_SRC =
  "/art/frame/character-armor-crude-xp-track.png";
export const ARMOR_CRUDE_OVERLAY_SRC =
  "/art/frame/character-armor-crude-xp-overlay.png";

export const ARMOR_PLAIN_FRAME_SRC =
  "/art/frame/character-armor-plain-xp-cut.png";
export const ARMOR_PLAIN_PAPER_SRC =
  "/art/frame/character-armor-plain-paper.png";
export const ARMOR_PLAIN_TRACK_SRC =
  "/art/frame/character-armor-plain-xp-track.png";
export const ARMOR_PLAIN_OVERLAY_SRC =
  "/art/frame/character-armor-plain-xp-overlay.png";

export const ARMOR_GOOD_FRAME_SRC =
  "/art/frame/character-armor-good-xp-cut.png";
export const ARMOR_GOOD_PAPER_SRC =
  "/art/frame/character-armor-good-paper.png";
export const ARMOR_GOOD_TRACK_SRC =
  "/art/frame/character-armor-good-xp-track.png";
export const ARMOR_GOOD_OVERLAY_SRC =
  "/art/frame/character-armor-good-xp-overlay.png";

export const ARMOR_SUPERIOR_FRAME_SRC =
  "/art/frame/character-armor-superior-xp-cut.png";
export const ARMOR_SUPERIOR_PAPER_SRC =
  "/art/frame/character-armor-superior-paper.png";
export const ARMOR_SUPERIOR_TRACK_SRC =
  "/art/frame/character-armor-superior-xp-track.png";
export const ARMOR_SUPERIOR_OVERLAY_SRC =
  "/art/frame/character-armor-superior-xp-overlay.png";

/** Measured on the 768×1024 master after the XP groove cut. */
export const ARMOR_LAYOUT = {
  name: { left: 64, top: 68, right: 548, bottom: 152 },
  art: { left: 50, top: 181, right: 716, bottom: 540 },
  rules: { left: 56, top: 600, right: 710, bottom: 940 },
} as const satisfies Record<string, FrameBox>;

/** Measured on the 768×1024 Crude master after the XP groove cut. */
export const ARMOR_CRUDE_LAYOUT = {
  name: { left: 61, top: 70, right: 548, bottom: 154 },
  art: { left: 53, top: 179, right: 714, bottom: 542 },
  rules: { left: 62, top: 589, right: 704, bottom: 958 },
} as const satisfies Record<string, FrameBox>;

/** Measured on the 768×1024 Plain master after the XP groove cut. */
export const ARMOR_PLAIN_LAYOUT = {
  name: { left: 59, top: 66, right: 548, bottom: 154 },
  art: { left: 46, top: 182, right: 721, bottom: 544 },
  rules: { left: 52, top: 593, right: 713, bottom: 961 },
} as const satisfies Record<string, FrameBox>;

/** Measured on the 768×1024 Good master after the XP groove cut. */
export const ARMOR_GOOD_LAYOUT = {
  name: { left: 59, top: 73, right: 548, bottom: 161 },
  art: { left: 46, top: 183, right: 720, bottom: 547 },
  rules: { left: 54, top: 590, right: 713, bottom: 963 },
} as const satisfies Record<string, FrameBox>;

/** Measured on the 768×1024 Superior master after the XP groove cut. */
export const ARMOR_SUPERIOR_LAYOUT = {
  name: { left: 61, top: 67, right: 548, bottom: 150 },
  art: { left: 46, top: 177, right: 721, bottom: 545 },
  rules: { left: 55, top: 589, right: 712, bottom: 965 },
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
export const ARMOR_CRUDE_XP_RING = { cx: 668.31, cy: 101.05, outer: 76 };
export const ARMOR_CRUDE_XP_WELL = { cx: 668.31, cy: 101.05 };
export const ARMOR_PLAIN_XP_RING = { cx: 667.78, cy: 101.8, outer: 77.6 };
export const ARMOR_PLAIN_XP_WELL = { cx: 667.78, cy: 101.8 };
export const ARMOR_GOOD_XP_RING = { cx: 665.47, cy: 106.73, outer: 78.2 };
export const ARMOR_GOOD_XP_WELL = { cx: 665.47, cy: 106.73 };
export const ARMOR_SUPERIOR_XP_RING = { cx: 668.88, cy: 100.58, outer: 77.4 };
export const ARMOR_SUPERIOR_XP_WELL = { cx: 668.88, cy: 100.58 };
export const ARMOR_STATIC_WELL = { cx: 666.62, cy: 105.39 };

const ARMOR_XP_FRAME_SRC: Record<CardQuality, string> = {
  crude: ARMOR_CRUDE_FRAME_SRC,
  plain: ARMOR_PLAIN_FRAME_SRC,
  good: ARMOR_GOOD_FRAME_SRC,
  superior: ARMOR_SUPERIOR_FRAME_SRC,
  pristine: ARMOR_PRISTINE_FRAME_SRC,
};

const ARMOR_XP_PAPER_SRC: Record<CardQuality, string> = {
  crude: ARMOR_CRUDE_PAPER_SRC,
  plain: ARMOR_PLAIN_PAPER_SRC,
  good: ARMOR_GOOD_PAPER_SRC,
  superior: ARMOR_SUPERIOR_PAPER_SRC,
  pristine: ARMOR_PRISTINE_PAPER_SRC,
};

const ARMOR_XP_TRACK_SRC: Record<CardQuality, string> = {
  crude: ARMOR_CRUDE_TRACK_SRC,
  plain: ARMOR_PLAIN_TRACK_SRC,
  good: ARMOR_GOOD_TRACK_SRC,
  superior: ARMOR_SUPERIOR_TRACK_SRC,
  pristine: ARMOR_PRISTINE_TRACK_SRC,
};

const ARMOR_XP_OVERLAY_SRC: Record<CardQuality, string> = {
  crude: ARMOR_CRUDE_OVERLAY_SRC,
  plain: ARMOR_PLAIN_OVERLAY_SRC,
  good: ARMOR_GOOD_OVERLAY_SRC,
  superior: ARMOR_SUPERIOR_OVERLAY_SRC,
  pristine: ARMOR_PRISTINE_OVERLAY_SRC,
};

const ARMOR_XP_LAYOUT: Record<
  CardQuality,
  { name: FrameBox; art: FrameBox; rules: FrameBox }
> = {
  crude: ARMOR_CRUDE_LAYOUT,
  plain: ARMOR_PLAIN_LAYOUT,
  good: ARMOR_GOOD_LAYOUT,
  superior: ARMOR_SUPERIOR_LAYOUT,
  pristine: ARMOR_LAYOUT,
};

const ARMOR_XP_RING_BY_QUALITY: Record<
  CardQuality,
  { cx: number; cy: number; outer: number }
> = {
  crude: ARMOR_CRUDE_XP_RING,
  plain: ARMOR_PLAIN_XP_RING,
  good: ARMOR_GOOD_XP_RING,
  superior: ARMOR_SUPERIOR_XP_RING,
  pristine: ARMOR_XP_RING,
};

const ARMOR_XP_WELL_BY_QUALITY: Record<CardQuality, { cx: number; cy: number }> = {
  crude: ARMOR_CRUDE_XP_WELL,
  plain: ARMOR_PLAIN_XP_WELL,
  good: ARMOR_GOOD_XP_WELL,
  superior: ARMOR_SUPERIOR_XP_WELL,
  pristine: ARMOR_XP_WELL,
};

export type ArmorHardware = "xp" | "static";

export function isArmorStatic(hardware?: ArmorHardware): boolean {
  return hardware === "static";
}

export function isArmorSeries(seriesId: string): boolean {
  return seriesId === ARMOR_SERIES_ID;
}

export function hasArmorXpFrame(_quality: CardQuality): boolean {
  return true;
}

export function armorXpFrameSrc(quality: CardQuality): string {
  return ARMOR_XP_FRAME_SRC[quality];
}

export function armorXpPaperSrc(quality: CardQuality): string {
  return ARMOR_XP_PAPER_SRC[quality];
}

export function armorXpTrackSrc(quality: CardQuality): string {
  return ARMOR_XP_TRACK_SRC[quality];
}

export function armorXpOverlaySrc(quality: CardQuality): string {
  return ARMOR_XP_OVERLAY_SRC[quality];
}

export function armorXpLayout(quality: CardQuality) {
  return ARMOR_XP_LAYOUT[quality];
}

export function armorXpRing(quality: CardQuality) {
  return ARMOR_XP_RING_BY_QUALITY[quality];
}

export function armorXpWell(quality: CardQuality) {
  return ARMOR_XP_WELL_BY_QUALITY[quality];
}
