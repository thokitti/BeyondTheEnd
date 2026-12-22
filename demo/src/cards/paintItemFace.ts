import {
  CARD_FONTS,
  CARD_INK,
  FRAME_FACE,
} from "../locationData";
import {
  QUALITY_ART_BOX,
  QUALITY_NAME_BOX,
  QUALITY_RULES_BOX,
  type WeaponItem,
} from "../itemData";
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

/** Paint an Item face: plate in the window, quality frame, name, quality readout. */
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

  const [, frame, plate] = await Promise.all([
    ensureCardFonts(),
    loadImage(item.frameSrc),
    loadImage(item.plateSrc),
  ]);

  ctx.clearRect(0, 0, FACE_W, FACE_H);

  const aw = QUALITY_ART_BOX.right - QUALITY_ART_BOX.left;
  const ah = QUALITY_ART_BOX.bottom - QUALITY_ART_BOX.top;
  const scale = Math.max(aw / plate.naturalWidth, ah / plate.naturalHeight);
  const sw = aw / scale;
  const sh = ah / scale;
  const sx = (plate.naturalWidth - sw) / 2;
  const sy = (plate.naturalHeight - sh) / 2;
  const ax = QUALITY_ART_BOX.left;
  const ay = QUALITY_ART_BOX.top;
  ctx.save();
  ctx.beginPath();
  ctx.rect(ax, ay, aw, ah);
  ctx.clip();
  ctx.drawImage(plate, sx, sy, sw, sh, ax, ay, aw, ah);
  ctx.restore();

  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);

  const nameSize = cq(5.6);
  const nameCx = (QUALITY_NAME_BOX.left + QUALITY_NAME_BOX.right) / 2;
  const nameCy =
    (QUALITY_NAME_BOX.top + QUALITY_NAME_BOX.bottom) / 2 + nameSize * 0.08;
  ctx.fillStyle = CARD_INK.title;
  ctx.font = `400 ${nameSize}px ${FONT_DISPLAY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    item.cardLabel,
    nameCx,
    nameCy,
    QUALITY_NAME_BOX.right - QUALITY_NAME_BOX.left,
  );

  const rulesCx = (QUALITY_RULES_BOX.left + QUALITY_RULES_BOX.right) / 2;
  ctx.fillStyle = CARD_INK.theme;
  ctx.font = `700 ${cq(4.4)}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(item.qualityLabel, rulesCx, QUALITY_RULES_BOX.top + 36);
  ctx.font = `600 ${cq(3.8)}px ${FONT_BODY}`;
  ctx.fillText(item.slotLabel, rulesCx, QUALITY_RULES_BOX.top + 78);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}
