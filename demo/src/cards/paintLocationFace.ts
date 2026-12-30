import {
  FRAME_FACE,
  allFrameSrcs,
  allPaperSrcs,
  QUALITY_STEPS,
} from "../cardFrame";
import {
  seriesStaticFrameSrc,
  seriesStaticLayout,
  seriesStaticPaperSrc,
  seriesStaticWell,
} from "../seriesFrame";
import {
  CARD_FONTS,
  CARD_INK,
  ICON_META,
  faceRecipeSlots,
  plateSrc,
  type FaceOutSlot,
  type ResourceIconId,
  type StarterLocation,
} from "../locationData";
import { paintXpWellLevel } from "./paintCardLevel";
import { cardContentSize, paintCardContent, paintCardTitle } from "./paintCardTitle";
import { openMarkBox, openMarkHit, paintOpenMark, type OpenMarkDot } from "./openMark";
import { locationHasSeatConfig } from "../productionSeats";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;
/** Oversample the board texture vs design pixels so mat type stays sharper. */
export const FACE_PAINT_SCALE = 2;

/** Match `.loc-card` cqw sizes (1 cqw = 1% of face width). */
const cq = (n: number) => (FACE_W * n) / 100;

const FONT_BODY = `"${CARD_FONTS.body}", sans-serif`;

const imageCache = new Map<string, HTMLImageElement>();
let fontsReady: Promise<void> | null = null;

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

export async function ensureCardFonts(): Promise<void> {
  if (!fontsReady) {
    fontsReady = (async () => {
      const faces = [
        new FontFace(CARD_FONTS.display, `url(${CARD_FONTS.files.display})`, {
          weight: "400",
        }),
        new FontFace(CARD_FONTS.body, `url(${CARD_FONTS.files.bodySemi})`, {
          weight: "600",
        }),
        new FontFace(CARD_FONTS.body, `url(${CARD_FONTS.files.bodyBold})`, {
          weight: "700",
        }),
        new FontFace(CARD_FONTS.body, `url(${CARD_FONTS.files.bodyBlack})`, {
          weight: "900",
        }),
      ];
      const loaded = await Promise.all(faces.map((f) => f.load()));
      for (const face of loaded) document.fonts.add(face);
      await document.fonts.ready;
    })();
  }
  await fontsReady;
}

export type LocationFacePaintOpts = {
  openIconHover?: boolean;
};

export function locationOpenIconBox(loc: StarterLocation) {
  return openMarkBox(seriesStaticLayout("location", loc.quality).art);
}

export function locationOpenIconHit(
  loc: StarterLocation,
  u: number,
  v: number,
): boolean {
  if (!locationHasSeatConfig(loc.id)) return false;
  return openMarkHit(u, v, locationOpenIconBox(loc));
}

function productionOpenDots(): OpenMarkDot[] {
  return Array.from({ length: 9 }, () => ({ kind: "plain" as const }));
}

/** Preload frame/plates/icons used by starter Locations. */
export async function preloadLocationArt(
  locations: StarterLocation[],
): Promise<void> {
  const urls = new Set<string>([
    ...allFrameSrcs(),
    ...allPaperSrcs(),
    ...QUALITY_STEPS.flatMap((step) => [
      seriesStaticFrameSrc("location", step.id),
      seriesStaticPaperSrc("location", step.id),
    ]),
    ...locations.map((l) => plateSrc(l)),
    ...Object.values(ICON_META).map((m) => m.src),
  ]);
  await Promise.all([
    ...[...urls].map((u) => loadImage(u)),
    ensureCardFonts(),
  ]);
}

/**
 * Paint a Location face onto a canvas (board texture).
 * Same regions + proportions as the DOM `.loc-card` (cqw → face pixels).
 */
