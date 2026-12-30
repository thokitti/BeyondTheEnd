/** Live radial countdown on a card picture. */

import * as THREE from "three";
import { FRAME_FACE, type FrameBox } from "./cardFrame";
import { formatJobTime } from "./clock";

const OVERLAY_PX = 256;
const OVERLAY_W = 420;
const CAPTION_PX = 60;
const OVERLAY_H = OVERLAY_PX + CAPTION_PX;
const OVERLAY_ASPECT = OVERLAY_H / OVERLAY_PX;
const OVERLAY_WIDTH_RATIO = OVERLAY_W / OVERLAY_PX;

export type JobOverlay = {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  lastKey: string;
};

export type JobOverlayTone = "run" | "blocked";

export function createJobOverlay(): JobOverlay {
  const canvas = document.createElement("canvas");
  canvas.width = OVERLAY_W;
  canvas.height = OVERLAY_H;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    opacity: 1,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.04;
  mesh.renderOrder = 3500;
  mesh.raycast = () => {};
  mesh.visible = false;
  return { mesh, material, canvas, texture, lastKey: "" };
}

export function jobOverlayFaceBox(art: FrameBox): FrameBox {
  const cx = (art.left + art.right) / 2;
  const artW = art.right - art.left;
  const artH = art.bottom - art.top;
  const inset = Math.max(8, artH * 0.03);
  let sizePx = Math.min(artW, artH) * 0.72;
  let widthPx = sizePx * OVERLAY_WIDTH_RATIO;
  const maxWidthPx = artW - inset * 2;
  if (widthPx > maxWidthPx) {
    sizePx *= maxWidthPx / widthPx;
    widthPx = maxWidthPx;
  }
  const heightPx = sizePx * OVERLAY_ASPECT;
  let blockBottom = art.bottom - inset;
  let blockTop = blockBottom - heightPx;
  if (blockTop < art.top + inset) {
    blockTop = art.top + inset;
    blockBottom = Math.min(art.bottom - inset, blockTop + heightPx);
  }
  return {
    left: cx - widthPx / 2,
    right: cx + widthPx / 2,
    top: blockTop,
    bottom: blockBottom,
  };
}

export function jobOverlayHitUv(art: FrameBox, u: number, v: number): boolean {
  const box = jobOverlayFaceBox(art);
  const x = u * FRAME_FACE.width;
  const y = (1 - v) * FRAME_FACE.height;
  return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
}

export function layoutJobOverlay(
  overlay: JobOverlay,
  art: FrameBox,
  cardWidth: number,
  cardHeight: number,
): void {
  const box = jobOverlayFaceBox(art);
  const widthPx = box.right - box.left;
  const heightPx = box.bottom - box.top;
  const cx = (box.left + box.right) / 2;
  const blockCy = (box.top + box.bottom) / 2;
  overlay.mesh.scale.set(
    (widthPx / FRAME_FACE.width) * cardWidth,
    (heightPx / FRAME_FACE.height) * cardHeight,
    1,
  );
  overlay.mesh.position.x = (cx / FRAME_FACE.width - 0.5) * cardWidth;
  overlay.mesh.position.z = (blockCy / FRAME_FACE.height - 0.5) * cardHeight;
}

export function paintJobOverlay(
  overlay: JobOverlay,
  progress: number,
  remainingMs: number,
  label: string,
  tone: JobOverlayTone = "run",
): void {
  const timeKey =
    remainingMs < 1000
      ? String(Math.round(Math.max(0, remainingMs) / 100))
      : String(Math.ceil(remainingMs));
  const key = `${progress.toFixed(3)}:${timeKey}:${label}:${tone}`;
  if (overlay.lastKey === key) return;
  overlay.lastKey = key;
  const ctx = overlay.canvas.getContext("2d");
  if (!ctx) return;
  const size = OVERLAY_PX;
  const cx = overlay.canvas.width / 2;
  const cy = size / 2;
  const radius = size * 0.4;
  const blocked = tone === "blocked";
  ctx.clearRect(0, 0, overlay.canvas.width, overlay.canvas.height);

  ctx.beginPath();
  ctx.arc(cx, cy, radius + 14, 0, Math.PI * 2);
  ctx.fillStyle = blocked ? "rgba(42, 10, 10, 0.52)" : "rgba(8, 10, 14, 0.46)";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = blocked
    ? "rgba(255, 92, 84, 0.36)"
    : "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = 18;
  ctx.stroke();

  const clamped = Math.min(1, Math.max(0, progress));
  if (clamped > 0) {
    ctx.beginPath();
    ctx.arc(
      cx,
      cy,
      radius,
      -Math.PI / 2,
      -Math.PI / 2 + clamped * Math.PI * 2,
      false,
    );
    ctx.strokeStyle = blocked
      ? "rgba(255, 86, 78, 0.78)"
      : "rgba(255, 255, 255, 0.58)";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  ctx.fillStyle = blocked
    ? "rgba(255, 168, 162, 0.98)"
    : "rgba(255, 255, 255, 0.96)";
  ctx.font = "700 54px Titillium Web, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(formatJobTime(remainingMs), cx, cy + 1);

  paintJobCaption(ctx, label, cx, size, overlay.canvas.width);

  overlay.texture.needsUpdate = true;
}

function paintJobCaption(
  ctx: CanvasRenderingContext2D,
  label: string,
  cx: number,
  circleSize: number,
  overlayWidth: number,
): void {
  const text = label.trim();
  if (!text) return;
  const maxWidth = overlayWidth * 0.94;
  let fontPx = 40;
  const applyFont = () => {
    ctx.font = `700 ${fontPx}px Titillium Web, Segoe UI, sans-serif`;
    ctx.letterSpacing = `${Math.max(4, fontPx * 0.28)}px`;
  };
  applyFont();
  while (fontPx > 24 && ctx.measureText(text).width > maxWidth) {
    fontPx -= 1;
    applyFont();
  }
  const y = circleSize + CAPTION_PX * 0.5;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "rgba(8, 10, 14, 0.7)";
  ctx.strokeText(text, cx, y);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text, cx, y);
  ctx.letterSpacing = "0px";
}

export function disposeJobOverlay(overlay: JobOverlay): void {
  overlay.mesh.geometry.dispose();
  overlay.material.dispose();
  overlay.texture.dispose();
}
