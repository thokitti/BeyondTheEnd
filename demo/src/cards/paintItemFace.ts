import { FRAME_FACE } from "../cardFrame";
import { itemRulesLines, type ItemCard } from "../itemData";
import {
  seriesStaticFrameSrc,
  seriesStaticLayout,
  seriesStaticPaperSrc,
  seriesStaticWell,
} from "../seriesFrame";
import { cardContentBlockTop, itemContentTopInset } from "./cardTextStyle";
import {
  cardContentSize,
  fitCardTitleSize,
  paintCardContent,
  paintCardTitle,
  wrapCardContent,
} from "./paintCardTitle";
import { paintXpWellLevel } from "./paintCardLevel";
import {
  FACE_PAINT_SCALE,
  bleedTransparentRgb,
  ensureCardFonts,
} from "./paintLocationFace";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;
const cq = (n: number) => (FACE_W * n) / 100;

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

/** Paint an Item face: paper, plate in the window, quality frame, name, rules readout. */
export async function paintItemFace(
  item: ItemCard,
  canvas?: HTMLCanvasElement,
  opts?: { labels?: boolean },
): Promise<HTMLCanvasElement> {
  const c = canvas ?? document.createElement("canvas");
  c.width = FACE_W * FACE_PAINT_SCALE;
  c.height = FACE_H * FACE_PAINT_SCALE;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const layout = seriesStaticLayout("item", item.quality);
  const [, frame, paper, plate] = await Promise.all([
    ensureCardFonts(),
    loadImage(seriesStaticFrameSrc("item", item.quality)),
    loadImage(seriesStaticPaperSrc("item", item.quality)),
    loadImage(item.plateSrc),
  ]);

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);

  const aw = layout.art.right - layout.art.left;
  const ah = layout.art.bottom - layout.art.top;
  const scale = Math.max(aw / plate.naturalWidth, ah / plate.naturalHeight);
  const sw = aw / scale;
  const sh = ah / scale;
  const sx = (plate.naturalWidth - sw) / 2;
  const sy = (plate.naturalHeight - sh) / 2;
  const ax = layout.art.left;
  const ay = layout.art.top;
  ctx.save();
  ctx.beginPath();
  ctx.rect(ax, ay, aw, ah);
  ctx.clip();
  ctx.drawImage(plate, sx, sy, sw, sh, ax, ay, aw, ah);
  ctx.restore();

  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);

  if (opts?.labels !== false) {
    const titleRight = layout.name.right;
    const nameCx = (layout.name.left + titleRight) / 2;
    const nameCy = (layout.name.top + layout.name.bottom) / 2;
    const nameMax = titleRight - layout.name.left;
    const nameSize = fitCardTitleSize(ctx, item.cardLabel, nameMax, cq(7.4));
    paintCardTitle(
      ctx,
      item.cardLabel,
      nameCx,
      nameCy,
      nameMax,
      nameSize,
    );
    paintXpWellLevel(ctx, item.level, seriesStaticWell("item", item.quality));

    const contentSize = cardContentSize(FACE_W);
    const rulesCx = (layout.rules.left + layout.rules.right) / 2;
    const rulesMax = layout.rules.right - layout.rules.left;
    const lines = itemRulesLines(item).flatMap((line) =>
      wrapCardContent(ctx, line, rulesMax, contentSize),
    );
    let y = cardContentBlockTop(
      layout.rules,
      lines.length,
      contentSize,
      itemContentTopInset(FACE_W),
    );
    for (const line of lines) {
      if (y + contentSize > layout.rules.bottom) break;
      paintCardContent(ctx, line, rulesCx, y, contentSize, "center");
      y += contentSize;
    }
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}
