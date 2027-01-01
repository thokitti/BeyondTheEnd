import type { CardQuality, FrameBox } from "./cardFrame";

/** Iron Man character series. XP, static, and back are filled for every quality. */
export const ARMOR_SERIES_ID = "character.armor" as const;
export const IRON_MAN_SERIES_NAME = "Iron Man green";

export const ARMOR_PRISTINE_FRAME_SRC =
  "/art/frame/character-armor-pristine-xp-cut.webp";
export const ARMOR_PRISTINE_PAPER_SRC =
  "/art/frame/character-armor-pristine-paper.webp";
export const ARMOR_PRISTINE_TRACK_SRC =
  "/art/frame/character-armor-pristine-xp-track.webp";
export const ARMOR_PRISTINE_OVERLAY_SRC =
  "/art/frame/character-armor-pristine-xp-overlay.webp";

export const ARMOR_PRISTINE_STATIC_FRAME_SRC =
  "/art/frame/character-armor-pristine-static.webp";
export const ARMOR_PRISTINE_STATIC_PAPER_SRC =
  "/art/frame/character-armor-pristine-static-paper.webp";

export const ARMOR_PRISTINE_BACK_FRAME_SRC =
  "/art/frame/character-armor-pristine-back.webp";
export const ARMOR_PRISTINE_BACK_PAPER_SRC =
  "/art/frame/character-armor-pristine-back-paper.webp";

export const ARMOR_CRUDE_FRAME_SRC =
  "/art/frame/character-armor-crude-xp-cut.webp";
export const ARMOR_CRUDE_PAPER_SRC =
  "/art/frame/character-armor-crude-paper.webp";
export const ARMOR_CRUDE_TRACK_SRC =
  "/art/frame/character-armor-crude-xp-track.webp";
export const ARMOR_CRUDE_OVERLAY_SRC =
  "/art/frame/character-armor-crude-xp-overlay.webp";

export const ARMOR_PLAIN_FRAME_SRC =
  "/art/frame/character-armor-plain-xp-cut.webp";
export const ARMOR_PLAIN_PAPER_SRC =
  "/art/frame/character-armor-plain-paper.webp";
export const ARMOR_PLAIN_TRACK_SRC =
  "/art/frame/character-armor-plain-xp-track.webp";
export const ARMOR_PLAIN_OVERLAY_SRC =
  "/art/frame/character-armor-plain-xp-overlay.webp";

export const ARMOR_GOOD_FRAME_SRC =
  "/art/frame/character-armor-good-xp-cut.webp";
export const ARMOR_GOOD_PAPER_SRC =
  "/art/frame/character-armor-good-paper.webp";
export const ARMOR_GOOD_TRACK_SRC =
  "/art/frame/character-armor-good-xp-track.webp";
export const ARMOR_GOOD_OVERLAY_SRC =
  "/art/frame/character-armor-good-xp-overlay.webp";

export const ARMOR_SUPERIOR_FRAME_SRC =
  "/art/frame/character-armor-superior-xp-cut.webp";
export const ARMOR_SUPERIOR_PAPER_SRC =
  "/art/frame/character-armor-superior-paper.webp";
export const ARMOR_SUPERIOR_TRACK_SRC =
  "/art/frame/character-armor-superior-xp-track.webp";
export const ARMOR_SUPERIOR_OVERLAY_SRC =
  "/art/frame/character-armor-superior-xp-overlay.webp";

export const ARMOR_CRUDE_STATIC_FRAME_SRC =
  "/art/frame/character-armor-crude-static.webp";
export const ARMOR_CRUDE_STATIC_PAPER_SRC =
  "/art/frame/character-armor-crude-static-paper.webp";
export const ARMOR_PLAIN_STATIC_FRAME_SRC =
  "/art/frame/character-armor-plain-static.webp";
export const ARMOR_PLAIN_STATIC_PAPER_SRC =
  "/art/frame/character-armor-plain-static-paper.webp";
export const ARMOR_GOOD_STATIC_FRAME_SRC =
  "/art/frame/character-armor-good-static.webp";
export const ARMOR_GOOD_STATIC_PAPER_SRC =
  "/art/frame/character-armor-good-static-paper.webp";
export const ARMOR_SUPERIOR_STATIC_FRAME_SRC =
  "/art/frame/character-armor-superior-static.webp";
export const ARMOR_SUPERIOR_STATIC_PAPER_SRC =
  "/art/frame/character-armor-superior-static-paper.webp";

