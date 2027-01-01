import { CHARACTER_SIDES, type CharacterSide } from "./armorFrame";
import { assembleBlueprintCard } from "./cards/assembleBlueprintCard";
import {
  assembleCharacterBack,
  assembleCharacterCard,
  repaintCharacterCard,
} from "./cards/assembleCharacterCard";
import { assembleItemCard } from "./cards/assembleItemCard";
import { assembleLocationCard } from "./cards/assembleLocationCard";
import { assembleTemplateCard } from "./cards/assembleTemplateCard";
import { paintCardBack } from "./cards/paintCardBack";
import { catalogCardById } from "./cardCatalog";
import { BLUEPRINT_CARDS } from "./blueprintData";
import {
  CORNER_CAP_COMPONENTS,
  FRAME_COMPONENTS,
  GALLERY_BACKGROUNDS,
  MAT_COMPONENTS,
  PAPER_COMPONENTS,
  TEMPLATE_SERIES,
  backgroundById,
  type LibraryComponent,
} from "./cardLibrary";
import {
  ARMOR_CHARACTER_CARDS,
  SIDE_CHARACTER_CARDS,
  ARMOR_STATIC_CARDS,
  CHARACTER_CARDS,
  type CharacterCard,
} from "./characterData";
import { QUALITY_STEPS } from "./cardFrame";
import {
  AMMO_CARDS,
  BACKPACK_CARDS,
  ALL_ITEM_CARDS,
  BULK_ITEM_CARDS,
  HELMET_CARDS,
  MELEE_WEAPON_CARDS,
  RANGED_WEAPON_CARDS,
} from "./itemData";
import { preloadLocationArt } from "./cards/paintLocationFace";
import {
  ALL_LOCATIONS,
  EXTERNAL_LOCATIONS,
  PRODUCTION_LOCATIONS,
  type StarterLocation,
} from "./locationData";
import { ITEM_FRAMES, itemFrameId, type ItemFrameId } from "./itemFrame";
import { LOCATION_FRAMES, type LocationFrameId } from "./locationFrame";
import { templatesForSeries, type TemplateCard } from "./templateData";
import { addFaceSection } from "./faceGallery";
import { hideCardTooltip } from "./cards/tooltip";
import { bindDomCardInspect } from "./cardZoom";
import { formatBindCode, getBinding } from "./keybinds";
import { loadCardsUi, saveCardsUi, type CardsUiState } from "./session";

export type CardGalleryOptions = {
  onClose: () => void;
};

type TreeNode = {
  id: string;
  label: string;
  children?: TreeNode[];
};

const ZOOM_MIN = 0.35;
const ZOOM_MAX = 2.75;
const ZOOM_STEP = 0.08;

let rootEl: HTMLElement | null = null;
let onKey: ((e: KeyboardEvent) => void) | null = null;
let onWheel: ((e: WheelEvent) => void) | null = null;
let persistTimer: number | null = null;
let unbindInspect: (() => void) | null = null;
let galleryXpFill = 0.62;

const GALLERY_XP_CARDS: CharacterCard[] = [
  ...CHARACTER_CARDS,
  ...ARMOR_CHARACTER_CARDS,
  ...SIDE_CHARACTER_CARDS,
];

function galleryXpCardById(id: string): CharacterCard | undefined {
  return GALLERY_XP_CARDS.find((card) => card.id === id);
}

function applyGalleryXpFill(progress: number): void {
  galleryXpFill = Math.min(1, Math.max(0, progress));
  for (const card of GALLERY_XP_CARDS) {
    card.xpProgress = galleryXpFill;
  }
}

function locationFrameTitle(id: LocationFrameId): string {
  const frame = LOCATION_FRAMES.find((entry) => entry.id === id)!;
  return `${frame.use === "external" ? "External" : "Building"} — ${frame.label}`;
}

function itemFrameTitle(id: ItemFrameId): string {
  const frame = ITEM_FRAMES.find((entry) => entry.id === id)!;
  return `${frame.use} — ${frame.label}`;
}

