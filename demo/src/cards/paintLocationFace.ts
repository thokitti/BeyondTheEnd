import {
  ART_PATHS,
  CARD_FONTS,
  CARD_INK,
  FRAME_ART_BOX,
  FRAME_FACE,
  FRAME_IO_BOX,
  FRAME_NAME_BOX,
  FRAME_THEME_BOX,
  ICON_META,
  faceRecipeSlots,
  plateSrc,
  type FaceOutSlot,
  type ResourceIconId,
  type StarterLocation,
} from "../locationData";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;

/** Match `.loc-card` cqw sizes (1 cqw = 1% of face width). */
const cq = (n: number) => (FACE_W * n) / 100;

const FONT_DISPLAY = `"${CARD_FONTS.display}", sans-serif`;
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

async function ensureCardFonts(): Promise<void> {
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

/** Preload frame/plates/icons used by starter Locations. */
export async function preloadLocationArt(
  locations: StarterLocation[],
): Promise<void> {
  const urls = new Set<string>([
    ART_PATHS.frameKeyed,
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
): Promise<HTMLCanvasElement> {
  const c = canvas ?? document.createElement("canvas");
  c.width = FACE_W;
  c.height = FACE_H;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");

  const [, frame, plate, ...iconImgs] = await Promise.all([
    ensureCardFonts(),
    loadImage(ART_PATHS.frameKeyed),
    loadImage(plateSrc(loc)),
    ...(["food", "metal", "fabric", "cells", "item"] as ResourceIconId[]).map(
      (id) => loadImage(ICON_META[id].src),
    ),
  ]);
  const icons: Record<ResourceIconId, HTMLImageElement> = {
    food: iconImgs[0],
    metal: iconImgs[1],
    fabric: iconImgs[2],
    cells: iconImgs[3],
    item: iconImgs[4],
  };

  ctx.fillStyle = "#121416";
  ctx.fillRect(0, 0, FACE_W, FACE_H);

  const aw = FRAME_ART_BOX.right - FRAME_ART_BOX.left;
  const ah = FRAME_ART_BOX.bottom - FRAME_ART_BOX.top;
  // object-fit: cover into art window (no stretch) — reuse plates as-is
  const scale = Math.max(aw / plate.naturalWidth, ah / plate.naturalHeight);
  const sw = aw / scale;
  const sh = ah / scale;
  const sx = (plate.naturalWidth - sw) / 2;
  const sy = (plate.naturalHeight - sh) / 2;
  ctx.save();
  const ax = FRAME_ART_BOX.left;
  const ay = FRAME_ART_BOX.top;
  roundRect(ctx, ax, ay, aw, ah, 6);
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

  // Name rail — Bebas Neue (matches .loc-card-name ~6.2cqw)
  const nameSize = cq(6.2);
  const nameCx = (FRAME_NAME_BOX.left + FRAME_NAME_BOX.right) / 2;
  // +0.08em: Bebas sits optically high in its em box (same as CSS translateY)
  const nameCy =
    (FRAME_NAME_BOX.top + FRAME_NAME_BOX.bottom) / 2 + nameSize * 0.08;
  ctx.fillStyle = CARD_INK.title;
  ctx.font = `400 ${nameSize}px ${FONT_DISPLAY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(loc.cardLabel.toUpperCase(), nameCx, nameCy);

  paintRules(ctx, loc, icons);

  return c;
}

function paintRules(
  ctx: CanvasRenderingContext2D,
  loc: StarterLocation,
  icons: Record<ResourceIconId, HTMLImageElement>,
): void {
  const chip = cq(20);
  const chipGap = cq(1.5);
  const themeSize = cq(4.8);
  const arrowSize = cq(6.5);
  const arrowGap = cq(2.8);

  // Theme — fixed upper band
  const themeLeft = FRAME_THEME_BOX.left;
  const themeRight = FRAME_THEME_BOX.right;
  const themeBottom = FRAME_THEME_BOX.bottom;
  let y = FRAME_THEME_BOX.top;
  ctx.fillStyle = CARD_INK.theme;
  ctx.font = `600 ${themeSize}px ${FONT_BODY}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  const themeLines = wrapText(ctx, loc.theme, themeRight - themeLeft);
  for (const line of themeLines) {
    if (y + themeSize > themeBottom) break;
    ctx.fillText(line, themeLeft, y);
    y += themeSize * 1.25;
  }

  // Icons — fixed lower band (same Y on every card)
  const ioMid = (FRAME_IO_BOX.left + FRAME_IO_BOX.right) / 2;
  const gridY =
    FRAME_IO_BOX.top +
    (FRAME_IO_BOX.bottom - FRAME_IO_BOX.top - chip) / 2;

  const { inputs, emptyIn, outs } = faceRecipeSlots(loc);
  const nOut = Math.max(outs.length, 1);
  const outW = nOut * chip + (nOut - 1) * chipGap;

  let outOriginX: number;
  if (emptyIn) {
    // Free work: centered outputs only
    outOriginX = ioMid - outW / 2;
  } else {
    const nIn = inputs.length;
    const inW = nIn * chip + (nIn - 1) * chipGap;
    const clusterW = inW + arrowGap + outW;
    const inOriginX = ioMid - clusterW / 2;
    outOriginX = inOriginX + inW + arrowGap;

    inputs.forEach((inp, i) => {
      const ox = inOriginX + i * (chip + chipGap);
      paintChipSlot(ctx, ox, gridY, chip, { kind: "always", out: inp }, icons);
    });

    const ax = inOriginX + inW + arrowGap / 2;
    const ay = gridY + chip / 2;
    ctx.font = `900 ${arrowSize}px ${FONT_BODY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(2, arrowSize * 0.06);
    ctx.strokeStyle = "rgba(40,28,16,0.22)";
    ctx.strokeText("➜", ax, ay);
    ctx.fillStyle = CARD_INK.arrow;
    ctx.fillText("➜", ax, ay);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
  }

  outs.forEach((entry, i) => {
    const ox = outOriginX + i * (chip + chipGap);
    paintChipSlot(ctx, ox, gridY, chip, entry, icons);
  });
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

/** Count on the icon’s bottom-right; parchment halo if it sits on dark art. */
function drawCountMark(
  ctx: CanvasRenderingContext2D,
  count: number,
  chipX: number,
  chipY: number,
  chip: number,
): void {
  const digitSize = cq(5.6);
  const mulSize = digitSize * 0.7;
  const digit = String(count);
  // Inset onto icon art — landscape icons letterbox inside the square chip
  const baseline = chipY + chip - cq(3.7);
  const right = chipX + chip - cq(1.1);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  ctx.font = `900 ${digitSize}px ${FONT_BODY}`;
  const digitW = ctx.measureText(digit).width;
  ctx.font = `700 ${mulSize}px ${FONT_BODY}`;
  const mulW = ctx.measureText("×").width;
  const gap = cq(0.12);
  const total = mulW + gap + digitW;
  let x = right - total;

  const paint = (text: string, px: number, size: number, weight: number) => {
    ctx.font = `${weight} ${size}px ${FONT_BODY}`;
    ctx.lineWidth = Math.max(2, size * 0.26);
    ctx.strokeStyle = CARD_INK.badgeStroke;
    ctx.strokeText(text, px, baseline);
    ctx.fillStyle = CARD_INK.badge;
    ctx.fillText(text, px, baseline);
  };

  paint("×", x, mulSize, 700);
  x += mulW + gap;
  paint(digit, x, digitSize, 900);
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
