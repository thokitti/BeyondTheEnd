/** Open-character kit view: 9 slots over the mat, with the board still reachable. */

import {
  armorBackField,
  armorBackFrameSrc,
  armorBackPaperSrc,
  type CharacterSide,
} from "./armorFrame";
import {
  FRAME_FACE,
  frameBoxCss,
  frameSrc,
  paperSrc,
  type CardQuality,
} from "./cardFrame";
import { bindHotZone } from "./cards/tooltip";
import {
  seriesStaticWell,
  seriesWellBox,
} from "./seriesFrame";

export const CHARACTER_KIT_SLOTS = [
  { id: "medkit", label: "Medkit" },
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

export type CharacterOpenFaceText = {
  qualityId?: import("./cardFrame").CardQuality;
  tipTitle?: string;
  tipDetail?: string;
  iconZones?: readonly import("./cards/cardIconHover").CardIconZone[];
};

export type CharacterOpenSlotView = {
  id: CharacterKitSlotId;
  label: string;
  canvas: HTMLCanvasElement | null;
  /** Slot faces bottom to top. Ammo can show a same-caliber pile. */
  stackCanvases?: readonly HTMLCanvasElement[];
  faceText?: CharacterOpenFaceText | null;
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
const KIT_DESIGN_W = 560;
const KIT_VIEW_MARGIN = 36;

type KitRail = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

type KitChrome = {
  frameSrc: string;
  paperSrc: string;
  corner: number;
  rail: KitRail;
  innerPad: KitRail;
  maskCorners: "green" | "interior";
  fallbackStroke: string;
  fit: "nine-slice" | "face";
};

let root: HTMLElement | null = null;
let panelEl: HTMLElement | null = null;
let titleEl: HTMLElement | null = null;
let gridEl: HTMLElement | null = null;
let frameCanvas: HTMLCanvasElement | null = null;
let handles: CharacterOpenHandles | null = null;
let openCharacterId: number | null = null;
let openQuality: CardQuality = "good";
let openFrameSeries: "character.armor" | undefined;
let openSide: CharacterSide | undefined;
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

function kitChrome(): KitChrome {
  if (openFrameSeries === "character.armor") {
    const field = armorBackField(openQuality, openSide);
    const rail = {
      left: field.left,
      right: FRAME_FACE.width - field.right,
      top: field.top,
      bottom: FRAME_FACE.height - field.bottom,
    };
    return {
      frameSrc: armorBackFrameSrc(openQuality, openSide),
      paperSrc: armorBackPaperSrc(openQuality, openSide),
      corner: Math.max(
        FRAME_CORNER,
        rail.left,
        rail.right,
        rail.top,
        rail.bottom,
      ),
      rail,
      innerPad: rail,
      maskCorners: "interior",
      fallbackStroke: "#6a4a32",
      fit: "face",
    };
  }
  return {
    frameSrc: frameSrc("character", openQuality),
    paperSrc: paperSrc(openQuality),
    corner: FRAME_CORNER,
    rail: FRAME_RAIL,
    innerPad: { left: 60, right: 60, top: 62, bottom: 58 },
    maskCorners: "green",
    fallbackStroke: "#3f6a2c",
    fit: "nine-slice",
  };
}

function facePad(panel: HTMLElement): KitRail {
  const { innerPad } = kitChrome();
  const width = Math.max(1, panel.clientWidth || panel.offsetWidth);
  const height = Math.max(1, panel.clientHeight || panel.offsetHeight);
  return {
    left: innerPad.left * (width / FRAME_FACE.width),
    right: innerPad.right * (width / FRAME_FACE.width),
    top: innerPad.top * (height / FRAME_FACE.height),
    bottom: innerPad.bottom * (height / FRAME_FACE.height),
  };
}

function applyKitPadding(scale: number): void {
  const panel = panelEl;
  if (!panel) return;
  const chrome = kitChrome();
  const pad = chrome.fit === "face" ? facePad(panel) : {
    left: chrome.rail.left * scale,
    right: chrome.rail.right * scale,
    top: chrome.rail.top * scale,
    bottom: chrome.rail.bottom * scale,
  };
  panel.style.padding = `${pad.top}px ${pad.right}px ${pad.bottom}px ${pad.left}px`;
}

function kitScale(): number {
  const raw = panelEl
    ? getComputedStyle(panelEl).getPropertyValue("--kit-scale").trim()
    : "1";
  const scale = Number(raw);
  return Number.isFinite(scale) && scale > 0 ? scale : 1;
}

function layoutKitPanel(): void {
  const panel = panelEl;
  if (!panel) return;
  panel.style.setProperty("--kit-scale", "1");
  panel.style.width = `${KIT_DESIGN_W}px`;
  panel.style.height = "auto";
  applyKitPadding(1);
  const designH = Math.max(1, panel.offsetHeight);
  const availW = Math.max(1, window.innerWidth - KIT_VIEW_MARGIN * 2);
  const availH = Math.max(1, window.innerHeight - KIT_VIEW_MARGIN * 2);
  const scale = Math.min(1, availW / KIT_DESIGN_W, availH / designH);
  panel.style.setProperty("--kit-scale", String(scale));
  panel.style.width = `${KIT_DESIGN_W * scale}px`;
  panel.style.height = `${designH * scale}px`;
  applyKitPadding(scale);
  if (kitChrome().fit === "face") {
    const fittedH = Math.max(1, panel.offsetHeight);
    panel.style.height = `${fittedH}px`;
    applyKitPadding(scale);
  }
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
  sourceSize = size,
  mask: KitChrome["maskCorners"] = "green",
  railPx = 68,
): void {
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");
  if (!octx) return;
  octx.drawImage(frame, sx, sy, sourceSize, sourceSize, 0, 0, size, size);
  const img = octx.getImageData(0, 0, size, size);
  const data = img.data;
  const rail = Math.max(1, Math.round(railPx * (size / sourceSize)));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      if ((data[i + 3] ?? 0) < 20) continue;
      const insideX = outer.left ? x > rail : x < size - rail;
      const insideY = outer.top ? y > rail : y < size - rail;
      if (!insideX || !insideY) continue;
      if (mask === "interior") {
        data[i + 3] = 0;
        continue;
      }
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
  scale: number,
  chrome: KitChrome,
): void {
  const sw = FRAME_FACE.width;
  const sh = FRAME_FACE.height;
  const srcC = chrome.corner;
  const c = Math.max(1, Math.round(chrome.corner * scale));
  const topRail = Math.max(1, Math.round(chrome.rail.top * scale));
  const botRail = Math.max(1, Math.round(chrome.rail.bottom * scale));
  const leftRail = Math.max(1, Math.round(chrome.rail.left * scale));
  const rightRail = Math.max(1, Math.round(chrome.rail.right * scale));

  // Rails and corners share the same source origin, so the copper caps
  // meet the green bands instead of sitting on a shifted slice.
  ctx.drawImage(frame, srcC, 0, sw - srcC * 2, chrome.rail.top, c, 0, dw - c * 2, topRail);
  ctx.drawImage(
    frame,
    srcC,
    sh - chrome.rail.bottom,
    sw - srcC * 2,
    chrome.rail.bottom,
    c,
    dh - botRail,
    dw - c * 2,
    botRail,
  );
  ctx.drawImage(
    frame,
    0,
    srcC,
    chrome.rail.left,
    sh - srcC * 2,
    0,
    c,
    leftRail,
    dh - c * 2,
  );
  ctx.drawImage(
    frame,
    sw - chrome.rail.right,
    srcC,
    chrome.rail.right,
    sh - srcC * 2,
    dw - rightRail,
    c,
    rightRail,
    dh - c * 2,
  );

  const maskRail = Math.max(chrome.rail.left, chrome.rail.right, chrome.rail.top, chrome.rail.bottom);
  drawMaskedCorner(ctx, frame, 0, 0, 0, 0, c, { left: true, top: true }, srcC, chrome.maskCorners, maskRail);
  drawMaskedCorner(ctx, frame, sw - srcC, 0, dw - c, 0, c, { right: true, top: true }, srcC, chrome.maskCorners, maskRail);
  drawMaskedCorner(ctx, frame, 0, sh - srcC, 0, dh - c, c, { left: true, bottom: true }, srcC, chrome.maskCorners, maskRail);
  drawMaskedCorner(ctx, frame, sw - srcC, sh - srcC, dw - c, dh - c, c, {
    right: true,
    bottom: true,
  }, srcC, chrome.maskCorners, maskRail);
}

function paintSlotWells(
  ctx: CanvasRenderingContext2D,
  paper: HTMLImageElement | null,
  panel: HTMLElement,
): void {
  if (!gridEl) return;
  const panelRect = panel.getBoundingClientRect();
  for (const slot of gridEl.querySelectorAll<HTMLElement>(".character-open-slot")) {
    const rect = slot.getBoundingClientRect();
    const x = rect.left - panelRect.left;
    const y = rect.top - panelRect.top;
    const w = rect.width;
    const h = rect.height;
    if (w < 8 || h < 8) continue;
    const scale = kitScale();
    const radius = 9 * scale;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.clip();
    ctx.fillStyle = "#c4b08a";
    ctx.fillRect(x, y, w, h);
    if (paper) {
      ctx.globalAlpha = 0.92;
      ctx.drawImage(
        paper,
        90,
        520,
        FRAME_FACE.width - 180,
        280,
        x,
        y,
        w,
        h,
      );
      ctx.globalAlpha = 1;
    }
    const shade = ctx.createLinearGradient(x, y, x, y + h);
    shade.addColorStop(0, "rgba(62, 40, 18, 0.28)");
    shade.addColorStop(0.18, "rgba(62, 40, 18, 0.08)");
    shade.addColorStop(0.82, "rgba(255, 244, 220, 0.08)");
    shade.addColorStop(1, "rgba(255, 248, 230, 0.16)");
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 1.5 * scale, y + 1.5 * scale, w - 3 * scale, h - 3 * scale, Math.max(1, radius - scale));
    ctx.strokeStyle = "rgba(92, 62, 32, 0.78)";
    ctx.lineWidth = 2.4 * scale;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(x + 4 * scale, y + 4 * scale, w - 8 * scale, h - 8 * scale, Math.max(1, radius - 2 * scale));
    ctx.strokeStyle = "rgba(214, 176, 112, 0.55)";
    ctx.lineWidth = 1.2 * scale;
    ctx.stroke();
    ctx.restore();

    const cap = 11 * scale;
    const tick = 3 * scale;
    ctx.fillStyle = "rgba(138, 98, 52, 0.88)";
    ctx.fillRect(x + tick, y + tick, cap, tick);
    ctx.fillRect(x + tick, y + tick, tick, cap);
    ctx.fillRect(x + w - cap - tick, y + tick, cap, tick);
    ctx.fillRect(x + w - tick * 2, y + tick, tick, cap);
    ctx.fillRect(x + tick, y + h - tick * 2, cap, tick);
    ctx.fillRect(x + tick, y + h - cap - tick, tick, cap);
    ctx.fillRect(x + w - cap - tick, y + h - tick * 2, cap, tick);
    ctx.fillRect(x + w - tick * 2, y + h - cap - tick, tick, cap);
  }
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

  const scale = kitScale();
  const chrome = kitChrome();
  const pad = chrome.fit === "face" ? facePad(panel) : {
    left: chrome.innerPad.left * scale,
    right: chrome.innerPad.right * scale,
    top: chrome.innerPad.top * scale,
    bottom: chrome.innerPad.bottom * scale,
  };
  const inner = {
    left: pad.left,
    top: pad.top,
    right: width - pad.right,
    bottom: height - pad.bottom,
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
        22 * scale,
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

  const paintFaceChrome = (
    frame: HTMLImageElement,
    paper: HTMLImageElement,
  ) => {
    // Same stack as the mat card back: full paper, then the matching frame.
    ctx.drawImage(paper, 0, 0, FRAME_FACE.width, FRAME_FACE.height, 0, 0, width, height);
    ctx.drawImage(frame, 0, 0, FRAME_FACE.width, FRAME_FACE.height, 0, 0, width, height);
  };

  try {
    const [frame, paper] = await Promise.all([
      loadImage(chrome.frameSrc),
      loadImage(chrome.paperSrc),
    ]);
    if (token !== paintToken) return;
    if (chrome.fit === "face") {
      paintFaceChrome(frame, paper);
    } else {
      // Paper sits under the frame so masked corner interiors stay parchment.
      paintPaper(paper);
      drawNineSlice(ctx, frame, width, height, scale, chrome);
      // Rounded parchment covers leftover inner-corner art and follows the rail curve.
      paintPaper(paper, true);
    }
    paintSlotWells(ctx, paper, panel);
  } catch {
    if (token !== paintToken) return;
    paintPaper(null);
    ctx.strokeStyle = chrome.fallbackStroke;
    ctx.lineWidth = 18 * scale;
    ctx.strokeRect(10 * scale, 10 * scale, width - 20 * scale, height - 20 * scale);
  }
}

function onPanelPointerDown(event: PointerEvent): void {
  if (event.button !== 0) return;
  const target = event.target as HTMLElement | null;
  if (target?.closest(".character-open-close")) return;
  if (target?.closest(".character-open-slot.is-filled")) return;
  const panel = panelEl;
  if (!panel) return;
  event.preventDefault();
  placePanelAbsolute();
  drag = {
    pointerId: event.pointerId,
    grabX: event.clientX,
    grabY: event.clientY,
    startLeft: panelLeft ?? 0,
    startTop: panelTop ?? 0,
  };
  try {
    panel.setPointerCapture(event.pointerId);
  } catch {
    // Synthetic pointers still drag through the window listeners.
  }
  panel.classList.add("is-dragging");
}

function onPanelPointerMove(event: PointerEvent): void {
  if (!drag || event.pointerId !== drag.pointerId) return;
  panelLeft = drag.startLeft + (event.clientX - drag.grabX);
  panelTop = drag.startTop + (event.clientY - drag.grabY);
  applyPanelPosition();
}

function onPanelPointerUp(event: PointerEvent): void {
  if (!drag || event.pointerId !== drag.pointerId) return;
  drag = null;
  panelEl?.classList.remove("is-dragging");
  try {
    panelEl?.releasePointerCapture(event.pointerId);
  } catch {
    // Capture may already be gone.
  }
}

function opaqueBounds(
  canvas: HTMLCanvasElement,
): { x: number; y: number; w: number; h: number } | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      if ((data[(y * width + x) * 4 + 3] ?? 0) < 24) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX || maxY < minY) return null;
  return {
    x: Math.max(0, minX - 1),
    y: Math.max(0, minY - 1),
    w: Math.min(width, maxX + 2) - Math.max(0, minX - 1),
    h: Math.min(height, maxY + 2) - Math.max(0, minY - 1),
  };
}