export async function paintLocationFace(
  loc: StarterLocation,
  canvas?: HTMLCanvasElement,
  opts?: LocationFacePaintOpts,
): Promise<HTMLCanvasElement> {
  const c = canvas ?? document.createElement("canvas");
  c.width = FACE_W * FACE_PAINT_SCALE;
  c.height = FACE_H * FACE_PAINT_SCALE;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const [, frame, paper, plate, ...iconImgs] = await Promise.all([
    ensureCardFonts(),
    loadImage(seriesStaticFrameSrc("location", loc.quality)),
    loadImage(seriesStaticPaperSrc("location", loc.quality)),
    loadImage(plateSrc(loc)),
    ...(Object.keys(ICON_META) as ResourceIconId[]).map((id) =>
      loadImage(ICON_META[id].src),
    ),
  ]);
  const iconIds = Object.keys(ICON_META) as ResourceIconId[];
  const icons = Object.fromEntries(
    iconIds.map((id, i) => [id, iconImgs[i]]),
  ) as Record<ResourceIconId, HTMLImageElement>;

  const layout = seriesStaticLayout("location", loc.quality);
  ctx.clearRect(0, 0, FACE_W, FACE_H);
  ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);

  const aw = layout.art.right - layout.art.left;
  const ah = layout.art.bottom - layout.art.top;
  // object-fit: cover into art window (no stretch) — reuse plates as-is
  const scale = Math.max(aw / plate.naturalWidth, ah / plate.naturalHeight);
  const sw = aw / scale;
  const sh = ah / scale;
  const sx = (plate.naturalWidth - sw) / 2;
  const sy = (plate.naturalHeight - sh) / 2;
  ctx.save();
  const ax = layout.art.left;
  const ay = layout.art.top;
  // Rectangular fill — frame overlay supplies the rounded inset.
  ctx.beginPath();
  ctx.rect(ax, ay, aw, ah);
  ctx.clip();
  ctx.drawImage(plate, sx, sy, sw, sh, ax, ay, aw, ah);
  // Inner edge shadow — image sits recessed in the frame
  const shade = ctx.createLinearGradient(ax, ay, ax, ay + 28);
  shade.addColorStop(0, "rgba(0,0,0,0.55)");
  shade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shade;
  ctx.fillRect(ax, ay, aw, 28);
  const shadeB = ctx.createLinearGradient(ax, ay + ah - 20, ax, ay + ah);
  shadeB.addColorStop(0, "rgba(0,0,0,0)");
  shadeB.addColorStop(1, "rgba(0,0,0,0.4)");
  ctx.fillStyle = shadeB;
  ctx.fillRect(ax, ay + ah - 20, aw, 20);
  const shadeL = ctx.createLinearGradient(ax, ay, ax + 18, ay);
  shadeL.addColorStop(0, "rgba(0,0,0,0.4)");
  shadeL.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shadeL;
  ctx.fillRect(ax, ay, 18, ah);
  const shadeR = ctx.createLinearGradient(ax + aw - 18, ay, ax + aw, ay);
  shadeR.addColorStop(0, "rgba(0,0,0,0)");
  shadeR.addColorStop(1, "rgba(0,0,0,0.4)");
  ctx.fillStyle = shadeR;
  ctx.fillRect(ax + aw - 18, ay, 18, ah);
  ctx.restore();

  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);

  // Name rail — Titillium Bold with the kit-slot stamp treatment.
  const nameSize = cq(7.4);
  const nameCx = (layout.name.left + layout.name.right) / 2;
  const nameCy = (layout.name.top + layout.name.bottom) / 2;
  paintCardTitle(
    ctx,
    loc.cardLabel,
    nameCx,
    nameCy,
    layout.name.right - layout.name.left,
    nameSize,
  );
  paintXpWellLevel(ctx, loc.level, seriesStaticWell("location", loc.quality));

  if (locationHasSeatConfig(loc.id)) {
    paintOpenMark(
      ctx,
      openMarkBox(layout.art),
      Boolean(opts?.openIconHover),
      productionOpenDots(),
    );
  }

  paintRules(ctx, loc, icons, layout);

  // Keep alpha holes, but bleed nearby RGB so mipmaps don't fringe black.
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);

  return c;
}

