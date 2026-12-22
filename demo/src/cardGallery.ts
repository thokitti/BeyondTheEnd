import { assembleItemCard } from "./cards/assembleItemCard";
import { assembleLocationCard } from "./cards/assembleLocationCard";
import { IRON_PIPE_CARDS } from "./itemData";
import { preloadLocationArt } from "./cards/paintLocationFace";
import {
  ALL_LOCATIONS,
  ART_PATHS,
  BUILDING_LOCATIONS,
  FRAME_NAME_BOX,
  STARTER_LOCATIONS,
  frameBoxCss,
} from "./locationData";
import { bindDomCardInspect } from "./cardZoom";
import { formatBindCode, getBinding } from "./keybinds";
import { loadCardsUi, saveCardsUi, type CardsUiState } from "./session";

export type CardGalleryOptions = {
  onClose: () => void;
};

type SwimlaneDef = {
  id: string;
  title: string;
  /** Build cards into the lane row; empty = placeholder. */
  populate: (row: HTMLElement) => void;
};

const ZOOM_MIN = 0.35;
const ZOOM_MAX = 2.75;
const ZOOM_STEP = 0.08;

let rootEl: HTMLElement | null = null;
let viewportEl: HTMLElement | null = null;
let onKey: ((e: KeyboardEvent) => void) | null = null;
let onWheel: ((e: WheelEvent) => void) | null = null;
let persistTimer: number | null = null;
let unbindInspect: (() => void) | null = null;

const SWIMLANES: SwimlaneDef[] = [
  {
    id: "locations-external",
    title: "Locations — external",
    populate: (row) => {
      for (const loc of STARTER_LOCATIONS) {
        row.appendChild(makeLocationSlot(loc));
      }
    },
  },
  {
    id: "locations-buildings",
    title: "Locations — buildings",
    populate: (row) => {
      for (const loc of BUILDING_LOCATIONS) {
        row.appendChild(makeLocationSlot(loc));
      }
    },
  },
  {
    id: "characters",
    title: "Characters",
    populate: (row) => {
      row.appendChild(
        makeFrameSlot("CHARACTER", ART_PATHS.characterKeyed, "character"),
      );
    },
  },
  {
    id: "items",
    title: "Items",
    populate: (row) => {
      row.appendChild(makeFrameSlot("ITEM", ART_PATHS.itemKeyed, "item"));
      for (const item of IRON_PIPE_CARDS) {
        row.appendChild(makeItemSlot(item));
      }
    },
  },
  {
    id: "events",
    title: "Events",
    populate: (row) => {
      row.appendChild(makeFrameSlot("EVENT", ART_PATHS.eventKeyed, "event"));
    },
  },
  {
    id: "blueprints",
    title: "Blueprints",
    populate: (row) => {
      row.appendChild(
        makeFrameSlot("BLUEPRINT", ART_PATHS.blueprintKeyed, "blueprint"),
      );
    },
  },
];

function makeLocationSlot(loc: (typeof STARTER_LOCATIONS)[number]): HTMLElement {
  const slot = document.createElement("div");
  slot.className = "card-gallery-slot";
  slot.appendChild(assembleLocationCard(loc));
  const cap = document.createElement("p");
  cap.className = "card-gallery-caption";
  cap.textContent = loc.id;
  slot.appendChild(cap);
  return slot;
}

function makeItemSlot(item: (typeof IRON_PIPE_CARDS)[number]): HTMLElement {
  const slot = document.createElement("div");
  slot.className = "card-gallery-slot";
  slot.appendChild(assembleItemCard(item));
  const cap = document.createElement("p");
  cap.className = "card-gallery-caption";
  cap.textContent = item.id;
  slot.appendChild(cap);
  return slot;
}

function makeFrameSlot(label: string, frameSrc: string, id: string): HTMLElement {
  const slot = document.createElement("div");
  slot.className = "card-gallery-slot";
  const card = document.createElement("article");
  card.className = "loc-card";
  const nameCss = frameBoxCss(FRAME_NAME_BOX);
  card.innerHTML = `
    <div class="loc-card-visual">
      <img class="loc-card-frame" alt="" draggable="false" />
    </div>
    <div class="loc-card-nameplate">
      <h2 class="loc-card-name"></h2>
    </div>
  `;
  const frame = card.querySelector<HTMLImageElement>(".loc-card-frame");
  const nameplate = card.querySelector<HTMLElement>(".loc-card-nameplate");
  const nameEl = card.querySelector(".loc-card-name");
  if (!frame || !nameplate || !nameEl) {
    throw new Error("frame preview markup incomplete");
  }
  frame.src = frameSrc;
  nameEl.textContent = label;
  Object.assign(nameplate.style, {
    left: nameCss.left,
    top: nameCss.top,
    width: nameCss.width,
    height: nameCss.height,
  });
  slot.appendChild(card);
  const cap = document.createElement("p");
  cap.className = "card-gallery-caption";
  cap.textContent = id;
  slot.appendChild(cap);
  return slot;
}