const TREE: TreeNode[] = [
  {
    id: "faces",
    label: "Faces",
    children: [
      { id: "faces.people", label: "People" },
      { id: "faces.enemies", label: "Enemies" },
    ],
  },
  {
    id: "components",
    label: "Components",
    children: [
      { id: "components.backgrounds", label: "Backgrounds" },
      { id: "components.papers", label: "Papers" },
      { id: "components.corners", label: "Corner caps" },
      { id: "components.frames", label: "Frames" },
    ],
  },
  {
    id: "templates",
    label: "Templates",
    children: [
      ...CHARACTER_SIDES.map((side) => ({
        id: `templates.side.${side.id}`,
        label: `Character — ${side.label}`,
      })),
      ...LOCATION_FRAMES.map((frame) => ({
        id: `templates.location-frame.${frame.id}`,
        label: locationFrameTitle(frame.id),
      })),
      ...ITEM_FRAMES.map((frame) => ({
        id: `templates.item-frame.${frame.id}`,
        label: itemFrameTitle(frame.id),
      })),
      ...TEMPLATE_SERIES.map((series) => ({
        id: `templates.${series.id}`,
        label: series.name,
      })),
    ],
  },
  {
    id: "cards",
    label: "Cards",
    children: [
      {
        id: "cards.characters",
        label: "Characters",
        children: CHARACTER_CARDS.map((card) => ({
          id: `cards.characters.${card.id}`,
          label: card.name,
        })),
      },
      {
        id: "cards.locations",
        label: "Locations",
        children: [
          {
            id: "cards.locations.external",
            label: "External",
            children: EXTERNAL_LOCATIONS.map((loc) => ({
              id: `cards.locations.external.${loc.id}`,
              label: loc.name,
            })),
          },
          {
            id: "cards.locations.production",
            label: "Production",
            children: PRODUCTION_LOCATIONS.map((loc) => ({
              id: `cards.locations.production.${loc.id}`,
              label: loc.name,
            })),
          },
        ],
      },
      {
        id: "cards.items",
        label: "Items",
        children: [
          {
            id: "cards.items.weapons",
            label: "Weapons",
            children: [
              {
                id: "cards.items.weapons.melee",
                label: "Melee",
                children: MELEE_WEAPON_CARDS.map((item) => ({
                  id: `cards.items.weapons.melee.${item.id}`,
                  label: item.name,
                })),
              },
              {
                id: "cards.items.weapons.ranged",
                label: "Ranged",
                children: RANGED_WEAPON_CARDS.map((item) => ({
                  id: `cards.items.weapons.ranged.${item.id}`,
                  label: item.name,
                })),
              },
            ],
          },
          {
            id: "cards.items.bulk",
            label: "Bulk",
            children: BULK_ITEM_CARDS.map((item) => ({
              id: `cards.items.bulk.${item.id}`,
              label: item.name,
            })),
          },
          {
            id: "cards.items.helmet",
            label: "Helmet",
            children: HELMET_CARDS.map((item) => ({
              id: `cards.items.helmet.${item.id}`,
              label: item.name,
            })),
          },
          {
            id: "cards.items.backpack",
            label: "Backpack",
            children: BACKPACK_CARDS.map((item) => ({
              id: `cards.items.backpack.${item.id}`,
              label: item.name,
            })),
          },
          {
            id: "cards.items.ammo",
            label: "Ammo",
            children: AMMO_CARDS.map((item) => ({
              id: `cards.items.ammo.${item.id}`,
              label: item.name,
            })),
          },
        ],
      },
      {
        id: "cards.blueprints",
        label: "Blueprints",
        children: BLUEPRINT_CARDS.map((card) => ({
          id: `cards.blueprints.${card.id}`,
          label: card.name,
        })),
      },
    ],
  },
];

function makeSlot(cardEl: HTMLElement, caption: string): HTMLElement {
  const slot = document.createElement("div");
  slot.className = "card-gallery-slot";
  slot.appendChild(cardEl);
  const cap = document.createElement("p");
  cap.className = "card-gallery-caption";
  cap.textContent = caption;
  slot.appendChild(cap);
  return slot;
}

function makeComponentSlot(component: LibraryComponent): HTMLElement {
  const slot = document.createElement("div");
  slot.className = "card-gallery-slot card-gallery-slot-component";
  const preview = document.createElement("div");
  preview.className = `card-gallery-component card-gallery-component-${component.kind}`;
  if (component.cssColor) preview.style.backgroundColor = component.cssColor;
  if (component.src) {
    preview.style.backgroundImage = `url("${component.src}")`;
  }
  slot.appendChild(preview);
  const cap = document.createElement("p");
  cap.className = "card-gallery-caption";
  cap.textContent = component.name;
  slot.appendChild(cap);
  return slot;
}