/** Copy neighbor color into fully transparent pixels; alpha stays 0. */
export function bleedTransparentRgb(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  passes: number,
): void {
  const img = ctx.getImageData(0, 0, width, height);
  const data = img.data;
  for (let pass = 0; pass < passes; pass++) {
    const src = new Uint8ClampedArray(data);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        if (src[i + 3] !== 0) continue;
        let r = 0;
        let g = 0;
        let b = 0;
        let n = 0;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (ox === 0 && oy === 0) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
            const j = (ny * width + nx) * 4;
            if (src[j + 3] === 0 && src[j] === 0 && src[j + 1] === 0 && src[j + 2] === 0) {
              continue;
            }
            r += src[j];
            g += src[j + 1];
            b += src[j + 2];
            n++;
          }
        }
        if (n > 0) {
          data[i] = Math.round(r / n);
          data[i + 1] = Math.round(g / n);
          data[i + 2] = Math.round(b / n);
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

/** Recipe chip positions in the icon band. Shared by paint and hover. */
export function locationChipLayout(
  loc: StarterLocation,
  io: { left: number; top: number; right: number; bottom: number },
) {
  const chip = cq(20);
  const chipGap = cq(1.5);
  const arrowGap = cq(2.8);
  const ioMid = (io.left + io.right) / 2;
  const y = io.top + (io.bottom - io.top - chip) / 2;
  const { inputs, emptyIn, outs } = faceRecipeSlots(loc);
  const rowWidth = (count: number) => count * chip + (count - 1) * chipGap;
  const outW = rowWidth(Math.max(outs.length, 1));
  // Free work: centered outputs only
  const inW = emptyIn ? 0 : rowWidth(inputs.length);
  const inOriginX = ioMid - (emptyIn ? outW : inW + arrowGap + outW) / 2;
  const outOriginX = emptyIn ? inOriginX : inOriginX + inW + arrowGap;
  return {
    chip,
    inputs: inputs.map((input, i) => ({
      input,
      x: inOriginX + i * (chip + chipGap),
      y,
    })),
    outs: outs.map((slot, i) => ({
      slot,
      x: outOriginX + i * (chip + chipGap),
      y,
    })),
    arrow: emptyIn
      ? null
      : { x: inOriginX + inW + arrowGap / 2, y: y + chip / 2 },
  };
}

function paintRules(
  ctx: CanvasRenderingContext2D,
  loc: StarterLocation,
  icons: Record<ResourceIconId, HTMLImageElement>,
  layout: ReturnType<typeof seriesStaticLayout>,
): void {
  const themeSize = cardContentSize(FACE_W);
  const arrowSize = cq(6.5);

  // Theme — fixed upper band
  const themeLeft = layout.theme.left;
  const themeRight = layout.theme.right;
  const themeBottom = layout.io.top + 10;
  let y = layout.theme.top;
  ctx.font = `700 ${themeSize}px ${FONT_BODY}`;
  ctx.letterSpacing = `${themeSize * 0.08}px`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  const themeLines = wrapText(ctx, loc.theme, themeRight - themeLeft);
  ctx.letterSpacing = "0px";
  for (const line of themeLines) {
    if (y + themeSize > themeBottom) break;
    paintCardContent(ctx, line, themeLeft, y, themeSize);
    y += themeSize;
  }

  // Icons — fixed lower band (same Y on every card)
  const { chip, inputs, outs, arrow } = locationChipLayout(loc, layout.io);
  for (const { input, x, y: chipY } of inputs) {
    paintChipSlot(ctx, x, chipY, chip, { kind: "always", out: input }, icons);
  }
  if (arrow) {
    ctx.font = `900 ${arrowSize}px ${FONT_BODY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(2, arrowSize * 0.06);
    ctx.strokeStyle = "rgba(40,28,16,0.22)";
    ctx.strokeText("➜", arrow.x, arrow.y);
    ctx.fillStyle = CARD_INK.arrow;
    ctx.fillText("➜", arrow.x, arrow.y);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
  }

  for (const { slot, x, y: chipY } of outs) {
    paintChipSlot(ctx, x, chipY, chip, slot, icons);
  }
}

function paintChipSlot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  chip: number,
  entry: FaceOutSlot | { kind: "always"; out: import("../locationData").RecipeOutput },
  icons?: Record<ResourceIconId, HTMLImageElement>,
): void {
  if (!icons) return;

  if (entry.kind === "chancePool") {
    ctx.strokeStyle = "rgba(40,24,16,0.28)";
    ctx.setLineDash([cq(0.4), cq(0.4)]);
    ctx.lineWidth = Math.max(1, cq(0.2));
    roundRect(ctx, x, y, chip, chip, cq(0.8));
    ctx.stroke();
    ctx.setLineDash([]);
    const pad = cq(1.2);
    drawIcon(ctx, icons.item, x + pad, y + pad, chip - pad * 2);
    return;
  }

  const pad = cq(1.2);
  drawIcon(ctx, icons[entry.out.icon], x + pad, y + pad, chip - pad * 2);
  if (entry.out.count > 1) {
    drawCountMark(ctx, entry.out.count, x, y, chip);
  }
}

/** Count at the icon’s top-right, inset with a margin; normal ×N font. */
function drawCountMark(
  ctx: CanvasRenderingContext2D,
  count: number,
  chipX: number,
  chipY: number,
  chip: number,
): void {
  const size = cq(5.6);
  const text = `×${count}`;
  const margin = cq(0.7);
  const right = chipX + chip - margin;
  const top = chipY + margin;

  ctx.font = `900 ${size}px ${FONT_BODY}`;
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  ctx.lineWidth = Math.max(2, size * 0.18);
  ctx.strokeStyle = CARD_INK.badgeStroke;
  ctx.strokeText(text, right, top);
  ctx.fillStyle = CARD_INK.badge;
  ctx.fillText(text, right, top);
  ctx.textAlign = "left";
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

function drawIcon(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number,
): void {
  const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  ctx.drawImage(img, x + (size - w) / 2, y + (size - h) / 2, w, h);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
