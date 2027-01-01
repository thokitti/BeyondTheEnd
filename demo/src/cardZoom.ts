import { hideCardTooltip } from "./cards/tooltip";
import { isActionHeld, subscribeKeybinds } from "./keybinds";

const HIDE_MS = 240;
const SIDE_HYSTERESIS = 0.08;

let overlay: HTMLElement | null = null;
let stage: HTMLElement | null = null;
let shownKey = "";
/** The card whose sharp picture is on show or being painted. */
let sharpGroup: string | null = null;
let visible = false;
let hiding = false;
let hideTimer: number | null = null;
let pointerX = window.innerWidth * 0.5;
let previewSide: "left" | "right" = "right";
let trackingPointer = false;

function ensurePointerTracking(): void {
  if (trackingPointer) return;
  trackingPointer = true;
  window.addEventListener(
    "pointermove",
    (event) => {
      pointerX = event.clientX;
      if (visible) applyPlacement();
    },
    { passive: true },
  );
  window.addEventListener("resize", () => {
    if (visible) applyPlacement();
  });
}

function sideForPointer(x: number): "left" | "right" {
  const mid = window.innerWidth * 0.5;
  const slack = window.innerWidth * SIDE_HYSTERESIS;
  if (x < mid - slack) return "right";
  if (x > mid + slack) return "left";
  return previewSide;
}

function applyPlacement(): void {
  if (!overlay) return;
  previewSide = sideForPointer(pointerX);
  overlay.dataset.side = previewSide;
}

function clearHideTimer(): void {
  if (hideTimer === null) return;
  window.clearTimeout(hideTimer);
  hideTimer = null;
}

function ensureOverlay(): { overlay: HTMLElement; stage: HTMLElement } {
  ensurePointerTracking();
  if (overlay && stage && document.body.contains(overlay)) {
    return { overlay, stage };
  }
  overlay = document.createElement("div");
  overlay.id = "card-zoom";
  overlay.dataset.side = previewSide;
  overlay.setAttribute("aria-hidden", "true");
  const dock = document.createElement("div");
  dock.className = "card-zoom-dock";
  stage = document.createElement("div");
  stage.className = "card-zoom-stage";
  dock.appendChild(stage);
  overlay.appendChild(dock);
  document.body.appendChild(overlay);
  return { overlay, stage };
}

function copyCanvas(source: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.drawImage(source, 0, 0);
  canvas.className = "card-zoom-face";
  return canvas;
}

function present(key: string, node: HTMLElement, refresh = false): void {
  const host = ensureOverlay();
  const wasVisible = visible && host.overlay.classList.contains("is-on");
  clearHideTimer();
  hiding = false;
  hideCardTooltip(0);
  applyPlacement();
  if (refresh || shownKey !== key || host.stage.childElementCount === 0) {
    host.stage.replaceChildren(node);
    shownKey = key;
  }
  host.overlay.setAttribute("aria-hidden", "false");
  visible = true;
  if (wasVisible) {
    host.overlay.classList.add("is-on");
    return;
  }
  host.overlay.classList.remove("is-on");
  requestAnimationFrame(() => {
    if (!visible || !overlay) return;
    overlay.classList.add("is-on");
  });
}

function alreadyShowing(key: string): boolean {
  return shownKey === key && visible;
}

/** How to paint the same face in more detail. `group` stays the same while the card is only repainted. */
export type SharperFace = { group: string; paint: () => Promise<HTMLCanvasElement> };

export function showCardZoomCanvas(
  source: HTMLCanvasElement,
  key: string,
  sharper?: SharperFace,
): void {
  if (alreadyShowing(key)) {
    applyPlacement();
    return;
  }
  // A repaint of the card on show keeps its sharp picture until the new one is ready.
  const repaint = sharper !== undefined && sharpGroup === sharper.group && visible;
  if (repaint) shownKey = key;
  else present(key, copyCanvas(source), true);
  sharpGroup = null;
  if (!sharper) return;
  const width = (stage?.clientWidth ?? 0) * window.devicePixelRatio;
  if (width <= source.width) {
    if (repaint) present(key, copyCanvas(source), true);
    return;
  }
  sharpGroup = sharper.group;
  void sharper
    .paint()
    .then((face) => {
      if (shownKey !== key || !visible) return;
      face.className = "card-zoom-face";
      stage?.replaceChildren(face);
    })
    .catch((error: unknown) => console.error(error));
}

export function showCardZoomElement(source: HTMLElement, key: string): void {
  if (alreadyShowing(key)) {
    applyPlacement();
    return;
  }
  const clone = source.cloneNode(true) as HTMLElement;
  clone.classList.add("card-zoom-face");
  clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  clone.querySelectorAll("button, a, input").forEach((el) => {
    el.setAttribute("tabindex", "-1");
  });
  present(key, clone);
}

export function hideCardZoom(): void {
  if (!overlay || (!visible && !hiding)) return;
  if (hiding) return;
  visible = false;
  hiding = true;
  overlay.classList.remove("is-on");
  overlay.setAttribute("aria-hidden", "true");
  clearHideTimer();
  hideTimer = window.setTimeout(() => {
    hideTimer = null;
    hiding = false;
    if (visible) return;
    stage?.replaceChildren();
    shownKey = "";
  }, HIDE_MS);
}

const zoomIds = new WeakMap<HTMLElement, number>();
let nextZoomId = 1;

function domZoomKey(card: HTMLElement): string {
  let id = zoomIds.get(card);
  if (id === undefined) {
    id = nextZoomId++;
    zoomIds.set(card, id);
  }
  return `dom:${id}`;
}

export function bindDomCardInspect(root: HTMLElement): () => void {
  let hovered: HTMLElement | null = null;
  let localX = 0;
  let localY = 0;
  let hasPointer = false;

  const cardFromPoint = (): HTMLElement | null => {
    if (!hasPointer) return hovered;
    const hit = document.elementFromPoint(localX, localY);
    if (!(hit instanceof Element) || !root.contains(hit)) return null;
    const card = hit.closest(".loc-card");
    return card instanceof HTMLElement && root.contains(card) ? card : null;
  };

  const sync = (): void => {
    hovered = cardFromPoint();
    if (!isActionHeld("inspectCard") || !hovered) {
      hideCardZoom();
      return;
    }
    const canvas = hovered.querySelector("canvas");
    if (canvas instanceof HTMLCanvasElement && canvas.width > 0) {
      showCardZoomCanvas(canvas, `${domZoomKey(hovered)}:canvas`);
      return;
    }
    showCardZoomElement(hovered, domZoomKey(hovered));
  };

  const onPointerMove = (event: PointerEvent): void => {
    localX = event.clientX;
    localY = event.clientY;
    pointerX = event.clientX;
    hasPointer = true;
    sync();
  };

  const onPointerLeave = (): void => {
    hovered = null;
    hasPointer = false;
    hideCardZoom();
  };

  root.addEventListener("pointermove", onPointerMove);
  root.addEventListener("pointerleave", onPointerLeave);
  const unsubscribe = subscribeKeybinds(sync);

  return () => {
    root.removeEventListener("pointermove", onPointerMove);
    root.removeEventListener("pointerleave", onPointerLeave);
    unsubscribe();
    hideCardZoom();
  };
}