function makeLane(title: string, populate: (row: HTMLElement) => void): HTMLElement {
  const section = document.createElement("section");
  section.className = "card-gallery-lane";
  const heading = document.createElement("h2");
  heading.className = "card-gallery-lane-title";
  heading.textContent = title;
  const row = document.createElement("div");
  row.className = "card-gallery-lane-row";
  populate(row);
  if (!row.childElementCount) {
    const empty = document.createElement("p");
    empty.className = "card-gallery-empty";
    empty.textContent = "No entries yet";
    row.appendChild(empty);
  }
  section.appendChild(heading);
  section.appendChild(row);
  return section;
}

function makePlaceholderSlot(qualityLabel: string, caption: string): HTMLElement {
  const slot = document.createElement("div");
  slot.className = "card-gallery-slot";
  const blank = document.createElement("div");
  blank.className = "card-gallery-placeholder";
  blank.textContent = qualityLabel;
  slot.appendChild(blank);
  const cap = document.createElement("p");
  cap.className = "card-gallery-caption";
  cap.textContent = caption;
  slot.appendChild(cap);
  return slot;
}

function addTemplateLane(stage: HTMLElement, seriesId: TemplateCard["seriesId"], title: string): void {
  stage.appendChild(
    makeLane(title, (row) => {
      for (const card of templatesForSeries(seriesId)) {
        row.appendChild(makeSlot(assembleTemplateCard(card), card.id));
      }
    }),
  );
}

function addIronManSeriesLanes(stage: HTMLElement, title: string): void {
  stage.appendChild(
    makeLane(`${title} — XP`, (row) => {
      for (const step of QUALITY_STEPS) {
        const card = ARMOR_CHARACTER_CARDS.find(
          (entry) => entry.quality === step.id,
        );
        if (!card) {
          row.appendChild(
            makePlaceholderSlot(
              step.label,
              `template.character.armor.xp.${step.id}`,
            ),
          );
          continue;
        }
        card.xpProgress = galleryXpFill;
        row.appendChild(
          makeSlot(
            assembleCharacterCard(card),
            `template.character.armor.xp.${step.id}`,
          ),
        );
      }
    }),
  );
  stage.appendChild(
    makeLane(`${title} — static`, (row) => {
      for (const step of QUALITY_STEPS) {
        const card = ARMOR_STATIC_CARDS.find(
          (entry) => entry.quality === step.id,
        );
        if (!card) {
          row.appendChild(
            makePlaceholderSlot(
              step.label,
              `template.character.armor.static.${step.id}`,
            ),
          );
          continue;
        }
        row.appendChild(
          makeSlot(
            assembleCharacterCard(card),
            `template.character.armor.static.${step.id}`,
          ),
        );
      }
    }),
  );
  stage.appendChild(
    makeLane(`${title} — back`, (row) => {
      for (const step of QUALITY_STEPS) {
        const card = ARMOR_CHARACTER_CARDS.find(
          (entry) => entry.quality === step.id,
        );
        if (!card) {
          row.appendChild(
            makePlaceholderSlot(
              step.label,
              `template.character.armor.back.${step.id}`,
            ),
          );
          continue;
        }
        row.appendChild(
          makeSlot(
            assembleCharacterBack(card),
            `template.character.armor.back.${step.id}`,
          ),
        );
      }
    }),
  );
}

function addSideLanes(stage: HTMLElement, side: CharacterSide, title: string): void {
  const cards = SIDE_CHARACTER_CARDS.filter((card) => card.side === side);
  stage.appendChild(
    makeLane(`${title} — front`, (row) => {
      for (const card of cards) {
        card.xpProgress = galleryXpFill;
        row.appendChild(makeSlot(assembleCharacterCard(card), card.id));
      }
    }),
  );
  stage.appendChild(
    makeLane(`${title} — back`, (row) => {
      for (const card of cards) {
        row.appendChild(makeSlot(assembleCharacterBack(card), `${card.id}.back`));
      }
    }),
  );
}

function repaintDrawnXpCards(stage: HTMLElement): void {
  for (const face of stage.querySelectorAll<HTMLElement>(
    '[data-character-id][data-face="front"]',
  )) {
    const id = face.dataset.characterId;
    if (!id) continue;
    const card = galleryXpCardById(id);
    if (!card) continue;
    card.xpProgress = galleryXpFill;
    repaintCharacterCard(face, card);
  }
}

