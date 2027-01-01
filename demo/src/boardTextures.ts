/** Pictures the board draws for itself: marks, shades, and the plain face of a card that is not painted yet. */

import * as THREE from "three";

/** Mat card face = portrait 3:4 (same as frame / DOM / paint). See design/gui.md. */
export const cardWidth = 1.5;
export const cardHeight = 2.0; // 1.5 / 2.0 === 0.75

const CONTACT_SHADE_TEX_W = 384;
const CONTACT_SHADE_TEX_H = 512;
/** Shade plane is a little larger than the card so the silhouette blur can fall off. */
export const CONTACT_SHADE_SCALE_X = 1.16;
export const CONTACT_SHADE_SCALE_Y = 1.12;
const CONTACT_SHADE_BLUR_PX = 6;
/** Match card alphaTest so the shade follows the visible keyed edge. */
const CONTACT_SHADE_ALPHA_CUT = 102;

export function drawLabelFace(text: string, bg: string, fg: string): HTMLCanvasElement {
  const scale = 2;
  const w = 256;
  const h = 384;
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const radius = 18;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.arcTo(w, 0, w, h, radius);
  ctx.arcTo(w, h, 0, h, radius);
  ctx.arcTo(0, h, 0, 0, radius);
  ctx.arcTo(0, 0, w, 0, radius);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = "bold 48px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, h / 2);
  return canvas;
}

export function makeCellHighlightTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 328;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const inset = 14;
  const radius = 22;
  const x = inset;
  const y = inset;
  const w = canvas.width - inset * 2;
  const h = canvas.height - inset * 2;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 226, 150, 0.16)";
  ctx.fill();
  ctx.shadowColor = "rgba(255, 214, 120, 0.9)";
  ctx.shadowBlur = 18;
  ctx.strokeStyle = "rgba(255, 232, 170, 0.95)";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255, 248, 220, 0.9)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Warm light that spills out from under a card. */
export function makeQuestGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.filter = "blur(16px)";
  ctx.fillStyle = "rgb(255, 178, 74)";
  ctx.fillRect(32, 36, 128, 184);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function makePickupMarkerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const inset = 18;
  const radius = 22;
  const x = inset;
  const y = inset;
  const w = canvas.width - inset * 2;
  const h = canvas.height - inset * 2;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 236, 196, 0.10)";
  ctx.fill();
  ctx.setLineDash([16, 12]);
  ctx.strokeStyle = "rgba(255, 232, 186, 0.88)";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(255, 248, 228, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function paintContactShadeFromFace(
  dest: HTMLCanvasElement,
  face: HTMLCanvasElement,
  mask: HTMLCanvasElement,
): void {
  dest.width = CONTACT_SHADE_TEX_W;
  dest.height = CONTACT_SHADE_TEX_H;
  const ctx = dest.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }

  const cardW = dest.width / CONTACT_SHADE_SCALE_X;
  const cardH = dest.height / CONTACT_SHADE_SCALE_Y;
  const cardX = (dest.width - cardW) / 2;
  const cardY = (dest.height - cardH) / 2;
  mask.width = Math.max(1, Math.round(cardW));
  mask.height = Math.max(1, Math.round(cardH));
  const maskCtx = mask.getContext("2d");
  if (!maskCtx) {
    throw new Error("2D canvas context unavailable");
  }
  maskCtx.clearRect(0, 0, mask.width, mask.height);
  maskCtx.drawImage(face, 0, 0, mask.width, mask.height);
  const pixels = maskCtx.getImageData(0, 0, mask.width, mask.height);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const on = data[i + 3] >= CONTACT_SHADE_ALPHA_CUT;
    data[i] = 10;
    data[i + 1] = 8;
    data[i + 2] = 6;
    data[i + 3] = on ? 232 : 0;
  }
  maskCtx.putImageData(pixels, 0, 0);

  ctx.clearRect(0, 0, dest.width, dest.height);
  ctx.filter = `blur(${CONTACT_SHADE_BLUR_PX}px)`;
  ctx.drawImage(mask, cardX, cardY, cardW, cardH);
  ctx.filter = "none";
}

export function makeAimRingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  paintAimRingTexture(canvas, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function paintAimRingTexture(
  canvas: HTMLCanvasElement,
  bottomFade: number,
): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  ctx.clearRect(0, 0, w, h);

  // Plane is card + pad; stroke rides the card edge so the ring reads on a thin peek.
  const padX = (0.09 / (cardWidth + 0.18)) * w;
  const padY = (0.09 / (cardHeight + 0.18)) * h;
  const radius = 22;
  const x = padX;
  const y = padY;
  const rw = w - padX * 2;
  const rh = h - padY * 2;

  const strokeRound = (inset: number, r: number) => {
    const rr = Math.max(4, r - inset);
    const sx = x + inset;
    const sy = y + inset;
    const sw = rw - inset * 2;
    const sh = rh - inset * 2;
    ctx.beginPath();
    ctx.moveTo(sx + rr, sy);
    ctx.arcTo(sx + sw, sy, sx + sw, sy + sh, rr);
    ctx.arcTo(sx + sw, sy + sh, sx, sy + sh, rr);
    ctx.arcTo(sx, sy + sh, sx, sy, rr);
    ctx.arcTo(sx, sy, sx + sw, sy, rr);
    ctx.closePath();
  };

  ctx.shadowColor = "rgba(255, 214, 120, 0.95)";
  ctx.shadowBlur = 16;
  ctx.strokeStyle = "rgba(255, 232, 170, 0.98)";
  ctx.lineWidth = 7;
  strokeRound(0, radius);
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255, 248, 220, 0.95)";
  ctx.lineWidth = 2.5;
  strokeRound(1, radius);
  ctx.stroke();

  if (bottomFade > 0) {
    // Canvas bottom maps to the card edge that upper cards cover.
    const fadeH = Math.round(h * 0.16);
    const fade = ctx.createLinearGradient(0, h - fadeH, 0, h);
    fade.addColorStop(0, "rgba(0, 0, 0, 0)");
    fade.addColorStop(0.45, `rgba(0, 0, 0, ${bottomFade * 0.55})`);
    fade.addColorStop(1, `rgba(0, 0, 0, ${bottomFade})`);
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = fade;
    ctx.fillRect(0, h - fadeH, w, fadeH);
    ctx.globalCompositeOperation = "source-over";
  }
}

export function makeSparkleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  g.addColorStop(0, "rgba(255,255,240,1)");
  g.addColorStop(0.35, "rgba(255,210,140,0.65)");
  g.addColorStop(1, "rgba(255,180,80,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