export const ARMOR_CRUDE_BACK_FRAME_SRC =
  "/art/frame/character-armor-crude-back.webp";
export const ARMOR_CRUDE_BACK_PAPER_SRC =
  "/art/frame/character-armor-crude-back-paper.webp";
export const ARMOR_PLAIN_BACK_FRAME_SRC =
  "/art/frame/character-armor-plain-back.webp";
export const ARMOR_PLAIN_BACK_PAPER_SRC =
  "/art/frame/character-armor-plain-back-paper.webp";
export const ARMOR_GOOD_BACK_FRAME_SRC =
  "/art/frame/character-armor-good-back.webp";
export const ARMOR_GOOD_BACK_PAPER_SRC =
  "/art/frame/character-armor-good-back-paper.webp";
export const ARMOR_SUPERIOR_BACK_FRAME_SRC =
  "/art/frame/character-armor-superior-back.webp";
export const ARMOR_SUPERIOR_BACK_PAPER_SRC =
  "/art/frame/character-armor-superior-back-paper.webp";

/** Measured on the 768×1024 master after the XP groove cut. */
export const ARMOR_LAYOUT = {
  name: { left: 64, top: 68, right: 548, bottom: 152 },
  art: { left: 50, top: 181, right: 716, bottom: 540 },
  rules: { left: 56, top: 600, right: 710, bottom: 940 },
} as const satisfies Record<string, FrameBox>;