function makeCanvasSlot(paint: () => Promise<HTMLCanvasElement>, caption: string): HTMLElement {
  const slot = document.createElement("div");
  slot.className = "card-gallery-slot";
  const root = document.createElement("article");
  root.className = "loc-card loc-card-canvas";
  const canvas = document.createElement("canvas");
  canvas.className = "loc-card-canvas-face";
  root.appendChild(canvas);
  void paint().then((painted) => {
    canvas.width = painted.width;
    canvas.height = painted.height;
    canvas.getContext("2d")?.drawImage(painted, 0, 0);
  });
  slot.appendChild(root);
  const cap = document.createElement("p");
  cap.className = "card-gallery-caption";
  cap.textContent = caption;
  slot.appendChild(cap);
  return slot;
}

function addIronManTypeLanes(
  stage: HTMLElement,
  seriesId: TemplateCard["seriesId"],
  title: string,
): void {
  stage.appendChild(
    makeLane(`${title} — static`, (row) => {
      for (const card of templatesForSeries(seriesId)) {
        row.appendChild(makeSlot(assembleTemplateCard(card), card.id));
      }
    }),
  );
  stage.appendChild(
    makeLane(`${title} — back`, (row) => {
      for (const card of templatesForSeries(seriesId)) {
        const entry = catalogCardById(card.id);
        row.appendChild(
          makeCanvasSlot(
            () =>
              entry
                ? paintCardBack(entry, card.cardLabel)
                : Promise.reject(new Error(`Missing catalog card ${card.id}`)),
            `${card.id} back`,
          ),
        );
      }
    }),
  );
}

/** Every tier of one Location frame, on a real card that wears it. */
function addLocationFrameLanes(stage: HTMLElement, id: LocationFrameId): void {
  const base = ALL_LOCATIONS.find((loc) => loc.frame === id);
  if (!base) return;
  const title = locationFrameTitle(id);
  const cards = QUALITY_STEPS.map((step, i) => ({ ...base, quality: step.id, level: 12 * (i + 1) }));
  stage.appendChild(
    makeLane(`${title} — front`, (row) => {
      for (const loc of cards) {
        row.appendChild(makeSlot(assembleLocationCard(loc), `location.frame.${id}.${loc.quality}`));
      }
    }),
  );
  stage.appendChild(
    makeLane(`${title} — back`, (row) => {
      for (const location of cards) {
        const cardId = `location.frame.${id}.${location.quality}.back`;
        row.appendChild(
          makeCanvasSlot(
            () =>
              paintCardBack(
                { id: cardId, name: location.name, group: title, kind: "location", location },
                location.cardLabel,
              ),
            cardId,
          ),
        );
      }
    }),
  );
}

/** Every tier of one Item frame, on real cards that wear it. */
function addItemFrameLanes(stage: HTMLElement, id: ItemFrameId): void {
  const wearers = ALL_ITEM_CARDS.filter((item) => itemFrameId(item) === id);
  if (wearers.length === 0) return;
  const title = itemFrameTitle(id);
  const cards = QUALITY_STEPS.map((step, i) => ({
    ...wearers[i % wearers.length]!,
    quality: step.id,
    level: 12 * (i + 1),
  }));
  stage.appendChild(
    makeLane(`${title} — front`, (row) => {
      for (const item of cards) {
        row.appendChild(makeSlot(assembleItemCard(item), `item.frame.${id}.${item.quality}`));
      }
    }),
  );
  stage.appendChild(
    makeLane(`${title} — back`, (row) => {
      for (const item of cards) {
        const cardId = `item.frame.${id}.${item.quality}.back`;
        row.appendChild(
          makeCanvasSlot(
            () => paintCardBack({ id: cardId, name: item.name, group: title, kind: "item", item }, "ITEM"),
            cardId,
          ),
        );
      }
    }),
  );
}

function addLocationLane(
  stage: HTMLElement,
  title: string,
  locations: StarterLocation[],
): void {
  stage.appendChild(
    makeLane(title, (row) => {
      for (const loc of locations) {
        row.appendChild(makeSlot(assembleLocationCard(loc), loc.id));
      }
    }),
  );
}

