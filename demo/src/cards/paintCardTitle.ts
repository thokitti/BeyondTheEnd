import { CARD_FONTS } from "../locationData";

const FONT_BODY = `"${CARD_FONTS.body}", sans-serif`;
const TITLE_INK = "#4a3420";
const TITLE_LIP = "rgba(255, 248, 230, 0.75)";
const LIGHT_TITLE_LIP = "rgba(12, 28, 36, 0.55)";

/** Content-band size: 10px on the default mat card (~168px wide). */
export function cardContentSize(faceWidth: number): number {
  return (10 * faceWidth) / 168;
}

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
  align: CanvasTextAlign = "left",
): void {
  const shadow = Math.max(1, size / 11);
  ctx.font = `700 ${size}px ${FONT_BODY}`;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.letterSpacing = `${size * 0.08}px`;
  ctx.fillStyle = TITLE_LIP;
  ctx.fillText(text, x, y + shadow);
  ctx.fillStyle = TITLE_INK;
  ctx.fillText(text, x, y);
  ctx.letterSpacing = "0px";
}

export function wrapCardContent(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  size: number,
): string[] {
  ctx.font = `700 ${size}px ${FONT_BODY}`;
  ctx.letterSpacing = `${size * 0.08}px`;
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  ctx.letterSpacing = "0px";
  return lines.length ? lines : [text];
}
