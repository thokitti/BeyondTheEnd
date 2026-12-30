import {
  whitepaperCornerSrcs,
  whitepaperPaperSrc,
} from "../cardLibrary";
import {
  BLUEPRINT_FLAVOUR_BOX,
  BLUEPRINT_GOODS_BOX,
  BLUEPRINT_KIND_BOX,
  BLUEPRINT_LEVEL_WELL,
  BLUEPRINT_NAME_BOX,
  BLUEPRINT_USES_BOX,
  CARD_RULE_ICON_CQW,
  blueprintGoodIconSrc,
  blueprintPlateBox,
  blueprintUsesText,
  type BlueprintCard,
} from "../blueprintData";
import { CARD_FONTS, CARD_INK } from "../locationData";
import { BLUEPRINT_LEVEL_INK, paintBlueprintLevel } from "./paintCardLevel";
import { fitCardTitleSize, paintCardTitle } from "./paintCardTitle";
import {
  FACE_PAINT_SCALE,
  bleedTransparentRgb,
  ensureCardFonts,
} from "./paintLocationFace";
import { FRAME_FACE } from "../cardFrame";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;
const cq = (n: number) => (FACE_W * n) / 100;
const FONT_BODY = `"${CARD_FONTS.body}", sans-serif`;
const GOODS_READY = "#2f7a3a";
const PLATE_FADE = 18;

export type BlueprintFacePaintOpts = {
  goodsHave?: Readonly<Record<string, number>>;
};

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

function paintPlateCover(
  ctx: CanvasRenderingContext2D,
  plate: HTMLImageElement,
  box: { left: number; top: number; right: number; bottom: number },
): void {
  const aw = box.right - box.left;
  const ah = box.bottom - box.top;
  const scale = Math.max(aw / plate.naturalWidth, ah / plate.naturalHeight);
  const sw = aw / scale;
  const sh = ah / scale;
  const sx = (plate.naturalWidth - sw) / 2;
  const sy = (plate.naturalHeight - sh) / 2;
  const fade = Math.min(PLATE_FADE, aw / 4, ah / 4);
  const plateCanvas = document.createElement("canvas");
  plateCanvas.width = Math.max(1, Math.round(aw * FACE_PAINT_SCALE));
  plateCanvas.height = Math.max(1, Math.round(ah * FACE_PAINT_SCALE));
  const plateCtx = plateCanvas.getContext("2d");
  if (!plateCtx) throw new Error("2D canvas context unavailable");
  plateCtx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  plateCtx.imageSmoothingEnabled = true;
  plateCtx.imageSmoothingQuality = "high";
  plateCtx.drawImage(plate, sx, sy, sw, sh, 0, 0, aw, ah);
  plateCtx.globalCompositeOperation = "destination-in";
  const horizontal = plateCtx.createLinearGradient(0, 0, aw, 0);
  horizontal.addColorStop(0, "rgba(0,0,0,0)");
  horizontal.addColorStop(fade / aw, "rgba(0,0,0,1)");
  horizontal.addColorStop(1 - fade / aw, "rgba(0,0,0,1)");
  horizontal.addColorStop(1, "rgba(0,0,0,0)");
  plateCtx.fillStyle = horizontal;
  plateCtx.fillRect(0, 0, aw, ah);
  const vertical = plateCtx.createLinearGradient(0, 0, 0, ah);
  vertical.addColorStop(0, "rgba(0,0,0,0)");
  vertical.addColorStop(fade / ah, "rgba(0,0,0,1)");
  vertical.addColorStop(1 - fade / ah, "rgba(0,0,0,1)");
  vertical.addColorStop(1, "rgba(0,0,0,0)");
  plateCtx.fillStyle = vertical;
  plateCtx.fillRect(0, 0, aw, ah);
  ctx.drawImage(plateCanvas, box.left, box.top, aw, ah);
}

function paintCenteredLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: { left: number; top: number; right: number; bottom: number },
  size: number,
): void {
  const cx = (box.left + box.right) / 2;
  const maxWidth = box.right - box.left;
  ctx.font = `700 ${size}px ${FONT_BODY}`;
  const lines = wrapText(ctx, text, maxWidth);
  const lineH = size * 1.2;
  const blockH = (lines.length - 1) * lineH;
  const startY = (box.top + box.bottom) / 2 - blockH / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i]!, cx, startY + i * lineH, maxWidth);
  }
}

