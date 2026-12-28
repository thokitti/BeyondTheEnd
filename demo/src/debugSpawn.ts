import { CATALOG_CARDS, type CatalogCard } from "./cardCatalog";
import { TEMPLATE_SERIES } from "./cardLibrary";
import { CHARACTER_CARDS } from "./characterData";
import {
  BACKPACK_CARDS,
  BULK_ITEM_CARDS,
  HELMET_CARDS,
  MELEE_WEAPONS,
  RANGED_WEAPONS,
} from "./itemData";
import { EXTERNAL_LOCATIONS, PRODUCTION_LOCATIONS } from "./locationData";
import { BLUEPRINT_CARDS } from "./blueprintData";
import { QUALITY_STEPS } from "./cardFrame";

export type DebugSpawnHandles = {
  unmount: () => void;
  isOpen: () => boolean;
  close: () => void;
};

type SpawnNode = {
  id: string;
  label: string;
  cardId?: string;
  searchText: string;
  children?: SpawnNode[];
};

function cardById(id: string): CatalogCard {
  const card = CATALOG_CARDS.find((entry) => entry.id === id);
  if (!card) throw new Error(`Missing catalog card ${id}`);
  return card;
}

function leaf(card: CatalogCard, label = card.name): SpawnNode {
  return {
    id: card.id,
    label,
    cardId: card.id,
    searchText: `${card.name} ${card.id} ${card.group}`.toLowerCase(),
  };
}

function branch(
  id: string,
  label: string,
  children: SpawnNode[],
): SpawnNode {
  return {
    id,
    label,
    searchText: label.toLowerCase(),
    children,
  };
}

const SPAWN_TREE: SpawnNode[] = [
  branch(
    "templates",
    "Templates",
    TEMPLATE_SERIES.map((series) =>
      branch(
        `templates.${series.id}`,
        series.name,
        QUALITY_STEPS.filter(
          (step) => series.family !== "character-armor" || step.id === "pristine",
        ).map((step) => {
          const id = series.id.startsWith("standard.")
            ? `template.${series.id.slice("standard.".length)}.${step.id}`
            : `template.${series.id}.${step.id}`;
          return leaf(cardById(id), step.label);
        }),
      ),
    ),
  ),
  branch("cards", "Cards", [
    branch(
      "cards.characters",
      "Characters",
      CHARACTER_CARDS.map((card) => leaf(cardById(card.id))),
    ),
    branch("cards.locations", "Locations", [
      branch(
        "cards.locations.external",
        "External",
        EXTERNAL_LOCATIONS.map((loc) => leaf(cardById(loc.id))),
      ),
      branch(
        "cards.locations.production",
        "Production",
        PRODUCTION_LOCATIONS.map((loc) => leaf(cardById(loc.id))),
      ),
    ]),
    branch("cards.items", "Items", [
      branch("cards.items.weapons", "Weapons", [
        branch(
          "cards.items.weapons.melee",
          "Melee",
          MELEE_WEAPONS.map((weapon) =>
            branch(
              `cards.items.weapons.melee.${weapon.slug}`,
              weapon.label,
              weapon.cards.map((item) =>
                leaf(cardById(item.id), item.qualityLabel.replace(" quality", "")),
              ),
            ),
          ),
        ),
        branch(
          "cards.items.weapons.ranged",
          "Ranged",
          RANGED_WEAPONS.map((weapon) =>
            branch(
              `cards.items.weapons.ranged.${weapon.slug}`,
              weapon.label,
              weapon.cards.map((item) =>
                leaf(cardById(item.id), item.qualityLabel.replace(" quality", "")),
              ),
            ),
          ),
        ),
      ]),
      branch(
        "cards.items.bulk",
        "Bulk",
        BULK_ITEM_CARDS.map((item) => leaf(cardById(item.id))),
      ),
      branch(
        "cards.items.helmet",
        "Helmet",
        HELMET_CARDS.map((item) => leaf(cardById(item.id))),
      ),
      branch(
        "cards.items.backpack",
        "Backpack",
        BACKPACK_CARDS.map((item) => leaf(cardById(item.id))),
      ),
    ]),
    branch(
      "cards.blueprints",
      "Blueprints",
      BLUEPRINT_CARDS.map((card) => leaf(cardById(card.id))),
    ),
  ]),
];

