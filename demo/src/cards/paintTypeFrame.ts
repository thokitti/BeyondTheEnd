import { paperSrc, type CardQuality } from "../cardFrame";
import {
  CARD_FONTS,
  CARD_INK,
  FRAME_FACE,
  FRAME_NAME_BOX,
} from "../locationData";
import { FACE_PAINT_SCALE, ensureCardFonts } from "./paintLocationFace";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;
const FONT_DISPLAY = `"${CARD_FONTS.display}", sans-serif`;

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

/** Type-frame face for Character / Item / Event / Blueprint (gallery chrome). */
export async function paintTypeFrameFace(
  label: string,
  frameSrc: string,
  quality: CardQuality = "plain",
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = FACE_W * FACE_PAINT_SCALE;
  canvas.height = FACE_H * FACE_PAINT_SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const [, frame, paper] = await Promise.all([
    ensureCardFonts(),
    loadImage(frameSrc),
    loadImage(paperSrc(quality)),
  ]);

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);

  const box = FRAME_NAME_BOX;
  const cx = (box.left + box.right) / 2;
  const cy = (box.top + box.bottom) / 2;
  ctx.fillStyle = CARD_INK.title;
  ctx.font = `72px ${FONT_DISPLAY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label.toUpperCase(), cx, cy, box.right - box.left - 16);

  return canvas;
}
