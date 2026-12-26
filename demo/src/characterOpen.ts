/** Open-character kit view: 9 slots over the mat, with the board still reachable. */

import {
  FRAME_FACE,
  frameSrc,
  paperSrc,
  type CardQuality,
} from "./cardFrame";

export const CHARACTER_KIT_SLOTS = [
  { id: "goggles", label: "Goggles" },
  { id: "helmet", label: "Helmet" },
  { id: "rations", label: "Rations" },
  { id: "tool", label: "Tool" },
  { id: "armor", label: "Armor" },
  { id: "backpack", label: "Backpack" },
  { id: "melee", label: "Melee" },
  { id: "ranged", label: "Ranged" },
  { id: "ammo", label: "Ammo" },
] as const;

export type CharacterKitSlotId = (typeof CHARACTER_KIT_SLOTS)[number]["id"];

export type CharacterOpenSlotView = {
  id: CharacterKitSlotId;
  label: string;
  canvas: HTMLCanvasElement | null;
};

type CharacterOpenHandles = {
  onClose: () => void;
  onSlotPointerDown: (slotId: CharacterKitSlotId, event: PointerEvent) => void;
};

const FRAME_CORNER = 90;
const FRAME_RAIL = {
  left: 64,
  right: 64,
  top: 68,
  bottom: 74,
} as const;

let root: HTMLElement | null = null;
let panelEl: HTMLElement | null = null;
let headEl: HTMLElement | null = null;
let titleEl: HTMLElement | null = null;
let gridEl: HTMLElement | null = null;
let frameCanvas: HTMLCanvasElement | null = null;
let handles: CharacterOpenHandles | null = null;
let openCharacterId: number | null = null;
let openQuality: CardQuality = "good";
let panelLeft: number | null = null;
let panelTop: number | null = null;
let drag:
  | {
      pointerId: number;
      grabX: number;
      grabY: number;
      startLeft: number;
      startTop: number;
    }
  | null = null;
let paintToken = 0;

const imageCache = new Map<string, HTMLImageElement>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const hit = imageCache.get(src);
  if (hit?.complete && hit.naturalWidth > 0) return Promise.resolve(hit);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function clampPanel(left: number, top: number): { left: number; top: number } {
  const panel = panelEl;
  if (!panel) return { left, top };
  const margin = 36;
  const maxLeft = Math.max(margin, window.innerWidth - panel.offsetWidth - margin);
  const maxTop = Math.max(margin, window.innerHeight - panel.offsetHeight - margin);
  return {
    left: Math.min(maxLeft, Math.max(margin, left)),
    top: Math.min(maxTop, Math.max(margin, top)),
  };
}

function applyPanelPosition(): void {
  const panel = panelEl;
  if (!panel) return;
  if (panelLeft === null || panelTop === null) {
    panel.style.left = "50%";
    panel.style.top = "50%";
    panel.style.transform = "translate(-50%, -50%)";
    return;
  }
  const next = clampPanel(panelLeft, panelTop);
  panelLeft = next.left;
  panelTop = next.top;
  panel.style.left = `${next.left}px`;
  panel.style.top = `${next.top}px`;
  panel.style.transform = "none";
}

function placePanelAbsolute(): void {
  const panel = panelEl;
  if (!panel) return;
  const rect = panel.getBoundingClientRect();
  panelLeft = rect.left;
  panelTop = rect.top;
  applyPanelPosition();
}

function drawMaskedCorner(
  ctx: CanvasRenderingContext2D,
  frame: HTMLImageElement,
  sx: number,
  sy: number,
  dx: number,
  dy: number,
  size: number,
  outer: { left?: boolean; right?: boolean; top?: boolean; bottom?: boolean },
): void {
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");
  if (!octx) return;
  octx.drawImage(frame, sx, sy, size, size, 0, 0, size, size);
  const img = octx.getImageData(0, 0, size, size);
  const data = img.data;
  const rail = 68;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      if ((data[i + 3] ?? 0) < 20) continue;
      const insideX = outer.left ? x > rail : x < size - rail;
      const insideY = outer.top ? y > rail : y < size - rail;
      if (!insideX || !insideY) continue;
      const r = data[i] ?? 0;
      const g = data[i + 1] ?? 0;
      const b = data[i + 2] ?? 0;
      const green = g > r + 8 && g > b + 6 && g > 40;
      if (!green) data[i + 3] = 0;
    }
  }
  octx.putImageData(img, 0, 0);
  ctx.drawImage(off, dx, dy);
}