function populateStage(stage: HTMLElement, selected: string): void {
  stage.replaceChildren();

  const showLibrary = selected === "library";
  const showComponents =
    showLibrary || selected === "components" || selected.startsWith("components.");
  const showTemplates =
    showLibrary || selected === "templates" || selected.startsWith("templates.");
  const showCards = showLibrary || selected === "cards" || selected.startsWith("cards.");

  if (selected === "faces") addFaceSection(stage, "all");
  if (selected === "faces.people") addFaceSection(stage, "people");
  if (selected === "faces.enemies") addFaceSection(stage, "enemies");

  if (showLibrary) {
    const templatesHead = document.createElement("h2");
    templatesHead.className = "card-gallery-section-title";
    templatesHead.textContent = "Template series";
    stage.appendChild(templatesHead);
  }

  if (showTemplates) {
    for (const side of CHARACTER_SIDES) {
      const id = `templates.side.${side.id}`;
      if (selected.startsWith("templates.") && selected !== id) continue;
      addSideLanes(stage, side.id, `Character — ${side.label}`);
    }
    for (const frame of LOCATION_FRAMES) {
      const id = `templates.location-frame.${frame.id}`;
      if (selected.startsWith("templates.") && selected !== id) continue;
      addLocationFrameLanes(stage, frame.id);
    }
    for (const frame of ITEM_FRAMES) {
      const id = `templates.item-frame.${frame.id}`;
      if (selected.startsWith("templates.") && selected !== id) continue;
      addItemFrameLanes(stage, frame.id);
    }
    for (const series of TEMPLATE_SERIES) {
      if (
        selected.startsWith("templates.") &&
        selected !== `templates.${series.id}`
      ) {
        continue;
      }
      if (series.id === "character.armor") {
        addIronManSeriesLanes(stage, series.name);
        continue;
      }
      if (series.family === "iron-man") {
        addIronManTypeLanes(stage, series.id, series.name);
        continue;
      }
      addTemplateLane(stage, series.id, series.name);
    }
  }

  if (showLibrary) {
    const cardsHead = document.createElement("h2");
    cardsHead.className = "card-gallery-section-title";
    cardsHead.textContent = "Cards";
    stage.appendChild(cardsHead);
  }

  if (showCards) {
    const characters = CHARACTER_CARDS.filter(
      (card) =>
        selected === "library" ||
        selected === "cards" ||
        selected === "cards.characters" ||
        selected === `cards.characters.${card.id}`,
    );
    if (characters.length) {
      stage.appendChild(
        makeLane("Characters", (row) => {
          for (const card of characters) {
            card.xpProgress = galleryXpFill;
            row.appendChild(makeSlot(assembleCharacterCard(card), card.id));
            row.appendChild(
              makeSlot(assembleCharacterBack(card), `${card.id} back`),
            );
          }
        }),
      );
    }

    const locExternal = EXTERNAL_LOCATIONS.filter(
      (loc) =>
        selected === "library" ||
        selected === "cards" ||
        selected === "cards.locations" ||
        selected === "cards.locations.external" ||
        selected === `cards.locations.external.${loc.id}`,
    );
    if (locExternal.length) {
      addLocationLane(stage, "Locations — external", locExternal);
    }

    const locProduction = PRODUCTION_LOCATIONS.filter(
      (loc) =>
        selected === "library" ||
        selected === "cards" ||
        selected === "cards.locations" ||
        selected === "cards.locations.production" ||
        selected === `cards.locations.production.${loc.id}`,
    );
    if (locProduction.length) {
      addLocationLane(stage, "Locations — production", locProduction);
    }

    const meleeItems = MELEE_WEAPON_CARDS.filter(
      (item) =>
        selected === "library" ||
        selected === "cards" ||
        selected === "cards.items" ||
        selected === "cards.items.weapons" ||
        selected === "cards.items.weapons.melee" ||
        selected === `cards.items.weapons.melee.${item.id}`,
    );
    if (meleeItems.length) {
      stage.appendChild(
        makeLane("Items — Melee", (row) => {
          for (const item of meleeItems) {
            row.appendChild(makeSlot(assembleItemCard(item), item.id));
          }
        }),
      );
    }

    const rangedItems = RANGED_WEAPON_CARDS.filter(
      (item) =>
        selected === "library" ||
        selected === "cards" ||
        selected === "cards.items" ||
        selected === "cards.items.weapons" ||
        selected === "cards.items.weapons.ranged" ||
        selected === `cards.items.weapons.ranged.${item.id}`,
    );
    if (rangedItems.length) {
      stage.appendChild(
        makeLane("Items — Ranged", (row) => {
          for (const item of rangedItems) {
            row.appendChild(makeSlot(assembleItemCard(item), item.id));
          }
        }),
      );
    }

    const bulkItems = BULK_ITEM_CARDS.filter(
      (item) =>
        selected === "library" ||
        selected === "cards" ||
        selected === "cards.items" ||
        selected === "cards.items.bulk" ||
        selected === `cards.items.bulk.${item.id}`,
    );
    if (bulkItems.length) {
      stage.appendChild(
        makeLane("Items — Bulk", (row) => {
          for (const item of bulkItems) {
            row.appendChild(makeSlot(assembleItemCard(item), item.id));
          }
        }),
      );
    }

    const helmetItems = HELMET_CARDS.filter(
      (item) =>
        selected === "library" ||
        selected === "cards" ||
        selected === "cards.items" ||
        selected === "cards.items.helmet" ||
        selected === `cards.items.helmet.${item.id}`,
    );
    if (helmetItems.length) {
      stage.appendChild(
        makeLane("Items — Helmet", (row) => {
          for (const item of helmetItems) {
            row.appendChild(makeSlot(assembleItemCard(item), item.id));
          }
        }),
      );
    }

    const backpackItems = BACKPACK_CARDS.filter(
      (item) =>
        selected === "library" ||
        selected === "cards" ||
        selected === "cards.items" ||
        selected === "cards.items.backpack" ||
        selected === `cards.items.backpack.${item.id}`,
    );
    if (backpackItems.length) {
      stage.appendChild(
        makeLane("Items — Backpack", (row) => {
          for (const item of backpackItems) {
            row.appendChild(makeSlot(assembleItemCard(item), item.id));
          }
        }),
      );
    }

    const ammoItems = AMMO_CARDS.filter(
      (item) =>
        selected === "library" ||
        selected === "cards" ||
        selected === "cards.items" ||
        selected === "cards.items.ammo" ||
        selected === `cards.items.ammo.${item.id}`,
    );
    if (ammoItems.length) {
      stage.appendChild(
        makeLane("Items — Ammo", (row) => {
          for (const item of ammoItems) {
            row.appendChild(makeSlot(assembleItemCard(item), item.id));
          }
        }),
      );
    }

    const blueprints = BLUEPRINT_CARDS.filter(
      (card) =>
        selected === "library" ||
        selected === "cards" ||
        selected === "cards.blueprints" ||
        selected === `cards.blueprints.${card.id}`,
    );
    if (blueprints.length) {
      stage.appendChild(
        makeLane("Blueprints", (row) => {
          for (const card of blueprints) {
            row.appendChild(makeSlot(assembleBlueprintCard(card), card.id));
          }
        }),
      );
    }
  }

  if (showComponents && (showLibrary || selected === "components" || selected.startsWith("components."))) {
    if (showLibrary) {
      const componentsHead = document.createElement("h2");
      componentsHead.className = "card-gallery-section-title";
      componentsHead.textContent = "Components";
      stage.appendChild(componentsHead);
    }
    if (showLibrary || selected === "components" || selected === "components.backgrounds") {
      stage.appendChild(
        makeLane("Backgrounds", (row) => {
          for (const component of MAT_COMPONENTS) {
            row.appendChild(makeComponentSlot(component));
          }
        }),
      );
    }
    if (showLibrary || selected === "components" || selected === "components.papers") {
      stage.appendChild(
        makeLane("Papers", (row) => {
          for (const component of PAPER_COMPONENTS) {
            row.appendChild(makeComponentSlot(component));
          }
        }),
      );
    }
    if (showLibrary || selected === "components" || selected === "components.corners") {
      stage.appendChild(
        makeLane("Corner caps", (row) => {
          for (const component of CORNER_CAP_COMPONENTS) {
            row.appendChild(makeComponentSlot(component));
          }
        }),
      );
    }
    if (showLibrary || selected === "components" || selected === "components.frames") {
      stage.appendChild(
        makeLane("Frames", (row) => {
          for (const component of FRAME_COMPONENTS) {
            row.appendChild(makeComponentSlot(component));
          }
        }),
      );
    }
  }
}

