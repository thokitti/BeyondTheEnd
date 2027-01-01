import type { FrameBox } from "./cardFrame";

/** Every painted Location and Item frame shares one layout, on all tiers. */
export const PAINTED_LAYOUT = {
  name: { left: 58, top: 66, right: 592, bottom: 164 },
  art: { left: 53, top: 187, right: 715, bottom: 549 },
  rules: { left: 56, top: 592, right: 712, bottom: 968 },
  theme: { left: 68, top: 604, right: 700, bottom: 749 },
  io: { left: 68, top: 755, right: 700, bottom: 957 },
} as const satisfies Record<string, FrameBox>;
export const PAINTED_WELL = { cx: 668, cy: 102 } as const;
export const PAINTED_BACK_FIELD = {
  left: 56,
  top: 66,
  right: 712,
  bottom: 968,
} as const satisfies FrameBox;
export const PAINTED_PAPER_SRC = "/art/frame/character-side-paper.webp";
/** One unbroken sheet, because the back has a single open field. */
export const PAINTED_BACK_PAPER_SRC = "/art/frame/location-back-paper.webp";