export function startCardGallery(options: CardGalleryOptions): void {
  stopCardGallery();

  const saved = loadCardsUi();

  const root = document.createElement("div");
  root.id = "card-gallery";
  root.className = "card-gallery-root";
  root.innerHTML = `
    <header class="card-gallery-bar">
      <button type="button" class="card-gallery-back" id="card-gallery-back">← Menu</button>
      <h1 class="card-gallery-title">Cards</h1>
      <div class="card-gallery-zoom" id="cg-zoom-label" title="Wheel to change · note the % when cards become readable">
        <span class="card-gallery-zoom-key">Zoom</span>
        <span class="card-gallery-zoom-value">100%</span>
      </div>
      <div class="card-gallery-toggles">
        <label class="card-gallery-toggle">
          <input type="checkbox" id="cg-debug-regions" />
          Region outlines
        </label>
        <label class="card-gallery-toggle">
          <input type="checkbox" id="cg-debug-captions" checked />
          Card ids
        </label>
        <label class="card-gallery-toggle">
          <input type="checkbox" id="cg-debug-empty-lanes" checked />
          Empty lanes
        </label>
      </div>
    </header>
    <div class="card-gallery-viewport" id="card-gallery-viewport">
      <div class="card-gallery-stage" id="card-gallery-stage"></div>
    </div>
    <p class="card-gallery-hint">Scroll wheel to zoom · Hold ${formatBindCode(getBinding("inspectCard"))} and hover a card to inspect · Esc / Menu to leave</p>
  `;

  const stage = root.querySelector<HTMLElement>("#card-gallery-stage");
  const viewport = root.querySelector<HTMLElement>("#card-gallery-viewport");
  const back = root.querySelector<HTMLButtonElement>("#card-gallery-back");
  const togRegions = root.querySelector<HTMLInputElement>("#cg-debug-regions");
  const togCaptions = root.querySelector<HTMLInputElement>("#cg-debug-captions");
  const togEmpty = root.querySelector<HTMLInputElement>("#cg-debug-empty-lanes");
  const zoomLabel = root.querySelector<HTMLElement>("#cg-zoom-label");
  if (
    !stage ||
    !viewport ||
    !back ||
    !togRegions ||
    !togCaptions ||
    !togEmpty ||
    !zoomLabel
  ) {
    throw new Error("card-gallery markup incomplete");
  }

  for (const lane of SWIMLANES) {
    const section = document.createElement("section");
    section.className = "card-gallery-lane";
    section.dataset.lane = lane.id;
    const heading = document.createElement("h2");
    heading.className = "card-gallery-lane-title";
    heading.textContent = lane.title;
    const row = document.createElement("div");
    row.className = "card-gallery-lane-row";
    lane.populate(row);
    section.appendChild(heading);
    section.appendChild(row);
    stage.appendChild(section);
  }

  let zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, saved.zoom));

  const readState = (): CardsUiState => ({
    zoom,
    debugRegions: togRegions.checked,
    showCaptions: togCaptions.checked,
    showEmptyLanes: togEmpty.checked,
    scrollLeft: viewport.scrollLeft,
    scrollTop: viewport.scrollTop,
  });

  const persistSoon = () => {
    if (persistTimer !== null) window.clearTimeout(persistTimer);
    persistTimer = window.setTimeout(() => {
      persistTimer = null;
      saveCardsUi(readState());
    }, 80);
  };

  const applyZoom = () => {
    stage.style.transform = `scale(${zoom})`;
    const pct = Math.round(zoom * 100);
    const valueEl = zoomLabel.querySelector(".card-gallery-zoom-value");
    if (valueEl) valueEl.textContent = `${pct}%`;
    else zoomLabel.textContent = `Zoom ${pct}%`;
    persistSoon();
  };
  applyZoom();

  togRegions.checked = saved.debugRegions;
  togCaptions.checked = saved.showCaptions;
  togEmpty.checked = saved.showEmptyLanes;
  root.classList.toggle("debug-regions", togRegions.checked);
  root.classList.toggle("hide-captions", !togCaptions.checked);
  root.classList.toggle("hide-empty-lanes", !togEmpty.checked);

  onWheel = (e: WheelEvent) => {
    if (!rootEl?.isConnected) return;
    e.preventDefault();
    const dir = e.deltaY > 0 ? -1 : 1;
    zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom + dir * ZOOM_STEP));
    applyZoom();
  };
  viewportEl = viewport;
  viewport.addEventListener("wheel", onWheel, { passive: false });
  viewport.addEventListener("scroll", persistSoon, { passive: true });

  togRegions.addEventListener("change", () => {
    root.classList.toggle("debug-regions", togRegions.checked);
    persistSoon();
  });
  togCaptions.addEventListener("change", () => {
    root.classList.toggle("hide-captions", !togCaptions.checked);
    persistSoon();
  });
  togEmpty.addEventListener("change", () => {
    root.classList.toggle("hide-empty-lanes", !togEmpty.checked);
    persistSoon();
  });

  const close = () => {
    saveCardsUi(readState());
    stopCardGallery();
    options.onClose();
  };
  back.addEventListener("click", close);
  onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };
  window.addEventListener("keydown", onKey);

  rootEl = root;
  document.querySelector("#app")?.appendChild(root);
  unbindInspect = bindDomCardInspect(root);

  // Restore scroll after layout
  requestAnimationFrame(() => {
    viewport.scrollLeft = saved.scrollLeft;
    viewport.scrollTop = saved.scrollTop;
  });

  void preloadLocationArt(ALL_LOCATIONS);
}

export function stopCardGallery(): void {
  if (persistTimer !== null) {
    window.clearTimeout(persistTimer);
    persistTimer = null;
  }
  if (onKey) {
    window.removeEventListener("keydown", onKey);
    onKey = null;
  }
  if (onWheel && viewportEl) {
    viewportEl.removeEventListener("wheel", onWheel as EventListener);
    onWheel = null;
  }
  viewportEl = null;
  unbindInspect?.();
  unbindInspect = null;
  rootEl?.remove();
  rootEl = null;
}
