import { FRAME_FACE } from "../cardFrame";
import { CARD_FONTS } from "../locationData";
import {
  ammoPackSize,
  ammoRemaining,
  isAmmoItem,
  isWeaponItem,
  itemRulesLines,
  weaponCaption,
  weaponFaceStats,
  type ItemCard,
  type WeaponFaceStat,
} from "../itemData";
import {
  ammoPackRuns,
  paintAmmoRuns,
  weaponAmmoRuns,
} from "./ammoEmptyInk";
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

/** Paint an Item face: paper, plate in the window, quality frame, name, rules readout. */
export async function paintItemFace(
  item: ItemCard,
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

  const layout = seriesStaticLayout("item", item.quality);
  const [, frame, paper, plate] = await Promise.all([
    ensureCardFonts(),
    loadImage(seriesStaticFrameSrc("item", item.quality)),
    loadImage(seriesStaticPaperSrc("item", item.quality)),
    loadImage(item.plateSrc),
  ]);

  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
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

  if (isWeaponItem(item)) {
    await paintWeaponRules(ctx, item, layout.rules);
  } else {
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
      if (isAmmoItem(item) && ammoRemaining(item) === 0) {
        paintAmmoRuns(
          ctx,
          ammoPackRuns(0, ammoPackSize(item)),
          rulesCx,
          y,
          contentSize,
          `${contentSize * 0.08}px`,
          "top",
        );
      } else {
        paintCardContent(ctx, line, rulesCx, y, contentSize, "center");
      }
      y += contentSize;
    }
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}

/** Caption and icon-column positions in the rules band. Shared by paint and hover. */
export function weaponRulesLayout(
  ctx: CanvasRenderingContext2D,
  item: ItemCard,
  rules: { left: number; top: number; right: number; bottom: number },
) {
  const stats = weaponFaceStats(item);
  const caption = weaponCaption(item);
  const contentSize = cardContentSize(FACE_W);
  const rulesCx = (rules.left + rules.right) / 2;
  const rulesMax = rules.right - rules.left;
  const captionLines = wrapCardContent(ctx, caption, rulesMax, contentSize);
  const iconGap = cq(0.5);
  let groupGap = cq(stats.length > 2 ? 6.8 : 12.2);
  let iconSize = cq(11.4);
  let numSize = contentSize * 1.18;

  const measureRow = () => {
    ctx.font = `700 ${numSize}px ${FONT_BODY}`;
    ctx.letterSpacing = `${numSize * 0.04}px`;
    const widths = stats.map((stat) =>
      Math.max(iconSize, ctx.measureText(stat.value).width),
    );
    ctx.letterSpacing = "0px";
    return {
      widths,
      total: widths.reduce((sum, w) => sum + w, 0) + groupGap * (stats.length - 1),
    };
  };

  let row = measureRow();
  const rulesH = rules.bottom - rules.top;
  const pad = itemContentTopInset(FACE_W);
  const captionH = captionLines.length * contentSize;
  const blockGap = cq(2.4);
  const availableH = rulesH - pad * 2 - captionH - blockGap;
  while (row.total > rulesMax || iconSize + iconGap + numSize > availableH) {
    if (row.total > rulesMax && groupGap > cq(stats.length > 2 ? 3.2 : 6)) {
      groupGap -= cq(0.4);
    } else if (iconSize > cq(8)) {
      iconSize -= cq(0.4);
    } else if (numSize > contentSize * 0.72) {
      numSize = Math.max(contentSize * 0.72, numSize - contentSize * 0.04);
    } else {
      break;
    }
    row = measureRow();
  }

  const rowH = iconSize + iconGap + numSize;
  const blockH = captionH + blockGap + rowH;
  const captionTop =
    rules.top +
    pad +
    Math.max(0, (rulesH - pad * 2 - blockH) / 2);
  const rowTop = captionTop + captionH + blockGap;
  let x = rulesCx - row.total / 2;
  const columns = stats.map((stat, i) => {
    const left = x;
    const right = left + row.widths[i]!;
    x = right + groupGap;
    return { stat, box: { left, top: rowTop, right, bottom: rowTop + rowH } };
  });
  return {
    captionLines,
    captionTop,
    contentSize,
    rulesCx,
    iconSize,
    iconGap,
    numSize,
    columns,
  };
}

async function paintWeaponRules(
  ctx: CanvasRenderingContext2D,
  item: ItemCard,
  rules: { left: number; top: number; right: number; bottom: number },
): Promise<void> {
  const {
    captionLines,
    captionTop,
    contentSize,
    rulesCx,
    iconSize,
    iconGap,
    numSize,
    columns,
  } = weaponRulesLayout(ctx, item, rules);
  const icons = await Promise.all(
    columns.map(({ stat }) => loadImage(stat.iconSrc)),
  );

  let y = captionTop;
  for (const line of captionLines) {
    paintCardContent(ctx, line, rulesCx, y, contentSize, "center");
    y += contentSize;
  }

  columns.forEach(({ stat, box }, i) => {
    const x = box.left;
    const y = box.top;
    const colW = box.right - box.left;
    const icon = icons[i];
    if (icon) {
      const scale = Math.min(iconSize / icon.naturalWidth, iconSize / icon.naturalHeight);
      const w = icon.naturalWidth * scale;
      const h = icon.naturalHeight * scale;
      ctx.drawImage(
        icon,
        x + (colW - w) / 2,
        y + (iconSize - h) / 2,
        w,
        h,
      );
    }
    paintWeaponStatValue(
      ctx,
      stat,
      x + colW / 2,
      y + iconSize + iconGap + numSize / 2,
      numSize,
    );
  });
}

function paintWeaponStatValue(
  ctx: CanvasRenderingContext2D,
  stat: WeaponFaceStat,
  x: number,
  cy: number,
  size: number,
): void {
  if (stat.key === "ammo" && stat.empty) {
    paintAmmoRuns(
      ctx,
      weaponAmmoRuns(stat.value, true),
      x,
      cy,
      size,
      `${size * 0.04}px`,
      "middle",
    );
    return;
  }
  const shadow = Math.max(1, size / 11);
  ctx.font = `700 ${size}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.letterSpacing = `${size * 0.04}px`;
  ctx.fillStyle = "rgba(255, 248, 230, 0.75)";
  ctx.fillText(stat.value, x, cy + shadow);
  ctx.fillStyle = "#4a3420";
  ctx.fillText(stat.value, x, cy);
  ctx.letterSpacing = "0px";
}