function queryTokens(query: string): string[] {
  return query.split(/\s+/).filter(Boolean);
}

function textMatches(text: string, tokens: string[]): boolean {
  return tokens.every((token) => text.includes(token));
}

function nodeOwnText(node: SpawnNode): string {
  return `${node.label} ${node.searchText}`.toLowerCase();
}

function nodeMatches(node: SpawnNode, query: string): boolean {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return true;
  if (textMatches(nodeOwnText(node), tokens)) return true;
  return node.children?.some((child) => nodeMatches(child, query)) ?? false;
}

function visibleChildren(node: SpawnNode, query: string): SpawnNode[] {
  const children = node.children ?? [];
  const tokens = queryTokens(query);
  if (tokens.length === 0) return children;
  if (textMatches(nodeOwnText(node), tokens)) return children;
  return children.filter((child) => nodeMatches(child, query));
}

export function mountDebugSpawn(options: {
  host: HTMLElement;
  onSpawn: (cardId: string) => void;
  onDrop?: (cardId: string, clientX: number, clientY: number) => void;
}): DebugSpawnHandles {
  const root = document.createElement("div");
  root.id = "debug-spawn";
  root.innerHTML = `
    <button type="button" id="btn-spawn-card" title="Debug: spawn any established card">
      Spawn card
      <span class="debug-spawn-tag">Debug</span>
    </button>
    <div class="debug-spawn-panel" id="debug-spawn-panel" hidden>
      <label class="debug-spawn-search-label">
        <span class="debug-spawn-heading">Search cards</span>
        <input
          type="search"
          id="debug-spawn-search"
          class="debug-spawn-search"
          placeholder="Name, id, or group"
          autocomplete="off"
        />
      </label>
      <div class="debug-spawn-tree" id="debug-spawn-tree" role="tree"></div>
      <p class="debug-spawn-empty" id="debug-spawn-empty" hidden>No cards match</p>
    </div>
  `;

  const btn = root.querySelector<HTMLButtonElement>("#btn-spawn-card");
  const panel = root.querySelector<HTMLElement>("#debug-spawn-panel");
  const treeEl = root.querySelector<HTMLElement>("#debug-spawn-tree");
  const search = root.querySelector<HTMLInputElement>("#debug-spawn-search");
  const empty = root.querySelector<HTMLElement>("#debug-spawn-empty");
  if (!btn || !panel || !treeEl || !search || !empty) {
    throw new Error("debug spawn markup incomplete");
  }

  const expanded = new Set<string>(["templates", "cards"]);
  const DRAG_THRESHOLD_PX = 6;
  let drag:
    | {
        cardId: string;
        label: string;
        pointerId: number;
        startX: number;
        startY: number;
        moved: boolean;
      }
    | null = null;
  let ghost: HTMLElement | null = null;

  const clearGhost = () => {
    ghost?.remove();
    ghost = null;
  };

  const showGhost = (label: string, clientX: number, clientY: number) => {
    if (!ghost) {
      ghost = document.createElement("div");
      ghost.className = "debug-spawn-ghost";
      ghost.textContent = label;
      document.body.appendChild(ghost);
    }
    ghost.style.left = `${clientX + 12}px`;
    ghost.style.top = `${clientY + 12}px`;
  };

  const endDrag = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const finished = drag;
    drag = null;
    clearGhost();
    if (!finished.moved) {
      options.onSpawn(finished.cardId);
      return;
    }
    options.onDrop?.(finished.cardId, event.clientX, event.clientY);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dist = Math.hypot(
      event.clientX - drag.startX,
      event.clientY - drag.startY,
    );
    if (!drag.moved && dist < DRAG_THRESHOLD_PX) return;
    drag.moved = true;
    showGhost(drag.label, event.clientX, event.clientY);
  };
  const onPointerCancel = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag = null;
    clearGhost();
  };
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", onPointerCancel);

  const renderTree = () => {
    const query = search.value.trim().toLowerCase();
    treeEl.replaceChildren();
    let visibleCount = 0;

    const walk = (nodes: SpawnNode[], depth: number) => {
      for (const node of nodes) {
        if (!nodeMatches(node, query)) continue;
        visibleCount += 1;
        const row = document.createElement("div");
        row.className = "debug-spawn-tree-row";
        row.style.paddingLeft = `${0.2 + depth * 0.7}rem`;

        const isBranch = Boolean(node.children?.length);
        const isOpen =
          isBranch && (query.length > 0 || expanded.has(node.id));

        if (isBranch) {
          const twist = document.createElement("button");
          twist.type = "button";
          twist.className = "debug-spawn-tree-twist";
          twist.setAttribute("aria-label", isOpen ? "Collapse" : "Expand");
          twist.textContent = isOpen ? "▾" : "▸";
          twist.addEventListener("click", (event) => {
            event.stopPropagation();
            if (expanded.has(node.id)) expanded.delete(node.id);
            else expanded.add(node.id);
            renderTree();
          });
          row.appendChild(twist);
        } else {
          const spacer = document.createElement("span");
          spacer.className = "debug-spawn-tree-twist-spacer";
          row.appendChild(spacer);
        }

        const item = document.createElement("button");
        item.type = "button";
        item.className = isBranch
          ? "debug-spawn-tree-branch"
          : "debug-spawn-item";
        if (node.cardId) item.dataset.cardId = node.cardId;
        if (isBranch) {
          item.textContent = node.label;
          item.addEventListener("click", (event) => {
            event.stopPropagation();
            if (expanded.has(node.id)) expanded.delete(node.id);
            else expanded.add(node.id);
            renderTree();
          });
        } else {
          item.innerHTML = `<span class="debug-spawn-name"></span><span class="debug-spawn-id"></span>`;
          const nameEl = item.querySelector(".debug-spawn-name");
          const idEl = item.querySelector(".debug-spawn-id");
          if (nameEl) nameEl.textContent = node.label;
          if (idEl) idEl.textContent = node.cardId ?? node.id;
          item.addEventListener("pointerdown", (event) => {
            if (event.button !== 0 || !node.cardId) return;
            event.preventDefault();
            event.stopPropagation();
            drag = {
              cardId: node.cardId,
              label: node.label,
              pointerId: event.pointerId,
              startX: event.clientX,
              startY: event.clientY,
              moved: false,
            };
          });
        }
        row.appendChild(item);
        treeEl.appendChild(row);

        if (isBranch && isOpen) {
          walk(visibleChildren(node, query), depth + 1);
        }
      }
    };

    walk(SPAWN_TREE, 0);
    empty.hidden = visibleCount > 0;
    treeEl.hidden = visibleCount === 0;
  };

  const setOpen = (open: boolean) => {
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.classList.toggle("is-open", open);
    if (open) {
      renderTree();
      search.focus();
      return;
    }
    if (
      document.activeElement instanceof HTMLElement &&
      panel.contains(document.activeElement)
    ) {
      document.activeElement.blur();
    }
  };

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(panel.hidden);
  });

  search.addEventListener("input", () => {
    renderTree();
  });
  search.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") e.stopPropagation();
  });

  const stopBoardPointer = (e: Event) => {
    e.stopPropagation();
  };
  root.addEventListener("pointerdown", stopBoardPointer);
  root.addEventListener("wheel", stopBoardPointer, { passive: true });
  root.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") e.stopPropagation();
  });

  options.host.appendChild(root);
  renderTree();

  return {
    unmount: () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", onPointerCancel);
      clearGhost();
      root.remove();
    },
    isOpen: () => !panel.hidden,
    close: () => setOpen(false),
  };
}