function paintGoodsRow(
  ctx: CanvasRenderingContext2D,
  card: BlueprintCard,
  icons: Map<string, HTMLImageElement>,
  goodsHave: Readonly<Record<string, number>>,
): void {
  const cx = (BLUEPRINT_GOODS_BOX.left + BLUEPRINT_GOODS_BOX.right) / 2;
  const iconSize = cq(CARD_RULE_ICON_CQW);
  const numSize = cq(4.8);
  const gap = cq(7.2);
  const labels = card.goods.map((good) => {
    const have = goodsHave[good.itemId] ?? 0;
    return `${have} (${good.count})`;
  });
  ctx.font = `700 ${numSize}px ${FONT_BODY}`;
  const widths = labels.map((label) =>
    Math.max(iconSize, ctx.measureText(label).width),
  );
  const total =
    widths.reduce((sum, width) => sum + width, 0) + gap * (card.goods.length - 1);
  let x = cx - total / 2;
  const iconTop = BLUEPRINT_GOODS_BOX.top + cq(1.2);
  card.goods.forEach((good, index) => {
    const width = widths[index]!;
    const icon = icons.get(good.itemId);
    if (icon) {
      const scale = Math.min(
        iconSize / icon.naturalWidth,
        iconSize / icon.naturalHeight,
      );
      const w = icon.naturalWidth * scale;
      const h = icon.naturalHeight * scale;
      ctx.drawImage(
        icon,
        x + (width - w) / 2,
        iconTop + (iconSize - h) / 2,
        w,
        h,
      );
    }
    const have = goodsHave[good.itemId] ?? 0;
    const ready = have >= good.count;
    ctx.fillStyle = ready ? GOODS_READY : CARD_INK.theme;
    ctx.font = `700 ${numSize}px ${FONT_BODY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(labels[index]!, x + width / 2, iconTop + iconSize + cq(3.6));
    x += width + gap;
  });
}

/** Paint a Blueprint face: whitepaper sheet, quality corners, name, plan rules. */
export async function paintBlueprintFace(
  card: BlueprintCard,
  canvas?: HTMLCanvasElement,
  opts?: BlueprintFacePaintOpts,
): Promise<HTMLCanvasElement> {
  const c = canvas ?? document.createElement("canvas");
  c.width = FACE_W * FACE_PAINT_SCALE;
  c.height = FACE_H * FACE_PAINT_SCALE;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const cornerSrcs = whitepaperCornerSrcs(card.quality);
  const iconSrcs = card.goods.map((good) => blueprintGoodIconSrc(good));
  const [, paper, plate, ...rest] = await Promise.all([
    ensureCardFonts(),
    loadImage(whitepaperPaperSrc()),
    card.plateSrc ? loadImage(card.plateSrc) : Promise.resolve(null),
    ...cornerSrcs.map((src) => loadImage(src)),
    ...iconSrcs.map((src) => loadImage(src)),
  ]);
  const corners = rest.slice(0, cornerSrcs.length);
  const icons = new Map(
    card.goods.map((good, index) => [
      good.itemId,
      rest[cornerSrcs.length + index]!,
    ]),
  );

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
  if (plate) paintPlateCover(ctx, plate, blueprintPlateBox(card));
  for (const corner of corners) {
    ctx.drawImage(corner, 0, 0, FACE_W, FACE_H);
  }

  const nameMax = BLUEPRINT_NAME_BOX.right - BLUEPRINT_NAME_BOX.left;
  const nameSize = fitCardTitleSize(ctx, card.cardLabel, nameMax, cq(7.4));
  const nameCx = (BLUEPRINT_NAME_BOX.left + BLUEPRINT_NAME_BOX.right) / 2;
  const nameCy = (BLUEPRINT_NAME_BOX.top + BLUEPRINT_NAME_BOX.bottom) / 2;
  paintCardTitle(ctx, card.cardLabel, nameCx, nameCy, nameMax, nameSize);
  paintBlueprintLevel(ctx, card.level, BLUEPRINT_LEVEL_WELL);

  const kindCx = (BLUEPRINT_KIND_BOX.left + BLUEPRINT_KIND_BOX.right) / 2;
  const kindCy = (BLUEPRINT_KIND_BOX.top + BLUEPRINT_KIND_BOX.bottom) / 2;
  ctx.fillStyle = BLUEPRINT_LEVEL_INK;
  ctx.font = `700 ${cq(5.8)}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.letterSpacing = `${cq(0.16)}px`;
  ctx.fillText("blueprint", kindCx, kindCy);
  ctx.letterSpacing = "0px";

  if (card.flavour) {
    ctx.fillStyle = CARD_INK.theme;
    paintCenteredLines(ctx, card.flavour, BLUEPRINT_FLAVOUR_BOX, cq(5.2));
  }

  if (card.goods.length > 0) {
    paintGoodsRow(ctx, card, icons, opts?.goodsHave ?? {});
  } else {
    ctx.fillStyle = CARD_INK.theme;
    paintCenteredLines(ctx, card.rules, BLUEPRINT_GOODS_BOX, cq(4.8));
  }

  ctx.fillStyle = CARD_INK.theme;
  paintCenteredLines(ctx, blueprintUsesText(card), BLUEPRINT_USES_BOX, cq(4.4));

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}
