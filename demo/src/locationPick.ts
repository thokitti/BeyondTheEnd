import { bindDomCardInspect } from "./cardZoom";
import { assembleLocationCard } from "./cards/assembleLocationCard";
import { preloadLocationArt } from "./cards/paintLocationFace";
import {
  STARTER_LOCATIONS,
  type StarterLocation,
} from "./locationData";

export type LocationPickCallbacks = {
  onPick: (location: StarterLocation) => void;
  onAbort?: () => void;
};

let root: HTMLElement | null = null;
let callbacks: LocationPickCallbacks | null = null;
let unbindInspect: (() => void) | null = null;

export function startLocationPick(cb: LocationPickCallbacks): void {
  stopLocationPick();
  callbacks = cb;

  root = document.createElement("div");
  root.id = "location-pick";
  root.className = "location-pick-root";
  root.innerHTML = `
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
  window.removeEventListener("keydown", onGlobalKey);
  unbindInspect?.();
  unbindInspect = null;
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
  btn.setAttribute("aria-label", `Choose ${loc.name}: ${loc.pickLine}`);

  const card = assembleLocationCard(loc);
  btn.appendChild(card);

  btn.addEventListener("click", () => {
    const cb = callbacks;
    stopLocationPick();
    cb?.onPick(loc);
  });

  return btn;
}
