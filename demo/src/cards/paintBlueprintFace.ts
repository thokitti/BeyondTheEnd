import { FRAME_FACE, FRAME_LAYOUT, frameSrc, paperSrc } from "../cardFrame";
import type { BlueprintCard } from "../blueprintData";
import { CARD_FONTS, CARD_INK } from "../locationData";
import {
  FACE_PAINT_SCALE,
  bleedTransparentRgb,
  ensureCardFonts,
} from "./paintLocationFace";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;
const cq = (n: number) => (FACE_W * n) / 100;
const FONT_DISPLAY = `"${CARD_FONTS.display}", sans-serif`;
const FONT_BODY = `"${CARD_FONTS.body}", sans-serif`;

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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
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
  return lines.length ? lines : [text];
}

/** Paint a Blueprint face: paper, punched quality frame, name, plan rules. */
export async function paintBlueprintFace(
  card: BlueprintCard,
  canvas?: HTMLCanvasElement,
): Promise<HTMLCanvasElement> {
  const c = canvas ?? document.createElement("canvas");
  c.width = FACE_W * FACE_PAINT_SCALE;
  c.height = FACE_H * FACE_PAINT_SCALE;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const [, frame, paper] = await Promise.all([
    ensureCardFonts(),
    loadImage(frameSrc("blueprint", card.quality)),
    loadImage(paperSrc(card.quality)),
  ]);

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);

  const nameSize = cq(7.4);
  const nameCx = (FRAME_LAYOUT.name.left + FRAME_LAYOUT.name.right) / 2;
  const nameCy =
    (FRAME_LAYOUT.name.top + FRAME_LAYOUT.name.bottom) / 2 + nameSize * 0.08;
  ctx.fillStyle = CARD_INK.title;
  ctx.font = `400 ${nameSize}px ${FONT_DISPLAY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    card.cardLabel,
    nameCx,
    nameCy,
    FRAME_LAYOUT.name.right - FRAME_LAYOUT.name.left,
  );

  const rulesLeft = FRAME_LAYOUT.rules.left;
  const rulesRight = FRAME_LAYOUT.rules.right;
  const rulesCx = (rulesLeft + rulesRight) / 2;
  const rulesMax = rulesRight - rulesLeft;
  ctx.fillStyle = CARD_INK.theme;
  ctx.font = `700 ${cq(4.2)}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = wrapText(ctx, card.rules, rulesMax);
  const lineH = cq(5.4);
  const blockH = (lines.length - 1) * lineH;
  const startY = FRAME_LAYOUT.rules.top + 52 - blockH / 2;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], rulesCx, startY + i * lineH, rulesMax);
  }
  ctx.font = `600 ${cq(3.6)}px ${FONT_BODY}`;
  ctx.fillText("BLUEPRINT", rulesCx, FRAME_LAYOUT.rules.top + 148);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}
