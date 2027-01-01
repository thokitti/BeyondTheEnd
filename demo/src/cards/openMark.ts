/** Shared 3×3 open-mark badge used on character and production faces. */

import { shadowPx } from "./faceCanvas";
import { FRAME_FACE } from "../cardFrame";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;

export type OpenMarkBox = {
  left: number;
  top: number;
  size: number;
};

export type OpenMarkDot =
  | { kind: "kit"; filled: boolean }
  | { kind: "plain" };

export function openMarkBox(
  art: { right: number; top: number },
): OpenMarkBox {
  return {
    left: art.right - 90,
    top: art.top + 10,
    size: 80,
  };
}

export function openMarkHit(
  u: number,
  v: number,
  box: OpenMarkBox,
): boolean {
  const x = u * FACE_W;
  const y = (1 - v) * FACE_H;
  const pad = 10;
  return (
    x >= box.left - pad &&
    x <= box.left + box.size + pad &&
    y >= box.top - pad &&
    y <= box.top + box.size + pad
  );
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function paintHaloDot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  hover: boolean,
  core: string,
  haloInner: string,
  haloMid: string,
  haloOuter: string,
): void {
  const radius = hover ? 5.4 : 5;
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 2.45);
  halo.addColorStop(0, haloInner);
  halo.addColorStop(0.38, haloMid);
  halo.addColorStop(0.72, haloOuter);
  halo.addColorStop(1, "rgba(16, 72, 220, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 2.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hover ? "#ffffff" : core;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

function paintPlainDot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  hover: boolean,
  fill: string,
): void {
  const radius = hover ? 5.4 : 5;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

function paintOpenDot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  dot: OpenMarkDot,
  hover: boolean,
): void {
  if (dot.kind === "kit") {
    if (dot.filled) {
      paintHaloDot(
        ctx,
        cx,
        cy,
        hover,
        hover ? "#d8f6ff" : "#9fe4ff",
        "rgba(168, 232, 255, 0.98)",
        "rgba(64, 176, 255, 0.72)",
        "rgba(28, 118, 255, 0.28)",
      );
      return;
    }
    paintPlainDot(
      ctx,
      cx,
      cy,
      hover,
      hover ? "#ffffff" : "rgba(244, 246, 250, 0.94)",
    );
    return;
  }

  paintPlainDot(
    ctx,
    cx,
    cy,
    hover,
    hover ? "#ffffff" : "rgba(244, 246, 250, 0.94)",
  );
}

export function paintOpenMark(
  ctx: CanvasRenderingContext2D,
  box: OpenMarkBox,
  hover: boolean,
  dots: readonly OpenMarkDot[],
): void {
  const lift = hover ? 1.5 : 0;
  const x = box.left;
  const y = box.top - lift;
  const size = box.size;
  ctx.save();

  if (hover) {
    ctx.shadowColor = "rgba(140, 214, 255, 0.7)";
    ctx.shadowBlur = shadowPx(ctx, 6);
    ctx.strokeStyle = "rgba(186, 230, 255, 0.9)";
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, x - 3, y - 3, size + 6, size + 6, 12);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.fillStyle = hover ? "rgba(10, 12, 16, 0.62)" : "rgba(10, 12, 16, 0.5)";
  roundRectPath(ctx, x, y, size, size, 10);
  ctx.fill();

  ctx.strokeStyle = hover ? "rgba(226, 240, 255, 0.55)" : "rgba(220, 228, 236, 0.28)";
  ctx.lineWidth = 1.4;
  roundRectPath(ctx, x + 0.7, y + 0.7, size - 1.4, size - 1.4, 9.4);
  ctx.stroke();

  const inset = 16;
  const step = (size - inset * 2) / 2;
  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    paintOpenDot(
      ctx,
      x + inset + col * step,
      y + inset + row * step,
      dots[i] ?? { kind: "kit", filled: false },
      hover,
    );
  }

  ctx.restore();
}