/** Same alternating yaw as a mat pile, so inventory stacks read as more than one card. */
const KIT_STACK_FAN_STEP_DEG = 3.2;

function kitStackFanDeg(index: number, count: number): number {
  if (count <= 1 || index === 0) return 0;
  const sign = index % 2 === 1 ? 1 : -1;
  return sign * Math.ceil(index / 2) * KIT_STACK_FAN_STEP_DEG;
}

function applySlotFacePose(
  layer: HTMLElement,
  width: number,
  height: number,
  left: number,
  top: number,
  fanDeg: number,
): void {
  layer.style.width = `${width}px`;
  layer.style.height = `${height}px`;
  layer.style.left = `${left}px`;
  layer.style.top = `${top}px`;
  layer.style.transformOrigin = "center center";
  layer.style.transform = fanDeg === 0 ? "none" : `rotate(${fanDeg}deg)`;
}

function fitFilledSlotFaces(): void {
  if (!gridEl) return;
  for (const slot of gridEl.querySelectorAll<HTMLElement>(
    ".character-open-slot.is-filled",
  )) {
    const faces = [
      ...slot.querySelectorAll<HTMLCanvasElement>(".character-open-slot-face"),
    ];
    const face = faces[faces.length - 1];
    if (!face) continue;
    const bounds = opaqueBounds(face);
    const slotW = slot.clientWidth;
    const slotH = slot.clientHeight;
    if (!bounds || slotW < 1 || slotH < 1 || bounds.w < 1 || bounds.h < 1) {
      continue;
    }
    const cover = Math.max(slotW / bounds.w, slotH / bounds.h);
    const width = face.width * cover;
    const height = face.height * cover;
    const left = (slotW - bounds.w * cover) / 2 - bounds.x * cover;
    const top = (slotH - bounds.h * cover) / 2 - bounds.y * cover;
    const peek = Math.max(4, slotH * 0.045);
    faces.forEach((layer, index) => {
      const under = faces.length - 1 - index;
      applySlotFacePose(
        layer,
        width,
        height,
        left,
        top + under * peek,
        kitStackFanDeg(index, faces.length),
      );
    });
    const type = slot.querySelector<HTMLElement>(".character-open-slot-type");
    if (!type) continue;
    applySlotFacePose(
      type,
      width,
      height,
      left,
      top,
      kitStackFanDeg(faces.length - 1, faces.length),
    );
  }
}

