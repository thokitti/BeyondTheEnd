import { FRAME_FACE, paperSrc } from "../cardFrame";
import { layoutForSeries, seriesById } from "../cardLibrary";
import { CARD_FONTS, CARD_INK } from "../locationData";
import type { TemplateCard } from "../templateData";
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

/** Paint a template face: layered standard set, or a paper-face series. */
export async function paintTemplateFace(
  card: TemplateCard,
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

  const series = seriesById(card.seriesId);
  const layout = layoutForSeries(series);
  const frame = await loadImage(card.frameSrc);

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  if (card.compose === "standard") {
    const paper = await loadImage(paperSrc(card.quality));
    await ensureCardFonts();
    ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
  } else {
    await ensureCardFonts();
  }
  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);

  const nameSize = cq(7.4);
  const nameCx = (layout.name.left + layout.name.right) / 2;
  const nameCy =
    (layout.name.top + layout.name.bottom) / 2 + nameSize * 0.08;
  const lightInk =
    card.seriesId === "blueprint.cyanotype" ||
    card.seriesId === "blueprint.found" ||
    card.seriesId === "blueprint.soft";
  ctx.fillStyle = lightInk ? "#e8f2f6" : CARD_INK.title;
  ctx.font = `400 ${nameSize}px ${FONT_DISPLAY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    card.cardLabel,
    nameCx,
    nameCy,
    layout.name.right - layout.name.left,
  );

  const rulesCx = (layout.rules.left + layout.rules.right) / 2;
  ctx.fillStyle = lightInk ? "#d5e6ee" : CARD_INK.theme;
  ctx.font = `700 ${cq(4.4)}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(card.qualityLabel, rulesCx, layout.rules.top + 36);
  ctx.font = `600 ${cq(3.8)}px ${FONT_BODY}`;
  ctx.fillText(card.seriesName, rulesCx, layout.rules.top + 78);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}
