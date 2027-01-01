import { CARD_FONTS } from "../locationData";

const FONT_BODY = `"${CARD_FONTS.body}", sans-serif`;

export const LEVEL_BADGE_SRC = "/art/ui/level-badge.png";
export const LEVEL_XP_RING_SRC = "/art/ui/level-xp-ring.png";
export const LEVEL_XP_WRAP_SRC = "/art/ui/level-xp-wrap.png";

export const CRUDE_XP_FRAME_SRC = "/art/frame/character-crude-xp-frame-punched.png";
export const CRUDE_XP_TRACK_SRC = "/art/frame/character-crude-xp-track.png";
export const CRUDE_XP_OVERLAY_SRC = "/art/frame/character-crude-xp-overlay.png";

/** Baked XP groove on the crude character frame. */
export const CRUDE_XP_RING = { cx: 666, cy: 108, outer: 70.5 };
export const CRUDE_XP_WELL = { cx: 666.5, cy: 109 };
export const CRUDE_XP_NAME_BOX = {
  left: 65,
  top: 73,
  right: 599,
  bottom: 168,
};

/** Cyan ring sits in the wrap channel, with metal outside and inside it. */
const XP_RING_SCALE = 0.78;
const XP_WELL_SCALE = 0.55;

export type LevelArt = {
  badge: HTMLImageElement;
  ring: HTMLImageElement;
  wrap: HTMLImageElement;
};

export type CrudeXpArt = {
  frame: HTMLImageElement;
  track: HTMLImageElement;
  overlay: HTMLImageElement;
};

const imageCache = new Map<string, HTMLImageElement>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const hit = imageCache.get(src);
  if (hit?.complete && hit.naturalWidth > 0) return Promise.resolve(hit);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
    imageCache.set(src, img);
  });
}

export async function loadLevelArt(): Promise<LevelArt> {
  const [badge, ring, wrap] = await Promise.all([
    loadImage(LEVEL_BADGE_SRC),
    loadImage(LEVEL_XP_RING_SRC),
    loadImage(LEVEL_XP_WRAP_SRC),
  ]);
  return { badge, ring, wrap };
}

export async function loadCrudeXpArt(): Promise<CrudeXpArt> {
  const [frame, track, overlay] = await Promise.all([
    loadImage(CRUDE_XP_FRAME_SRC),
    loadImage(CRUDE_XP_TRACK_SRC),
    loadImage(CRUDE_XP_OVERLAY_SRC),
  ]);
  return { frame, track, overlay };
}

function boxCenter(box: {
  left: number;
  top: number;
  right: number;
  bottom: number;
}): { cx: number; cy: number; size: number } {
  return {
    cx: (box.left + box.right) / 2,
    cy: (box.top + box.bottom) / 2,
    size: Math.min(box.right - box.left, box.bottom - box.top),
  };
}

