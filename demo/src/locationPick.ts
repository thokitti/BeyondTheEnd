import { hideCardTooltip } from "./cards/tooltip";
import { hideCardZoom, bindDomCardInspect } from "./cardZoom";
import { assembleLocationCard } from "./cards/assembleLocationCard";
import { preloadLocationArt } from "./cards/paintLocationFace";
import {
  STARTER_LOCATIONS,
  type StarterLocation,
} from "./locationData";

export type LocationPickCallbacks = {
  onPick: (location: StarterLocation) => void | Promise<void>;
  onLand?: () => void | Promise<void>;
  landingRect?: () => {
    left: number;
    top: number;
    width: number;
    height: number;
  } | null;
  onSettled?: () => void;
  onAbort?: () => void;
};

const FADE_MS = 480;
const REVEAL_MS = 520;
const DROP_MS = 720;
const HANDOFF_MS = 120;

let root: HTMLElement | null = null;
let callbacks: LocationPickCallbacks | null = null;
let unbindInspect: (() => void) | null = null;
let choosing = false;
let sequenceToken = 0;

export function startLocationPick(cb: LocationPickCallbacks): void {
  stopLocationPick();
  callbacks = cb;
  choosing = false;
  sequenceToken += 1;

  root = document.createElement("div");
  root.id = "location-pick";
  root.className = "location-pick-root";
  root.innerHTML = `
    <div class="location-pick-veil"></div>
    <div class="location-pick-panel">
      <h1 class="location-pick-title">Choose your first site</h1>
      <p class="location-pick-sub">Where does the colony begin? Always yields every work; % icons on Out are independent chances that cycle. Hover Out icons for details.</p>
      <div class="location-pick-grid"></div>
    </div>
  `;

  const grid = root.querySelector(".location-pick-grid");
  if (!grid) throw new Error("location pick grid missing");

  document.querySelector("#app")?.appendChild(root);
  unbindInspect = bindDomCardInspect(root);
  window.addEventListener("keydown", onGlobalKey);

  void preloadLocationArt(STARTER_LOCATIONS).then(() => {
    if (!root || !grid) return;
    for (const loc of STARTER_LOCATIONS) {
      grid.appendChild(createChoiceCard(loc));
    }
    const firstBtn = root.querySelector<HTMLButtonElement>(
      ".location-pick-choice",
    );
    firstBtn?.focus({ preventScroll: true });
  });
}

export function stopLocationPick(): void {
  sequenceToken += 1;
  choosing = false;
  window.removeEventListener("keydown", onGlobalKey);
  unbindInspect?.();
  unbindInspect = null;
  hideCardZoom();
  hideCardTooltip(0);
  root?.remove();
  root = null;
  callbacks = null;
}

function onGlobalKey(e: KeyboardEvent): void {
  if (e.key === "Escape") {
    const cb = callbacks;
    stopLocationPick();
    cb?.onAbort?.();
  }
}

function createChoiceCard(loc: StarterLocation): HTMLElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "location-pick-choice";
  btn.dataset.locationId = loc.id;
  btn.setAttribute("aria-label", `Choose ${loc.name}: ${loc.pickLine}`);

  const card = assembleLocationCard(loc);
  btn.appendChild(card);

  btn.addEventListener("click", () => {
    void chooseLocation(loc, btn);
  });

  return btn;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function wait(ms: number, token: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      if (token !== sequenceToken) {
        resolve();
        return;
      }
      resolve();
    }, ms);
  });
}

async function chooseLocation(
  loc: StarterLocation,
  selected: HTMLButtonElement,
): Promise<void> {
  if (!root || !callbacks || choosing) return;
  choosing = true;
  const token = sequenceToken;
  const cb = callbacks;
  hideCardZoom();
  unbindInspect?.();
  unbindInspect = null;

  root.classList.add("is-choosing");
  for (const choice of root.querySelectorAll<HTMLButtonElement>(
    ".location-pick-choice",
  )) {
    choice.disabled = true;
    if (choice === selected) {
      choice.classList.add("is-selected");
    } else {
      choice.classList.add("is-rejected");
    }
  }

  const boardReady = Promise.resolve(cb.onPick(loc));
  const reduce = prefersReducedMotion();
  await wait(reduce ? 0 : FADE_MS, token);
  if (token !== sequenceToken) return;

  await boardReady;
  if (token !== sequenceToken) return;

  root.classList.add("is-revealing");
  await wait(reduce ? 0 : REVEAL_MS, token);
  if (token !== sequenceToken) return;

  await flySelectedCard(selected, cb, reduce, token);
  if (token !== sequenceToken) return;

  await Promise.resolve(cb.onLand?.());
  if (token !== sequenceToken) return;

  selected.style.transition = reduce ? "none" : `opacity ${HANDOFF_MS}ms ease`;
  selected.style.opacity = "0";
  await wait(reduce ? 0 : HANDOFF_MS, token);
  if (token !== sequenceToken) return;

  const settled = cb.onSettled;
  stopLocationPick();
  settled?.();
}

async function flySelectedCard(
  selected: HTMLButtonElement,
  cb: LocationPickCallbacks,
  reduce: boolean,
  token: number,
): Promise<void> {
  const from = selected.getBoundingClientRect();
  const to = cb.landingRect?.() ?? {
    left: window.innerWidth * 0.5 - from.width * 0.22,
    top: window.innerHeight * 0.5 - from.height * 0.22,
    width: from.width * 0.44,
    height: from.height * 0.44,
  };

  selected.classList.add("is-flying");
  selected.style.left = `${from.left}px`;
  selected.style.top = `${from.top}px`;
  selected.style.width = `${from.width}px`;
  selected.style.height = `${from.height}px`;
  selected.style.transformOrigin = "0 0";

  const dx = to.left - from.left;
  const dy = to.top - from.top;
  const sx = to.width / Math.max(from.width, 1);
  const sy = to.height / Math.max(from.height, 1);
  const landed = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;

  if (reduce) {
    selected.style.transform = landed;
    return;
  }

  const drop = selected.animate(
    [
      { transform: "translate(0px, 0px) scale(1, 1)" },
      { transform: landed },
    ],
    {
      duration: DROP_MS,
      easing: "cubic-bezier(0.22, 0.72, 0.18, 1)",
      fill: "forwards",
    },
  );
  await drop.finished.catch(() => undefined);
  if (token !== sequenceToken) return;
  selected.style.transform = landed;
}
