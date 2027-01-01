/** Canvas size for painted card faces. Painters draw in face pixels (768 x 1024) at any scale. */

import { FRAME_FACE } from "../cardFrame";

/** Double size: galleries, and the zoomed-in card. */
export const FACE_SCALE_FULL = 2;
/** The size of the frame art. Sharp enough for the closest view of the mat, at a quarter of the memory. */
export const FACE_SCALE_MAT = 1;

export type FaceScale = typeof FACE_SCALE_FULL | typeof FACE_SCALE_MAT;

export function newFaceCanvas(scale: FaceScale): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = FRAME_FACE.width * scale;
  canvas.height = FRAME_FACE.height * scale;
  return canvas;
}

/** Canvas pixels per face pixel. */
export function faceScaleOf(ctx: CanvasRenderingContext2D): number {
  return ctx.canvas.width / FRAME_FACE.width;
}

/** Draw in face pixels again. */
export function resetFaceTransform(ctx: CanvasRenderingContext2D): void {
  const scale = faceScaleOf(ctx);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

/** Canvas shadows ignore the transform, so their size has to follow the scale by hand. */
export function shadowPx(ctx: CanvasRenderingContext2D, facePx: number): number {
  return facePx * faceScaleOf(ctx);
}

/** An empty face, ready to draw in face pixels. A canvas from `newFaceCanvas` keeps its size; any other is made full size. */
export function beginFace(canvas?: HTMLCanvasElement): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const face = canvas ?? newFaceCanvas(FACE_SCALE_FULL);
  const mat = face.width === FRAME_FACE.width * FACE_SCALE_MAT && face.height === FRAME_FACE.height * FACE_SCALE_MAT;
  const scale = mat ? FACE_SCALE_MAT : FACE_SCALE_FULL;
  // Setting the size also clears the canvas and its drawing state.
  face.width = FRAME_FACE.width * scale;
  face.height = FRAME_FACE.height * scale;
  const ctx = face.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { canvas: face, ctx };
}
