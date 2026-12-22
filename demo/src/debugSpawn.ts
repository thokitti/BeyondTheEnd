import { CATALOG_CARDS } from "./cardCatalog";

export type DebugSpawnHandles = {
  unmount: () => void;
  isOpen: () => boolean;
  close: () => void;
};

export function mountDebugSpawn(options: {
  host: HTMLElement;
  onSpawn: (cardId: string) => void;
}): DebugSpawnHandles {
  const root = document.createElement("div");
  root.id = "debug-spawn";
  root.innerHTML = `
    <button type="button" id="btn-spawn-card" title="Debug: spawn any established card">
      Spawn card
      <span class="debug-spawn-tag">Debug</span>
    </button>
    <div class="debug-spawn-panel" id="debug-spawn-panel" hidden>
      <p class="debug-spawn-heading">Established cards</p>
      <div class="debug-spawn-list" id="debug-spawn-list"></div>
    </div>
  `;

  const btn = root.querySelector<HTMLButtonElement>("#btn-spawn-card");
  const panel = root.querySelector<HTMLElement>("#debug-spawn-panel");
  const list = root.querySelector<HTMLElement>("#debug-spawn-list");
  if (!btn || !panel || !list) {
    throw new Error("debug spawn markup incomplete");
  }

  const groups = new Map<string, HTMLElement>();
  for (const card of CATALOG_CARDS) {
    let group = groups.get(card.group);
    if (!group) {
      const section = document.createElement("section");
      section.className = "debug-spawn-group";
      const heading = document.createElement("h2");
      heading.textContent = card.group;
      const items = document.createElement("div");
      items.className = "debug-spawn-items";
      section.appendChild(heading);
      section.appendChild(items);
      list.appendChild(section);
      groups.set(card.group, items);
      group = items;
    }
    const item = document.createElement("button");
    item.type = "button";
    item.className = "debug-spawn-item";
    item.dataset.cardId = card.id;
    item.innerHTML = `<span class="debug-spawn-name"></span><span class="debug-spawn-id"></span>`;
    const nameEl = item.querySelector(".debug-spawn-name");
    const idEl = item.querySelector(".debug-spawn-id");
    if (nameEl) nameEl.textContent = card.name;
    if (idEl) idEl.textContent = card.id;
    item.addEventListener("click", (e) => {
      e.stopPropagation();
      options.onSpawn(card.id);
    });
    group.appendChild(item);
  }

  const setOpen = (open: boolean) => {
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.classList.toggle("is-open", open);
  };

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(panel.hidden);
  });

  const stopBoardPointer = (e: Event) => {
    e.stopPropagation();
  };
  root.addEventListener("pointerdown", stopBoardPointer);
  root.addEventListener("wheel", stopBoardPointer, { passive: true });

  options.host.appendChild(root);

  return {
    unmount: () => {
      root.remove();
    },
    isOpen: () => !panel.hidden,
    close: () => setOpen(false),
  };
}
