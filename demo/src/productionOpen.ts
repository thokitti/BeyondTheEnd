/** Open production building: compact seat 3×3 over reserved card slots. */

import { FRAME_FACE } from "./cardFrame";
import {
  PRODUCTION_SEAT_FIELDS,
  RESOURCE_SEAT_MODE_LABEL,
  defaultProductionSeatModes,
  seatTowardCenterDeg,
  type ProductionSeatField,
  type ResourceSeatMode,
} from "./productionSeats";
import {
  locationBackField,
  locationBackFrameSrc,
  locationBackPaperSrc,
  type LocationFrameKey,
} from "./locationFrame";

export type ProductionOpenHandles = {
  onClose: () => void;
  onToggleSeat: (fieldIndex: number) => void;
};

const KIT_DESIGN_W = 560;
const KIT_VIEW_MARGIN = 36;

type KitRail = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

let root: HTMLElement | null = null;
let panelEl: HTMLElement | null = null;
let titleEl: HTMLElement | null = null;
let flowEl: HTMLElement | null = null;
let bayEl: HTMLElement | null = null;
let frameCanvas: HTMLCanvasElement | null = null;
let handles: ProductionOpenHandles | null = null;
let openLocationId: number | null = null;
let openFrame: LocationFrameKey = { quality: "crude" };
let openModes: ResourceSeatMode[] = defaultProductionSeatModes();
let openBuildingFace: HTMLCanvasElement | null = null;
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

function chromeRail(): KitRail {
  const field = locationBackField(openFrame);
  return {
    left: field.left,
    right: FRAME_FACE.width - field.right,
    top: field.top,
    bottom: FRAME_FACE.height - field.bottom,
  };
}

function facePad(panel: HTMLElement): KitRail {
  const rail = chromeRail();
  const width = Math.max(1, panel.clientWidth || panel.offsetWidth);
  const height = Math.max(1, panel.clientHeight || panel.offsetHeight);
  return {
    left: rail.left * (width / FRAME_FACE.width),
    right: rail.right * (width / FRAME_FACE.width),
    top: rail.top * (height / FRAME_FACE.height),
    bottom: rail.bottom * (height / FRAME_FACE.height),
  };
}

function applyPadding(): void {
  const panel = panelEl;
  if (!panel) return;
  const pad = facePad(panel);
  panel.style.padding = `${pad.top}px ${pad.right}px ${pad.bottom}px ${pad.left}px`;
}

function kitScale(): number {
  const raw = panelEl
    ? getComputedStyle(panelEl).getPropertyValue("--kit-scale").trim()
    : "1";
  const scale = Number(raw);
  return Number.isFinite(scale) && scale > 0 ? scale : 1;
}

function layoutPanel(): void {
  const panel = panelEl;
  if (!panel) return;
  panel.style.setProperty("--kit-scale", "1");
  panel.style.width = `${KIT_DESIGN_W}px`;
  panel.style.height = "auto";
  applyPadding();
  const designH = Math.max(1, panel.offsetHeight);
  const availW = Math.max(1, window.innerWidth - KIT_VIEW_MARGIN * 2);
  const availH = Math.max(1, window.innerHeight - KIT_VIEW_MARGIN * 2);
  const scale = Math.min(1, availW / KIT_DESIGN_W, availH / designH);
  panel.style.setProperty("--kit-scale", String(scale));
  panel.style.width = `${KIT_DESIGN_W * scale}px`;
  panel.style.height = `${designH * scale}px`;
  applyPadding();
  const fittedH = Math.max(1, panel.offsetHeight);
  panel.style.height = `${fittedH}px`;
  applyPadding();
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

function paintSlotWells(
  ctx: CanvasRenderingContext2D,
  paper: HTMLImageElement | null,
  panel: HTMLElement,
): void {
  if (!flowEl || !bayEl) return;
  const panelRect = panel.getBoundingClientRect();
  const slots = [
    ...flowEl.querySelectorAll<HTMLElement>(".production-open-flow-slot"),
    ...bayEl.querySelectorAll<HTMLElement>(".production-open-bay-slot"),
  ];
  for (const slot of slots) {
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
    ctx.roundRect(
      x + 1.5 * scale,
      y + 1.5 * scale,
      w - 3 * scale,
      h - 3 * scale,
      Math.max(1, radius - scale),
    );
    ctx.strokeStyle = "rgba(92, 62, 32, 0.78)";
    ctx.lineWidth = 2.4 * scale;
    ctx.stroke();
    ctx.restore();
  }
}

async function paintChrome(): Promise<void> {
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

  try {
    const [frame, paper] = await Promise.all([
      loadImage(locationBackFrameSrc(openFrame)),
      loadImage(locationBackPaperSrc(openFrame)),
    ]);
    if (token !== paintToken) return;
    ctx.drawImage(paper, 0, 0, FRAME_FACE.width, FRAME_FACE.height, 0, 0, width, height);
    ctx.drawImage(frame, 0, 0, FRAME_FACE.width, FRAME_FACE.height, 0, 0, width, height);
    paintSlotWells(ctx, paper, panel);
  } catch {
    if (token !== paintToken) return;
    ctx.fillStyle = "#d8c7a4";
    ctx.fillRect(8, 8, width - 16, height - 16);
    ctx.strokeStyle = "#6a4a32";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, width - 20, height - 20);
  }
}