function onWindowResize(): void {
  if (!isCharacterOpen()) return;
  layoutKitPanel();
  applyPanelPosition();
  fitFilledSlotFaces();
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
  titleEl = root.querySelector(".character-open-title");
  gridEl = root.querySelector(".character-open-grid");
  frameCanvas = root.querySelector(".character-open-frame");
  const closeBtn = root.querySelector(".character-open-close");
  closeBtn?.addEventListener("click", () => handles?.onClose());
  panelEl?.addEventListener("pointerdown", onPanelPointerDown);
  window.addEventListener("pointermove", onPanelPointerMove);
  window.addEventListener("pointerup", onPanelPointerUp);
  window.addEventListener("pointercancel", onPanelPointerUp);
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
  panelEl?.classList.remove("is-dragging");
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
  frameSeries?: "character.armor",
  side?: CharacterSide,
): void {
  const overlay = ensureRoot();
  const switched = openCharacterId !== characterInstanceId;
  openCharacterId = characterInstanceId;
  openQuality = quality;
  openFrameSeries = frameSeries;
  openSide = side;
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
      const stackCanvases =
        slot.stackCanvases && slot.stackCanvases.length > 0
          ? slot.stackCanvases
          : slot.canvas
            ? [slot.canvas]
            : [];
      cell.classList.toggle("is-filled", stackCanvases.length > 0);
      cell.classList.toggle("is-stacked", stackCanvases.length > 1);
      const label = document.createElement("span");
      label.className = "character-open-slot-label";
      label.textContent = slot.label;
      cell.appendChild(label);
      if (stackCanvases.length > 0) {
        stackCanvases.forEach((source, index) => {
          const face = document.createElement("canvas");
          face.className = "character-open-slot-face";
          face.classList.toggle("is-stack-under", index < stackCanvases.length - 1);
          face.width = source.width;
          face.height = source.height;
          const ctx = face.getContext("2d");
          ctx?.drawImage(source, 0, 0);
          cell.appendChild(face);
        });
        if (slot.faceText) {
          const type = document.createElement("div");
          type.className = "character-open-slot-type";
          const itemQuality = slot.faceText.qualityId ?? "plain";
          const levelBox = frameBoxCss(seriesWellBox(seriesStaticWell("item", itemQuality)));
          const level = document.createElement("span");
          level.className = "character-open-slot-type-level";
          level.style.left = levelBox.left;
          level.style.top = levelBox.top;
          level.style.width = levelBox.width;
          level.style.height = levelBox.height;
          if (slot.faceText.tipTitle && slot.faceText.tipDetail) {
            level.classList.add("hotzone");
            level.tabIndex = 0;
            bindHotZone(level, slot.faceText.tipTitle, slot.faceText.tipDetail);
          }
          type.append(level);
          for (const zone of slot.faceText.iconZones ?? []) {
            const icon = document.createElement("span");
            icon.className = "character-open-slot-type-icon hotzone";
            const box = frameBoxCss(zone.box);
            icon.style.left = box.left;
            icon.style.top = box.top;
            icon.style.width = box.width;
            icon.style.height = box.height;
            bindHotZone(icon, zone.title, zone.detail);
            type.append(icon);
          }
          cell.appendChild(type);
        }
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
  layoutKitPanel();
  applyPanelPosition();
  fitFilledSlotFaces();
  void paintKitChrome();
  requestAnimationFrame(() => {
    if (!isCharacterOpen()) return;
    layoutKitPanel();
    applyPanelPosition();
    fitFilledSlotFaces();
    void paintKitChrome();
  });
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
  cell.classList.remove("is-filled", "is-stacked");
  cell.querySelectorAll(".character-open-slot-face").forEach((node) => {
    node.remove();
  });
  cell.querySelector(".character-open-slot-type")?.remove();
}

export function characterOpenSlotRect(
  slotId: CharacterKitSlotId,
): DOMRect | null {
  const cell = gridEl?.querySelector<HTMLElement>(
    `.character-open-slot[data-slot-id="${slotId}"]`,
  );
  return cell ? cell.getBoundingClientRect() : null;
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