function drawNineSlice(
  ctx: CanvasRenderingContext2D,
  frame: HTMLImageElement,
  dw: number,
  dh: number,
): void {
  const sw = FRAME_FACE.width;
  const sh = FRAME_FACE.height;
  const c = FRAME_CORNER;
  const topRail = FRAME_RAIL.top;
  const botRail = FRAME_RAIL.bottom;
  const leftRail = FRAME_RAIL.left;
  const rightRail = FRAME_RAIL.right;

  // Rails and corners share the same source origin, so the copper caps
  // meet the green bands instead of sitting on a shifted slice.
  ctx.drawImage(frame, c, 0, sw - c * 2, topRail, c, 0, dw - c * 2, topRail);
  ctx.drawImage(
    frame,
    c,
    sh - botRail,
    sw - c * 2,
    botRail,
    c,
    dh - botRail,
    dw - c * 2,
    botRail,
  );
  ctx.drawImage(frame, 0, c, leftRail, sh - c * 2, 0, c, leftRail, dh - c * 2);
  ctx.drawImage(
    frame,
    sw - rightRail,
    c,
    rightRail,
    sh - c * 2,
    dw - rightRail,
    c,
    rightRail,
    dh - c * 2,
  );

  drawMaskedCorner(ctx, frame, 0, 0, 0, 0, c, { left: true, top: true });
  drawMaskedCorner(ctx, frame, sw - c, 0, dw - c, 0, c, { right: true, top: true });
  drawMaskedCorner(ctx, frame, 0, sh - c, 0, dh - c, c, { left: true, bottom: true });
  drawMaskedCorner(ctx, frame, sw - c, sh - c, dw - c, dh - c, c, {
    right: true,
    bottom: true,
  });
}

async function paintKitChrome(): Promise<void> {
  const panel = panelEl;
  const canvas = frameCanvas;
  if (!panel || !canvas) return;
  const token = ++paintToken;
  const width = Math.max(1, Math.round(panel.clientWidth));
  const height = Math.max(1, Math.round(panel.clientHeight));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const inner = {
    left: 60,
    top: 62,
    right: width - 60,
    bottom: height - 58,
  };

  const paintPaper = (paper: HTMLImageElement | null, rounded = false) => {
    ctx.save();
    ctx.beginPath();
    if (rounded) {
      ctx.roundRect(
        inner.left,
        inner.top,
        inner.right - inner.left,
        inner.bottom - inner.top,
        22,
      );
    } else {
      ctx.rect(
        inner.left,
        inner.top,
        inner.right - inner.left,
        inner.bottom - inner.top,
      );
    }
    ctx.clip();
    ctx.fillStyle = "#d8c7a4";
    ctx.fillRect(
      inner.left,
      inner.top,
      inner.right - inner.left,
      inner.bottom - inner.top,
    );
    if (paper) {
      ctx.drawImage(
        paper,
        70,
        200,
        FRAME_FACE.width - 140,
        320,
        inner.left,
        inner.top,
        inner.right - inner.left,
        inner.bottom - inner.top,
      );
    }
    ctx.restore();
  };

  try {
    const [frame, paper] = await Promise.all([
      loadImage(frameSrc("character", openQuality)),
      loadImage(paperSrc(openQuality)),
    ]);
    if (token !== paintToken) return;
    // Paper sits under the frame so masked corner interiors stay parchment.
    paintPaper(paper);
    drawNineSlice(ctx, frame, width, height);
    // Rounded parchment covers leftover inner-corner art and follows the rail curve.
    paintPaper(paper, true);
  } catch {
    if (token !== paintToken) return;
    paintPaper(null);
    ctx.strokeStyle = "#3f6a2c";
    ctx.lineWidth = 18;
    ctx.strokeRect(10, 10, width - 20, height - 20);
  }
}

function onHeadPointerDown(event: PointerEvent): void {
  if (event.button !== 0) return;
  const target = event.target as HTMLElement | null;
  if (target?.closest(".character-open-close")) return;
  const panel = panelEl;
  const head = headEl;
  if (!panel || !head) return;
  event.preventDefault();
  placePanelAbsolute();
  drag = {
    pointerId: event.pointerId,
    grabX: event.clientX,
    grabY: event.clientY,
    startLeft: panelLeft ?? 0,
    startTop: panelTop ?? 0,
  };
  head.setPointerCapture(event.pointerId);
  head.classList.add("is-dragging");
}

function onHeadPointerMove(event: PointerEvent): void {
  if (!drag || event.pointerId !== drag.pointerId) return;
  panelLeft = drag.startLeft + (event.clientX - drag.grabX);
  panelTop = drag.startTop + (event.clientY - drag.grabY);
  applyPanelPosition();
}

function onHeadPointerUp(event: PointerEvent): void {
  if (!drag || event.pointerId !== drag.pointerId) return;
  drag = null;
  headEl?.classList.remove("is-dragging");
  try {
    headEl?.releasePointerCapture(event.pointerId);
  } catch {
    // Capture may already be gone.
  }
}

function onWindowResize(): void {
  if (!isCharacterOpen()) return;
  applyPanelPosition();
  void paintKitChrome();
}

