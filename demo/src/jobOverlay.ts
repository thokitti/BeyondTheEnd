/** Live radial countdown on a card picture. */

import * as THREE from "three";
import { FRAME_FACE, type FrameBox } from "./cardFrame";
import { formatJobTime } from "./clock";

const OVERLAY_PX = 256;

export type JobOverlay = {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  lastKey: string;
};

export function createJobOverlay(): JobOverlay {
  const canvas = document.createElement("canvas");
  canvas.width = OVERLAY_PX;
  canvas.height = OVERLAY_PX;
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

export function layoutJobOverlay(
  overlay: JobOverlay,
  art: FrameBox,
  cardWidth: number,
  cardHeight: number,
): void {
  const cx = (art.left + art.right) / 2;
  const cy = (art.top + art.bottom) / 2;
  const artW = art.right - art.left;
  const artH = art.bottom - art.top;
  const sizePx = Math.min(artW, artH) * 0.72;
  overlay.mesh.scale.set(
    (sizePx / FRAME_FACE.width) * cardWidth,
    (sizePx / FRAME_FACE.height) * cardHeight,
    1,
  );
  overlay.mesh.position.x = (cx / FRAME_FACE.width - 0.5) * cardWidth;
  overlay.mesh.position.z = (cy / FRAME_FACE.height - 0.5) * cardHeight;
}

export function paintJobOverlay(
  overlay: JobOverlay,
  progress: number,
  remainingMs: number,
): void {
  const timeKey =
    remainingMs < 1000
      ? String(Math.round(Math.max(0, remainingMs) / 100))
      : String(Math.ceil(remainingMs));
  const key = `${progress.toFixed(3)}:${timeKey}`;
  if (overlay.lastKey === key) return;
  overlay.lastKey = key;
  const ctx = overlay.canvas.getContext("2d");
  if (!ctx) return;
  const size = overlay.canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.4;
  ctx.clearRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(cx, cy, radius + 14, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(8, 10, 14, 0.46)";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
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
    ctx.strokeStyle = "rgba(255, 255, 255, 0.58)";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
  ctx.font = "700 54px Titillium Web, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(formatJobTime(remainingMs), cx, cy + 1);
  overlay.texture.needsUpdate = true;
}

export function disposeJobOverlay(overlay: JobOverlay): void {
  overlay.mesh.geometry.dispose();
  overlay.material.dispose();
  overlay.texture.dispose();
}