function findNode(nodes: TreeNode[], id: string): TreeNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const hit = findNode(node.children, id);
      if (hit) return hit;
    }
  }
  return undefined;
}

export function startCardGallery(options: CardGalleryOptions): void {
  stopCardGallery();

  const saved = loadCardsUi();
  let selectedNode = findNode(TREE, saved.selectedNode) || saved.selectedNode === "library"
    ? saved.selectedNode
    : "library";
  const expanded = new Set(saved.expandedNodes);

  const root = document.createElement("div");
  root.id = "card-gallery";
  root.className = "card-gallery-root";
  root.innerHTML = `
    <header class="card-gallery-bar">
      <button type="button" class="card-gallery-back" id="card-gallery-back">← Menu</button>
      <h1 class="card-gallery-title">Library</h1>
      <div class="card-gallery-zoom" id="cg-zoom-label" title="Ctrl+wheel to zoom · note the % when cards become readable">
        <button type="button" class="card-gallery-zoom-btn" id="cg-zoom-out" aria-label="Zoom out">−</button>
        <span class="card-gallery-zoom-key">Zoom</span>
        <span class="card-gallery-zoom-value">100%</span>
        <button type="button" class="card-gallery-zoom-btn" id="cg-zoom-in" aria-label="Zoom in">+</button>
      </div>
      <label class="card-gallery-toggle">
        Background
        <select id="cg-background"></select>
      </label>
      <label class="card-gallery-xp" id="cg-xp">
        <span>XP fill</span>
        <input type="range" id="cg-xp-fill" min="0" max="100" step="1" value="62" aria-label="XP fill" />
        <span id="cg-xp-value">62%</span>
      </label>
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
    <div class="card-gallery-body">
      <nav class="card-gallery-tree" id="card-gallery-tree" aria-label="Library"></nav>
      <div class="card-gallery-viewport" id="card-gallery-viewport">
        <div class="card-gallery-stage" id="card-gallery-stage"></div>
      </div>
    </div>
    <p class="card-gallery-hint">Scroll to move · Ctrl+wheel to zoom · Hold ${formatBindCode(getBinding("inspectCard"))} and hover a card to inspect · Esc / Menu to leave</p>
  `;

  const stage = root.querySelector<HTMLElement>("#card-gallery-stage");
  const viewport = root.querySelector<HTMLElement>("#card-gallery-viewport");
  const treeEl = root.querySelector<HTMLElement>("#card-gallery-tree");
  const back = root.querySelector<HTMLButtonElement>("#card-gallery-back");
  const togRegions = root.querySelector<HTMLInputElement>("#cg-debug-regions");
  const togCaptions = root.querySelector<HTMLInputElement>("#cg-debug-captions");
  const togEmpty = root.querySelector<HTMLInputElement>("#cg-debug-empty-lanes");
  const zoomLabel = root.querySelector<HTMLElement>("#cg-zoom-label");
  const zoomOut = root.querySelector<HTMLButtonElement>("#cg-zoom-out");
  const zoomIn = root.querySelector<HTMLButtonElement>("#cg-zoom-in");
  const bgSelect = root.querySelector<HTMLSelectElement>("#cg-background");
  const xpWrap = root.querySelector<HTMLElement>("#cg-xp");
  const xpSlider = root.querySelector<HTMLInputElement>("#cg-xp-fill");
  const xpValue = root.querySelector<HTMLElement>("#cg-xp-value");
  if (
    !stage ||
    !viewport ||
    !treeEl ||
    !back ||
    !togRegions ||
    !togCaptions ||
    !togEmpty ||
    !zoomLabel ||
    !zoomOut ||
    !zoomIn ||
    !bgSelect ||
    !xpWrap ||
    !xpSlider ||
    !xpValue
  ) {
    throw new Error("card-gallery markup incomplete");
  }

  for (const bg of GALLERY_BACKGROUNDS) {
    const opt = document.createElement("option");
    opt.value = bg.id;
    opt.textContent = bg.name;
    bgSelect.appendChild(opt);
  }

  let zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, saved.zoom));
  let galleryBackground = backgroundById(saved.galleryBackground).id;
  applyGalleryXpFill(saved.xpFill);

  const applyBackground = () => {
    const bg = backgroundById(galleryBackground);
    viewport.style.backgroundColor = bg.cssColor;
    viewport.style.backgroundImage = bg.imageSrc ? `url("${bg.imageSrc}")` : "none";
    viewport.style.backgroundSize = bg.imageSrc ? "512px 512px" : "auto";
    viewport.style.backgroundRepeat = bg.imageSrc ? "repeat" : "no-repeat";
  };

  const readState = (): CardsUiState => ({
    zoom,
    debugRegions: togRegions.checked,
    showCaptions: togCaptions.checked,
    showEmptyLanes: togEmpty.checked,
    scrollLeft: viewport.scrollLeft,
    scrollTop: viewport.scrollTop,
    selectedNode,
    expandedNodes: [...expanded],
    galleryBackground,
    xpFill: galleryXpFill,
  });

  const persistSoon = () => {
    if (persistTimer !== null) window.clearTimeout(persistTimer);
    persistTimer = window.setTimeout(() => {
      persistTimer = null;
      saveCardsUi(readState());
    }, 80);
  };

  const renderTree = () => {
    treeEl.replaceChildren();
    const libraryBtn = document.createElement("button");
    libraryBtn.type = "button";
    libraryBtn.className = "card-gallery-tree-item";
    libraryBtn.dataset.node = "library";
    libraryBtn.textContent = "All cards";
    libraryBtn.classList.toggle("is-selected", selectedNode === "library");
    libraryBtn.addEventListener("click", () => {
      selectedNode = "library";
      renderTree();
      populateStage(stage, selectedNode);
      syncXpSlider();
      persistSoon();
    });
    treeEl.appendChild(libraryBtn);

    const walk = (nodes: TreeNode[], depth: number) => {
      for (const node of nodes) {
        const row = document.createElement("div");
        row.className = "card-gallery-tree-row";
        row.style.paddingLeft = `${0.35 + depth * 0.7}rem`;
        if (node.children?.length) {
          const twist = document.createElement("button");
          twist.type = "button";
          twist.className = "card-gallery-tree-twist";
          twist.setAttribute("aria-label", expanded.has(node.id) ? "Collapse" : "Expand");
          twist.textContent = expanded.has(node.id) ? "▾" : "▸";
          twist.addEventListener("click", (event) => {
            event.stopPropagation();
            if (expanded.has(node.id)) expanded.delete(node.id);
            else expanded.add(node.id);
            renderTree();
            persistSoon();
          });
          row.appendChild(twist);
        } else {
          const spacer = document.createElement("span");
          spacer.className = "card-gallery-tree-twist-spacer";
          row.appendChild(spacer);
        }
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "card-gallery-tree-item";
        btn.dataset.node = node.id;
        btn.textContent = node.label;
        btn.classList.toggle("is-selected", selectedNode === node.id);
        btn.addEventListener("click", () => {
          selectedNode = node.id;
          if (node.children?.length) expanded.add(node.id);
          renderTree();
          populateStage(stage, selectedNode);
          syncXpSlider();
          persistSoon();
        });
        row.appendChild(btn);
        treeEl.appendChild(row);
        if (node.children?.length && expanded.has(node.id)) {
          walk(node.children, depth + 1);
        }
      }
    };
    walk(TREE, 0);
  };

  const applyZoom = () => {
    stage.style.transform = `scale(${zoom})`;
    const pct = Math.round(zoom * 100);
    const valueEl = zoomLabel.querySelector(".card-gallery-zoom-value");
    if (valueEl) valueEl.textContent = `${pct}%`;
    else zoomLabel.textContent = `Zoom ${pct}%`;
    persistSoon();
  };
  const nudgeZoom = (dir: number) => {
    zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom + dir * ZOOM_STEP));
    applyZoom();
  };

  const syncXpSlider = () => {
    const pct = Math.round(galleryXpFill * 100);
    xpSlider.value = String(pct);
    xpValue.textContent = `${pct}%`;
    const hasXpCards = Boolean(
      stage.querySelector('[data-character-id][data-face="front"]'),
    );
    xpWrap.hidden = !hasXpCards;
  };

  bgSelect.value = galleryBackground;
  applyBackground();
  renderTree();
  populateStage(stage, selectedNode);
  syncXpSlider();
  applyZoom();

  xpSlider.addEventListener("input", () => {
    applyGalleryXpFill(Number(xpSlider.value) / 100);
    xpValue.textContent = `${Math.round(galleryXpFill * 100)}%`;
    repaintDrawnXpCards(stage);
    persistSoon();
  });

  togRegions.checked = saved.debugRegions;
  togCaptions.checked = saved.showCaptions;
  togEmpty.checked = saved.showEmptyLanes;
  root.classList.toggle("debug-regions", togRegions.checked);
  root.classList.toggle("hide-captions", !togCaptions.checked);
  root.classList.toggle("hide-empty-lanes", !togEmpty.checked);

  onWheel = (e: WheelEvent) => {
    if (!rootEl?.isConnected) return;
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    nudgeZoom(e.deltaY > 0 ? -1 : 1);
  };
  root.addEventListener("wheel", onWheel, { passive: false });
  viewport.addEventListener("scroll", persistSoon, { passive: true });
  zoomOut.addEventListener("click", () => nudgeZoom(-1));
  zoomIn.addEventListener("click", () => nudgeZoom(1));

  bgSelect.addEventListener("change", () => {
    galleryBackground = backgroundById(bgSelect.value).id;
    applyBackground();
    persistSoon();
  });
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
  if (onWheel && rootEl) {
    rootEl.removeEventListener("wheel", onWheel as EventListener);
    onWheel = null;
  }
  unbindInspect?.();
  unbindInspect = null;
  hideCardTooltip(0);
  rootEl?.remove();
  rootEl = null;
}