function onPanelPointerDown(event: PointerEvent): void {
  if (event.button !== 0) return;
  const target = event.target as HTMLElement | null;
  if (target?.closest(".production-open-close")) return;
  if (target?.closest(".production-open-flow-slot")) return;
  if (target?.closest(".production-open-bay-slot")) return;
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

function onWindowResize(): void {
  if (!isProductionOpen()) return;
  layoutPanel();
  applyPanelPosition();
  void paintChrome();
}

function arrowMarkup(deg: number, kind: "in" | "out"): string {
  return `<svg class="production-open-arrow is-${kind}" viewBox="0 0 24 24" style="transform: rotate(${deg}deg)" aria-hidden="true"><path d="M3 10.2h11.2V6.4L21.2 12l-7 5.6v-3.8H3z"/></svg>`;
}

function noneMarkup(): string {
  return `<svg class="production-open-none" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M7.2 16.8 16.8 7.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
}

function seatIconMarkup(field: ProductionSeatField, mode: ResourceSeatMode): string {
  if (mode === "none") return noneMarkup();
  const inward = seatTowardCenterDeg(field.dx, field.dz);
  if (mode === "input") return arrowMarkup(inward, "in");
  if (mode === "output") return arrowMarkup(inward + 180, "out");
  return `${arrowMarkup(inward, "in")}${arrowMarkup(inward + 180, "out")}`;
}

function renderFlow(): void {
  if (!flowEl) return;
  flowEl.replaceChildren();
  for (const field of PRODUCTION_SEAT_FIELDS) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "production-open-flow-slot";
    cell.dataset.fieldIndex = String(field.index);
    if (field.center) {
      cell.classList.add("is-building");
      cell.disabled = true;
      cell.setAttribute("aria-label", "Production building");
      if (openBuildingFace) {
        const face = document.createElement("canvas");
        face.className = "production-open-slot-face";
        face.width = openBuildingFace.width;
        face.height = openBuildingFace.height;
        face.getContext("2d")?.drawImage(openBuildingFace, 0, 0);
        cell.appendChild(face);
      }
    } else {
      const mode = openModes[field.index] ?? "both";
      cell.classList.add(`is-mode-${mode}`);
      cell.setAttribute(
        "aria-label",
        `${field.label} field, ${RESOURCE_SEAT_MODE_LABEL[mode]}. Click to change.`,
      );
      const icons = document.createElement("span");
      icons.className = "production-open-flow-icons";
      icons.innerHTML = seatIconMarkup(field, mode);
      cell.appendChild(icons);
      cell.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        handles?.onToggleSeat(field.index);
      });
    }
    flowEl.appendChild(cell);
  }
}

function renderBay(): void {
  if (!bayEl) return;
  bayEl.replaceChildren();
  for (let i = 0; i < 3; i++) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "production-open-bay-slot";
    cell.disabled = true;
    cell.setAttribute("aria-label", "Reserved card slot");
    bayEl.appendChild(cell);
  }
}

function ensureRoot(): HTMLElement {
  if (root && document.body.contains(root)) return root;
  root = document.createElement("div");
  root.id = "production-open";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = `
    <div class="production-open-panel" role="dialog" aria-modal="false" aria-label="Production seats">
      <canvas class="production-open-frame" aria-hidden="true"></canvas>
      <header class="production-open-head">
        <h2 class="production-open-title"></h2>
        <button type="button" class="production-open-close" aria-label="Close production seats">Close</button>
      </header>
      <div class="production-open-flow"></div>
      <div class="production-open-bay"></div>
      <p class="production-open-hint">Click a field to cycle Both, In, Out, None.</p>
    </div>
  `;
  panelEl = root.querySelector(".production-open-panel");
  titleEl = root.querySelector(".production-open-title");
  flowEl = root.querySelector(".production-open-flow");
  bayEl = root.querySelector(".production-open-bay");
  frameCanvas = root.querySelector(".production-open-frame");
  const closeBtn = root.querySelector(".production-open-close");
  closeBtn?.addEventListener("click", () => handles?.onClose());
  panelEl?.addEventListener("pointerdown", onPanelPointerDown);
  window.addEventListener("pointermove", onPanelPointerMove);
  window.addEventListener("pointerup", onPanelPointerUp);
  window.addEventListener("pointercancel", onPanelPointerUp);
  window.addEventListener("resize", onWindowResize);
  document.body.appendChild(root);
  return root;
}

export function bindProductionOpen(next: ProductionOpenHandles): void {
  handles = next;
}

export function isProductionOpen(): boolean {
  return openLocationId !== null;
}

export function openProductionIdValue(): number | null {
  return openLocationId;
}

export function hideProductionOpen(): void {
  openLocationId = null;
  drag = null;
  panelLeft = null;
  panelTop = null;
  panelEl?.classList.remove("is-dragging");
  if (!root) return;
  root.classList.remove("is-on");
  root.setAttribute("aria-hidden", "true");
  applyPanelPosition();
}

export function showProductionOpen(
  locationInstanceId: number,
  name: string,
  frame: LocationFrameKey,
  modes: readonly ResourceSeatMode[],
  buildingFace: HTMLCanvasElement | null,
): void {
  const overlay = ensureRoot();
  const switched = openLocationId !== locationInstanceId;
  openLocationId = locationInstanceId;
  openFrame = { quality: frame.quality, frame: frame.frame };
  openModes = [...modes];
  openBuildingFace = buildingFace;
  if (switched) {
    panelLeft = null;
    panelTop = null;
  }
  if (titleEl) titleEl.textContent = name;
  renderFlow();
  renderBay();
  overlay.classList.add("is-on");
  overlay.setAttribute("aria-hidden", "false");
  layoutPanel();
  applyPanelPosition();
  void paintChrome();
  requestAnimationFrame(() => {
    if (!isProductionOpen()) return;
    layoutPanel();
    applyPanelPosition();
    void paintChrome();
  });
}

export function pointerOverProductionOpen(
  clientX: number,
  clientY: number,
): boolean {
  const el = document.elementFromPoint(clientX, clientY);
  return Boolean(el?.closest("#production-open .production-open-panel"));
}
