import { beginFace } from "./faceCanvas";
import { ensureCardFonts } from "./cardFonts";
import { loadImage } from "../images";
import { FRAME_FACE } from "../cardFrame";
import {
  layoutForSeries,
  seriesById,
  templatePaperSrc,
  whitepaperCornerSrcs,
  whitepaperPaperSrc,
} from "../cardLibrary";
import {
  ARMOR_PRISTINE_TRACK_SRC,
  isArmorSeries,
} from "../armorFrame";
import { CARD_FONTS, CARD_INK } from "../locationData";
import type { TemplateCard } from "../templateData";
import { paintCardTitle } from "./paintCardTitle";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;
const cq = (n: number) => (FACE_W * n) / 100;
const FONT_BODY = `"${CARD_FONTS.body}", sans-serif`;

/** Paint a template face: layered standard set, paper-face, or whitepaper corners. */
export async function paintTemplateFace(
  card: TemplateCard,
  canvas?: HTMLCanvasElement,
): Promise<HTMLCanvasElement> {
  const { canvas: c, ctx } = beginFace(canvas);

  const series = seriesById(card.seriesId);
  const layout = layoutForSeries(series, card.quality);

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  if (card.compose === "standard") {
    const paper = await loadImage(templatePaperSrc(series, card.quality));
    const frame = await loadImage(card.frameSrc);
    await ensureCardFonts();
    ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
    if (isArmorSeries(series.id)) {
      const track = await loadImage(ARMOR_PRISTINE_TRACK_SRC);
      ctx.drawImage(track, 0, 0, FACE_W, FACE_H);
    }
    ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
  } else if (card.compose === "paper-corners") {
    const paper = await loadImage(whitepaperPaperSrc());
    await ensureCardFonts();
    ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
    for (const src of whitepaperCornerSrcs(card.quality)) {
      const corner = await loadImage(src);
      ctx.drawImage(corner, 0, 0, FACE_W, FACE_H);
    }
  } else {
    const frame = await loadImage(card.frameSrc);
    await ensureCardFonts();
    ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
  }

  const nameSize = cq(7.4);
  const nameCx = (layout.name.left + layout.name.right) / 2;
  const nameCy = (layout.name.top + layout.name.bottom) / 2;
  const lightInk =
    card.seriesId === "blueprint.cyanotype" ||
    card.seriesId === "blueprint.found" ||
    card.seriesId === "blueprint.soft";
  paintCardTitle(
    ctx,
    card.cardLabel,
    nameCx,
    nameCy,
    layout.name.right - layout.name.left,
    nameSize,
    lightInk ? "#e8f2f6" : undefined,
  );

  const rulesCx = (layout.rules.left + layout.rules.right) / 2;
  const rulesMid = (layout.rules.top + layout.rules.bottom) / 2;
  const rulesGap = cq(5.4);
  ctx.fillStyle = lightInk ? "#d5e6ee" : CARD_INK.theme;
  ctx.font = `700 ${cq(4.4)}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(card.qualityLabel, rulesCx, rulesMid - rulesGap / 2);
  ctx.font = `600 ${cq(3.8)}px ${FONT_BODY}`;
  ctx.fillText(card.seriesName, rulesCx, rulesMid + rulesGap / 2);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return c;
}