function paintLevelNumeral(
  ctx: CanvasRenderingContext2D,
  level: number,
  cx: number,
  cy: number,
  size: number,
): void {
  const text = String(level);
  const fontSize = size * (text.length > 1 ? 0.34 : 0.42);
  ctx.font = `700 ${fontSize}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.letterSpacing = "0px";
  ctx.fillStyle = "rgba(18, 14, 10, 0.55)";
  ctx.fillText(text, cx, cy + Math.max(1, fontSize / 14));
  ctx.fillStyle = "#f4efe4";
  ctx.fillText(text, cx, cy);
}

/** Blueprint ink — type blue, readable on whitepaper. */
export const BLUEPRINT_LEVEL_INK = "#2f6f8a";

/** Blue ring and the same numeral size as Location and Item wells. */
export function paintBlueprintLevel(
  ctx: CanvasRenderingContext2D,
  level: number,
  well: { cx: number; cy: number; r: number },
): void {
  const text = String(level);
  const fontSize = ironManWellLevelFontSize(level);
  ctx.save();
  ctx.beginPath();
  ctx.arc(well.cx, well.cy, well.r - 4, 0, Math.PI * 2);
  ctx.strokeStyle = BLUEPRINT_LEVEL_INK;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.font = `700 ${fontSize}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.letterSpacing = "0px";
  const metrics = ctx.measureText(text);
  const x =
    well.cx + (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2;
  const y =
    well.cy +
    (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  ctx.fillStyle = BLUEPRINT_LEVEL_INK;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Shared metal level marker for every non-character card. */
export function paintCardLevel(
  ctx: CanvasRenderingContext2D,
  level: number,
  box: { left: number; top: number; right: number; bottom: number },
  badge: HTMLImageElement,
): void {
  const { cx, cy, size } = boxCenter(box);
  ctx.save();
  ctx.drawImage(badge, cx - size / 2, cy - size / 2, size, size);
  paintLevelNumeral(ctx, level, cx, cy + size * 0.02, size);
  ctx.restore();
}

/**
 * Character marker: metal housing wrapped around a cyan XP ring.
 * The ring fills clockwise from the top as xpProgress goes 0 → 1.
 */
export function paintCharacterLevel(
  ctx: CanvasRenderingContext2D,
  level: number,
  xpProgress: number,
  box: { left: number; top: number; right: number; bottom: number },
  art: LevelArt,
): void {
  const { cx, cy, size } = boxCenter(box);
  const progress = Math.max(0, Math.min(1, xpProgress));
  const ringSize = size * XP_RING_SCALE;
  const wellSize = size * XP_WELL_SCALE;
  const start = -Math.PI / 2;

  ctx.save();
  ctx.drawImage(art.wrap, cx - size / 2, cy - size / 2, size, size);

  ctx.filter = "brightness(0.38) saturate(0.15)";
  ctx.drawImage(
    art.ring,
    cx - ringSize / 2,
    cy - ringSize / 2,
    ringSize,
    ringSize,
  );
  ctx.filter = "none";

  if (progress > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, ringSize / 2 + 1, start, start + progress * Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(
      art.ring,
      cx - ringSize / 2,
      cy - ringSize / 2,
      ringSize,
      ringSize,
    );
    ctx.restore();
  }

  paintLevelNumeral(ctx, level, cx, cy + wellSize * 0.02, wellSize);
  ctx.restore();
}

/** Groove plate under the punched crude lips, so empty XP still reads as metal. */
export function paintCrudeXpTrack(
  ctx: CanvasRenderingContext2D,
  art: CrudeXpArt,
): void {
  ctx.drawImage(art.track, 0, 0);
}

/**
 * Mid-width segmented cyan under the crude lips.
 * Fill is a radial clip clockwise from the top.
 */
export function paintCrudeXpFill(
  ctx: CanvasRenderingContext2D,
  xpProgress: number,
  overlay: HTMLImageElement,
): void {
  const progress = Math.max(0, Math.min(1, xpProgress));
  if (progress <= 0) return;
  const { cx, cy, outer } = CRUDE_XP_RING;
  const start = -Math.PI / 2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, outer + 1.2, start, start + progress * Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(overlay, 0, 0);
  ctx.restore();
}

/** 768-wide face sizes for Iron Man well numerals. Two digits step down so they stay in the ring. */
export const IRON_MAN_WELL_LEVEL_PX = 80;
export const IRON_MAN_WELL_LEVEL_WIDE_PX = 68;

export function ironManWellLevelFontSize(level: number): number {
  return String(Math.abs(level)).length > 1
    ? IRON_MAN_WELL_LEVEL_WIDE_PX
    : IRON_MAN_WELL_LEVEL_PX;
}

/** Runtime level numeral in a punched XP well. */
export function paintXpWellLevel(
  ctx: CanvasRenderingContext2D,
  level: number,
  well: { cx: number; cy: number },
  fontSize = ironManWellLevelFontSize(level),
): void {
  const text = String(level);
  const { cx, cy } = well;
  ctx.save();
  ctx.font = `700 ${fontSize}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.letterSpacing = "0px";
  const metrics = ctx.measureText(text);
  // A lone 1 carries its weight in the stem, so exact centering looks too far right.
  const optical = text === "1" ? fontSize * 0.07 : 0;
  const x =
    cx + (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2 - optical;
  const y =
    cy + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  ctx.fillStyle = "rgba(18, 14, 10, 0.55)";
  ctx.fillText(text, x, y + 2);
  ctx.fillStyle = "#f4efe4";
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Runtime level numeral in the crude XP well. */
export function paintCrudeXpLevel(
  ctx: CanvasRenderingContext2D,
  level: number,
): void {
  paintXpWellLevel(ctx, level, CRUDE_XP_WELL, 48);
}
