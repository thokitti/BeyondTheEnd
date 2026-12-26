import { FRAME_FACE, FRAME_LAYOUT, frameSrc, paperSrc } from "../cardFrame";
import { CARD_FONTS, CARD_INK } from "../locationData";
import { type WeaponItem } from "../itemData";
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

/** Paint an Item face: paper, plate in the window, quality frame, name, quality readout. */
export async function paintItemFace(
  item: WeaponItem,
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

  const [, frame, paper, plate] = await Promise.all([
    ensureCardFonts(),
    loadImage(frameSrc("item", item.quality)),
    loadImage(paperSrc(item.quality)),
    loadImage(item.plateSrc),
  ]);

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);

  const aw = FRAME_LAYOUT.art.right - FRAME_LAYOUT.art.left;
  const ah = FRAME_LAYOUT.art.bottom - FRAME_LAYOUT.art.top;
  const scale = Math.max(aw / plate.naturalWidth, ah / plate.naturalHeight);
  const sw = aw / scale;
  const sh = ah / scale;
  const sx = (plate.naturalWidth - sw) / 2;
  const sy = (plate.naturalHeight - sh) / 2;
  const ax = FRAME_LAYOUT.art.left;
  const ay = FRAME_LAYOUT.art.top;
  ctx.save();
  ctx.beginPath();
  ctx.rect(ax, ay, aw, ah);
  ctx.clip();
  ctx.drawImage(plate, sx, sy, sw, sh, ax, ay, aw, ah);
  ctx.restore();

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
    item.cardLabel,
    nameCx,
    nameCy,
    FRAME_LAYOUT.name.right - FRAME_LAYOUT.name.left,
  );

  const rulesCx = (FRAME_LAYOUT.rules.left + FRAME_LAYOUT.rules.right) / 2;
  ctx.fillStyle = CARD_INK.theme;
  ctx.font = `700 ${cq(4.4)}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(item.qualityLabel, rulesCx, FRAME_LAYOUT.rules.top + 36);
  ctx.font = `600 ${cq(3.8)}px ${FONT_BODY}`;
  ctx.fillText(item.slotLabel, rulesCx, FRAME_LAYOUT.rules.top + 78);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}