function ensureRoot(): HTMLElement {
  if (root && document.body.contains(root)) return root;
  root = document.createElement("div");
  root.id = "character-open";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = `
    <div class="character-open-panel" role="dialog" aria-modal="false" aria-label="Character kit">
      <canvas class="character-open-frame" aria-hidden="true"></canvas>
      <header class="character-open-head">
        <h2 class="character-open-title"></h2>
        <button type="button" class="character-open-close" aria-label="Close character">Close</button>
      </header>
      <div class="character-open-grid"></div>
    </div>
  `;
  panelEl = root.querySelector(".character-open-panel");
  headEl = root.querySelector(".character-open-head");
  titleEl = root.querySelector(".character-open-title");
  gridEl = root.querySelector(".character-open-grid");
  frameCanvas = root.querySelector(".character-open-frame");
  const closeBtn = root.querySelector(".character-open-close");
  closeBtn?.addEventListener("click", () => handles?.onClose());
  headEl?.addEventListener("pointerdown", onHeadPointerDown);
  headEl?.addEventListener("pointermove", onHeadPointerMove);
  headEl?.addEventListener("pointerup", onHeadPointerUp);
  headEl?.addEventListener("pointercancel", onHeadPointerUp);
  window.addEventListener("resize", onWindowResize);
  document.body.appendChild(root);
  return root;
}

export function bindCharacterOpen(next: CharacterOpenHandles): void {
  handles = next;
}

export function isCharacterOpen(): boolean {
  return openCharacterId !== null;
}

export function openCharacterIdValue(): number | null {
  return openCharacterId;
}

export function hideCharacterOpen(): void {
  openCharacterId = null;
  drag = null;
  panelLeft = null;
  panelTop = null;
  headEl?.classList.remove("is-dragging");
  document.querySelector(".character-open-held-card")?.remove();
  setCharacterOpenDropTarget(null, null);
  if (!root) return;
  root.classList.remove("is-on");
  root.setAttribute("aria-hidden", "true");
  applyPanelPosition();
}

export function showCharacterOpen(
  characterInstanceId: number,
  name: string,
  slots: CharacterOpenSlotView[],
  quality: CardQuality = "good",
): void {
  const overlay = ensureRoot();
  const switched = openCharacterId !== characterInstanceId;
  openCharacterId = characterInstanceId;
  openQuality = quality;
  if (switched) {
    panelLeft = null;
    panelTop = null;
  }
  if (titleEl) titleEl.textContent = name;
  if (gridEl) {
    gridEl.replaceChildren();
    for (const slot of slots) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "character-open-slot";
      cell.dataset.slotId = slot.id;
      cell.classList.toggle("is-filled", Boolean(slot.canvas));
      const label = document.createElement("span");
      label.className = "character-open-slot-label";
      label.textContent = slot.label;
      cell.appendChild(label);
      if (slot.canvas) {
        const face = document.createElement("canvas");
        face.className = "character-open-slot-face";
        face.width = slot.canvas.width;
        face.height = slot.canvas.height;
        const ctx = face.getContext("2d");
        ctx?.drawImage(slot.canvas, 0, 0);
        cell.appendChild(face);
        cell.addEventListener("pointerdown", (event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          event.stopPropagation();
          handles?.onSlotPointerDown(slot.id, event);
        });
      }
      gridEl.appendChild(cell);
    }
  }
  overlay.classList.add("is-on");
  overlay.setAttribute("aria-hidden", "false");
  applyPanelPosition();
  void paintKitChrome();
}

export function setCharacterOpenDropTarget(
  slotId: CharacterKitSlotId | null,
  state: "ok" | "blocked" | null,
): void {
  if (!gridEl) return;
  for (const cell of gridEl.querySelectorAll<HTMLElement>(".character-open-slot")) {
    cell.classList.remove("is-drop-ok", "is-drop-blocked");
  }
  if (!slotId || !state) return;
  const cell = gridEl.querySelector<HTMLElement>(
    `.character-open-slot[data-slot-id="${slotId}"]`,
  );
  cell?.classList.add(state === "ok" ? "is-drop-ok" : "is-drop-blocked");
}

export function clearCharacterOpenSlot(slotId: CharacterKitSlotId): void {
  const cell = gridEl?.querySelector<HTMLElement>(
    `.character-open-slot[data-slot-id="${slotId}"]`,
  );
  if (!cell) return;
  cell.classList.remove("is-filled");
  cell.querySelector(".character-open-slot-face")?.remove();
}

export function characterOpenSlotAt(
  clientX: number,
  clientY: number,
): CharacterKitSlotId | null {
  const el = document.elementFromPoint(clientX, clientY);
  const slot = el?.closest<HTMLElement>(".character-open-slot");
  const id = slot?.dataset.slotId;
  return CHARACTER_KIT_SLOTS.some((entry) => entry.id === id)
    ? (id as CharacterKitSlotId)
    : null;
}

export function pointerOverCharacterOpen(
  clientX: number,
  clientY: number,
): boolean {
  const el = document.elementFromPoint(clientX, clientY);
  return Boolean(el?.closest("#character-open .character-open-panel"));
}
