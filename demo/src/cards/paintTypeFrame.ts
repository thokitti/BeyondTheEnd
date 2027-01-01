import { beginFace } from "./faceCanvas";
import { ensureCardFonts } from "./cardFonts";
import { loadImage } from "../images";
import { paperSrc, type CardQuality } from "../cardFrame";
import {
  CARD_FONTS,
  CARD_INK,
  FRAME_FACE,
  FRAME_NAME_BOX,
} from "../locationData";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;
const FONT_DISPLAY = `"${CARD_FONTS.display}", sans-serif`;

/** Type-frame face for Character / Item / Event / Blueprint (gallery chrome). */
export async function paintTypeFrameFace(
  label: string,
  frameSrc: string,
  quality: CardQuality = "plain",
): Promise<HTMLCanvasElement> {
  const { canvas, ctx } = beginFace();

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
