import { CARD_FONTS } from "../locationData";

const FONT_BODY = `"${CARD_FONTS.body}", sans-serif`;
const TITLE_INK = "#4a3420";
const TITLE_LIP = "rgba(255, 248, 230, 0.75)";
const LIGHT_TITLE_LIP = "rgba(12, 28, 36, 0.55)";

export function measureCardTitleWidth(
  ctx: CanvasRenderingContext2D,
  label: string,
  size: number,
): number {
  ctx.font = `700 ${size}px ${FONT_BODY}`;
  ctx.letterSpacing = `${size * 0.05}px`;
  const width = ctx.measureText(label.toUpperCase()).width;
  ctx.letterSpacing = "0px";
  return width;
}

export function fitCardTitleSize(
  ctx: CanvasRenderingContext2D,
  label: string,
  maxWidth: number,
  size: number,
): number {
  let drawSize = size;
  const min = size * 0.58;
  while (
    drawSize > min &&
    measureCardTitleWidth(ctx, label, drawSize) > maxWidth
  ) {
    drawSize -= size * 0.03;
  }
  return Math.max(min, drawSize);
}

/** Name-rail title: Titillium Bold, slot-style tracking, two-tone parchment lip. */
export function paintCardTitle(
  ctx: CanvasRenderingContext2D,
  label: string,
  cx: number,
  cy: number,
  maxWidth: number,
  size: number,
  ink = TITLE_INK,
): void {
  const text = label.toUpperCase();
  const lip = ink === TITLE_INK ? TITLE_LIP : LIGHT_TITLE_LIP;
  const shadow = Math.max(1, size / 11);
  ctx.font = `700 ${size}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.letterSpacing = `${size * 0.05}px`;
  ctx.fillStyle = lip;
  ctx.fillText(text, cx, cy + shadow, maxWidth);
  ctx.fillStyle = ink;
  ctx.fillText(text, cx, cy, maxWidth);
  ctx.letterSpacing = "0px";
}

/** Left heading stamp: Titillium Bold, tracking, cream lip, middle baseline. */
export function paintCardHeading(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  size: number,
  tracking: number,
): void {
  const shadow = Math.max(1, size / 11);
  ctx.font = `700 ${size}px ${FONT_BODY}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.letterSpacing = `${tracking}px`;
  ctx.fillStyle = TITLE_LIP;
  ctx.fillText(label, x, y + shadow);
  ctx.fillStyle = TITLE_INK;
  ctx.fillText(label, x, y);
  ctx.letterSpacing = "0px";
}

/** Body line with the same stamp as titles: Titillium Bold, tracking, cream lip. */
export function paintCardContent(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
): void {
  const shadow = Math.max(1, size / 11);
  ctx.font = `700 ${size}px ${FONT_BODY}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.letterSpacing = `${size * 0.08}px`;
  ctx.fillStyle = TITLE_LIP;
  ctx.fillText(text, x, y + shadow);
  ctx.fillStyle = TITLE_INK;
  ctx.fillText(text, x, y);
  ctx.letterSpacing = "0px";
}