/** Measured on the 768×1024 Crude master after the XP groove cut. */
export const ARMOR_CRUDE_LAYOUT = {
  name: { left: 54, top: 67, right: 552, bottom: 155 },
  art: { left: 46, top: 186, right: 704, bottom: 541 },
  rules: { left: 48, top: 592, right: 700, bottom: 959 },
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

/** Measured on the 768×1024 Pristine static plaque master. */
export const ARMOR_STATIC_LAYOUT = {
  name: { left: 62, top: 67, right: 560, bottom: 149 },
  art: { left: 50, top: 181, right: 716, bottom: 540 },
  rules: { left: 56, top: 590, right: 711, bottom: 963 },
} as const satisfies Record<string, FrameBox>;

export const ARMOR_CRUDE_STATIC_LAYOUT = {
  name: { left: 54, top: 66, right: 559, bottom: 155 },
  art: { left: 46, top: 185, right: 705, bottom: 542 },
  rules: { left: 48, top: 591, right: 701, bottom: 960 },
} as const satisfies Record<string, FrameBox>;

export const ARMOR_PLAIN_STATIC_LAYOUT = {
  name: { left: 59, top: 66, right: 560, bottom: 155 },
  art: { left: 46, top: 182, right: 720, bottom: 544 },
  rules: { left: 54, top: 592, right: 712, bottom: 961 },
} as const satisfies Record<string, FrameBox>;

export const ARMOR_GOOD_STATIC_LAYOUT = {
  name: { left: 59, top: 72, right: 560, bottom: 161 },
  art: { left: 46, top: 183, right: 720, bottom: 547 },
  rules: { left: 54, top: 590, right: 712, bottom: 964 },
} as const satisfies Record<string, FrameBox>;

export const ARMOR_SUPERIOR_STATIC_LAYOUT = {
  name: { left: 62, top: 67, right: 560, bottom: 151 },
  art: { left: 47, top: 177, right: 721, bottom: 544 },
  rules: { left: 56, top: 589, right: 712, bottom: 965 },
} as const satisfies Record<string, FrameBox>;

/** Measured interior of the 768×1024 Pristine backside master, inset for skill text. */
export const ARMOR_BACK_FIELD = {
  left: 53,
  top: 63,
  right: 714,
  bottom: 966,
} as const satisfies FrameBox;

export const ARMOR_CRUDE_BACK_FIELD = {
  left: 49,
  top: 65,
  right: 716,
  bottom: 963,
} as const satisfies FrameBox;

export const ARMOR_PLAIN_BACK_FIELD = {
  left: 51,
  top: 65,
  right: 715,
  bottom: 963,
} as const satisfies FrameBox;

export const ARMOR_GOOD_BACK_FIELD = {
  left: 54,
  top: 73,
  right: 712,
  bottom: 965,
} as const satisfies FrameBox;

export const ARMOR_SUPERIOR_BACK_FIELD = {
  left: 54,
  top: 68,
  right: 713,
  bottom: 965,
} as const satisfies FrameBox;

export const ARMOR_XP_RING = { cx: 668.35, cy: 101.15, outer: 79 };
export const ARMOR_XP_WELL = { cx: 668.35, cy: 101.15 };
export const ARMOR_CRUDE_XP_RING = { cx: 660.49, cy: 101.56, outer: 82.1 };
export const ARMOR_CRUDE_XP_WELL = { cx: 660.49, cy: 101.56 };
export const ARMOR_PLAIN_XP_RING = { cx: 667.78, cy: 101.8, outer: 77.6 };
export const ARMOR_PLAIN_XP_WELL = { cx: 667.78, cy: 101.8 };
export const ARMOR_GOOD_XP_RING = { cx: 665.47, cy: 106.73, outer: 78.2 };
export const ARMOR_GOOD_XP_WELL = { cx: 665.47, cy: 106.73 };
export const ARMOR_SUPERIOR_XP_RING = { cx: 668.88, cy: 100.58, outer: 77.4 };
export const ARMOR_SUPERIOR_XP_WELL = { cx: 668.88, cy: 100.58 };
export const ARMOR_STATIC_WELL = { cx: 666.62, cy: 105.39 };
export const ARMOR_CRUDE_STATIC_WELL = { cx: 657.88, cy: 103.92 };
export const ARMOR_PLAIN_STATIC_WELL = { cx: 665.42, cy: 105.21 };
export const ARMOR_GOOD_STATIC_WELL = { cx: 662.86, cy: 110.33 };
export const ARMOR_SUPERIOR_STATIC_WELL = { cx: 666.64, cy: 103.02 };

/** Whose side a character is on. The frame shows it. */
export type CharacterSide = "enemy" | "friend" | "neutral";

export const CHARACTER_SIDES: { id: CharacterSide; label: string }[] = [
  { id: "enemy", label: "Enemy" },
  { id: "friend", label: "Friend" },
  { id: "neutral", label: "Neutral" },
];

/** All sides and tiers share one layout. Level is always the XP ring; there is no static plaque. */
const SIDE_LAYOUT = {
  name: { left: 58, top: 66, right: 592, bottom: 164 },
  art: { left: 53, top: 187, right: 715, bottom: 549 },
  rules: { left: 56, top: 592, right: 712, bottom: 968 },
} as const satisfies Record<string, FrameBox>;
const SIDE_BACK_FIELD = { left: 56, top: 66, right: 712, bottom: 968 } as const satisfies FrameBox;
const SIDE_XP_RING = { cx: 668, cy: 102, outer: 66 };

/** Paper and ring groove are shared. The ring light only differs by side. */
const SIDE_PAPER_SRC = "/art/frame/character-side-paper.webp";
const SIDE_TRACK_SRC = "/art/frame/character-side-xp-track.webp";

function sideSrc(side: CharacterSide, quality: CardQuality, part: "xp-cut" | "back"): string {
  return `/art/frame/character-side-${side}-${quality}-${part}.webp`;
}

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

const ARMOR_STATIC_FRAME_SRC: Record<CardQuality, string> = {
  crude: ARMOR_CRUDE_STATIC_FRAME_SRC,
  plain: ARMOR_PLAIN_STATIC_FRAME_SRC,
  good: ARMOR_GOOD_STATIC_FRAME_SRC,
  superior: ARMOR_SUPERIOR_STATIC_FRAME_SRC,
  pristine: ARMOR_PRISTINE_STATIC_FRAME_SRC,
};

const ARMOR_STATIC_PAPER_SRC: Record<CardQuality, string> = {
  crude: ARMOR_CRUDE_STATIC_PAPER_SRC,
  plain: ARMOR_PLAIN_STATIC_PAPER_SRC,
  good: ARMOR_GOOD_STATIC_PAPER_SRC,
  superior: ARMOR_SUPERIOR_STATIC_PAPER_SRC,
  pristine: ARMOR_PRISTINE_STATIC_PAPER_SRC,
};

const ARMOR_STATIC_LAYOUT_BY_QUALITY: Record<
  CardQuality,
  { name: FrameBox; art: FrameBox; rules: FrameBox }
> = {
  crude: ARMOR_CRUDE_STATIC_LAYOUT,
  plain: ARMOR_PLAIN_STATIC_LAYOUT,
  good: ARMOR_GOOD_STATIC_LAYOUT,
  superior: ARMOR_SUPERIOR_STATIC_LAYOUT,
  pristine: ARMOR_STATIC_LAYOUT,
};

const ARMOR_STATIC_WELL_BY_QUALITY: Record<CardQuality, { cx: number; cy: number }> = {
  crude: ARMOR_CRUDE_STATIC_WELL,
  plain: ARMOR_PLAIN_STATIC_WELL,
  good: ARMOR_GOOD_STATIC_WELL,
  superior: ARMOR_SUPERIOR_STATIC_WELL,
  pristine: ARMOR_STATIC_WELL,
};

const ARMOR_BACK_FRAME_SRC: Record<CardQuality, string> = {
  crude: ARMOR_CRUDE_BACK_FRAME_SRC,
  plain: ARMOR_PLAIN_BACK_FRAME_SRC,
  good: ARMOR_GOOD_BACK_FRAME_SRC,
  superior: ARMOR_SUPERIOR_BACK_FRAME_SRC,
  pristine: ARMOR_PRISTINE_BACK_FRAME_SRC,
};

const ARMOR_BACK_PAPER_SRC: Record<CardQuality, string> = {
  crude: ARMOR_CRUDE_BACK_PAPER_SRC,
  plain: ARMOR_PLAIN_BACK_PAPER_SRC,
  good: ARMOR_GOOD_BACK_PAPER_SRC,
  superior: ARMOR_SUPERIOR_BACK_PAPER_SRC,
  pristine: ARMOR_PRISTINE_BACK_PAPER_SRC,
};

const ARMOR_BACK_FIELD_BY_QUALITY: Record<CardQuality, FrameBox> = {
  crude: ARMOR_CRUDE_BACK_FIELD,
  plain: ARMOR_PLAIN_BACK_FIELD,
  good: ARMOR_GOOD_BACK_FIELD,
  superior: ARMOR_SUPERIOR_BACK_FIELD,
  pristine: ARMOR_BACK_FIELD,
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

export function armorXpFrameSrc(quality: CardQuality, side?: CharacterSide): string {
  return side ? sideSrc(side, quality, "xp-cut") : ARMOR_XP_FRAME_SRC[quality];
}

export function armorXpPaperSrc(quality: CardQuality, side?: CharacterSide): string {
  return side ? SIDE_PAPER_SRC : ARMOR_XP_PAPER_SRC[quality];
}

export function armorXpTrackSrc(quality: CardQuality, side?: CharacterSide): string {
  return side ? SIDE_TRACK_SRC : ARMOR_XP_TRACK_SRC[quality];
}

export function armorXpOverlaySrc(quality: CardQuality, side?: CharacterSide): string {
  return side ? `/art/frame/character-side-${side}-xp-overlay.webp` : ARMOR_XP_OVERLAY_SRC[quality];
}

export function armorXpLayout(quality: CardQuality, side?: CharacterSide) {
  return side ? SIDE_LAYOUT : ARMOR_XP_LAYOUT[quality];
}

export function armorXpRing(quality: CardQuality, side?: CharacterSide) {
  return side ? SIDE_XP_RING : ARMOR_XP_RING_BY_QUALITY[quality];
}

export function armorXpWell(quality: CardQuality, side?: CharacterSide) {
  return side ? SIDE_XP_RING : ARMOR_XP_WELL_BY_QUALITY[quality];
}

export function armorStaticFrameSrc(quality: CardQuality): string {
  return ARMOR_STATIC_FRAME_SRC[quality];
}

export function armorStaticPaperSrc(quality: CardQuality): string {
  return ARMOR_STATIC_PAPER_SRC[quality];
}

export function armorStaticLayout(quality: CardQuality) {
  return ARMOR_STATIC_LAYOUT_BY_QUALITY[quality];
}

export function armorStaticWell(quality: CardQuality) {
  return ARMOR_STATIC_WELL_BY_QUALITY[quality];
}

export function armorBackFrameSrc(quality: CardQuality, side?: CharacterSide): string {
  return side ? sideSrc(side, quality, "back") : ARMOR_BACK_FRAME_SRC[quality];
}

export function armorBackPaperSrc(quality: CardQuality, side?: CharacterSide): string {
  return side ? SIDE_PAPER_SRC : ARMOR_BACK_PAPER_SRC[quality];
}

export function armorBackField(quality: CardQuality, side?: CharacterSide) {
  return side ? SIDE_BACK_FIELD : ARMOR_BACK_FIELD_BY_QUALITY[quality];
}
