/** Debug menu: right-click on the mat. Everything for testing lives here, so the screen holds only the game. */

import { mountDebugSpawn } from "./debugSpawn";
import { mountDebugStats, type DebugStatsSnapshot } from "./debugStats";

/** Empty space kept between the menu and the window edge. */
const EDGE_PAD_PX = 8;

export type DebugHudHandles = {
  unmount: () => void;
  setZoom: (camHeight: number) => void;
  setSample: (sharp: boolean) => void;
  setGroundKind: (kind: string) => void;
  setTimeMode: (mode: string) => void;
  setStackCap: (cap: number) => void;
  setClockSpeed: (speed: number) => void;
  setContribFx: (style: string) => void;
  setXpRate: (rate: number) => void;
  setQuest: (label: string) => void;
  tick: (now: number) => void;
  openAt: (clientX: number, clientY: number) => void;
  isOpen: () => boolean;
  close: () => void;
};

export function mountDebugHud(options: {
  host: HTMLElement;
  onSpawn: (cardId: string) => void;
  onDropSpawn?: (cardId: string, clientX: number, clientY: number) => void;
  /** Contents of the Combat submenu. */
  combatPanel: HTMLElement;
  onCycleGround: () => void;
  onCycleTime: () => void;
  onCycleStackCap: () => void;
  onCycleClockSpeed: () => void;
  onCycleContribFx: () => void;
  onCycleXpRate: () => void;
  onQuest: () => void;
  xpRate: number;
  contribFx: string;
  getStats: () => DebugStatsSnapshot;
  camHeight: number;
  defaultHeight: number;
  stackCap: number;
  clockSpeed: number;
}): DebugHudHandles {
  const root = document.createElement("div");
  root.id = "debug-menu";
  root.hidden = true;
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", "Debug menu");
  const list = document.createElement("div");
  list.className = "debug-menu-list";
  list.innerHTML = `<div class="debug-menu-head">Debug</div>`;
  root.appendChild(list);

  const row = (id: string, label: string, title: string, run: () => void) => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = id;
    button.className = "debug-menu-row";
    button.title = title;
    const name = document.createElement("span");
    name.textContent = label;
    const value = document.createElement("span");
    value.className = "debug-menu-value";
    button.append(name, value);
    button.addEventListener("click", run);
    list.appendChild(button);
    return { button, name, value };
  };
  const divider = () => {
    const line = document.createElement("div");
    line.className = "debug-menu-divider";
    list.appendChild(line);
  };

  const submenus: { button: HTMLButtonElement; panel: HTMLElement }[] = [];

  const placePanel = (panel: HTMLElement, button: HTMLElement) => {
    const menu = list.getBoundingClientRect();
    const size = panel.getBoundingClientRect();
    const right = menu.right + 4;
    const fitsRight = right + size.width <= window.innerWidth - EDGE_PAD_PX;
    const left = fitsRight ? right : Math.max(EDGE_PAD_PX, menu.left - size.width - 4);
    const top = Math.max(
      EDGE_PAD_PX,
      Math.min(
        button.getBoundingClientRect().top,
        window.innerHeight - size.height - EDGE_PAD_PX,
      ),
    );
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  };

  const showSubmenu = (shown: HTMLElement | null) => {
    for (const { button, panel } of submenus) {
      const open = panel === shown;
      panel.hidden = !open;
      button.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
      if (open) placePanel(panel, button);
    }
  };

  const submenu = (
    id: string,
    label: string,
    title: string,
    panel: HTMLElement,
    onOpen?: () => void,
  ) => {
    const { button, value } = row(id, label, title, () => {
      const opening = panel.hidden;
      showSubmenu(opening ? panel : null);
      if (opening) onOpen?.();
    });
    value.textContent = "▸";
    button.setAttribute("aria-expanded", "false");
    panel.hidden = true;
    root.appendChild(panel);
    submenus.push({ button, panel });
  };

  const close = () => {
    if (root.hidden) return;
    showSubmenu(null);
    if (document.activeElement instanceof HTMLElement && root.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    root.hidden = true;
  };

  const spawn = mountDebugSpawn({
    onSpawn: options.onSpawn,
    onDrop: options.onDropSpawn,
  });
  submenu("btn-spawn-card", "Spawn card", "Place any card", spawn.panel, spawn.focusSearch);
  submenu("btn-raid", "Combat", "Try out combat", options.combatPanel);
  const quest = row(
    "btn-quest",
    "Add quest",
    "Place the first quest. Choose again to finish it without the work.",
    () => {
      close();
      options.onQuest();
    },
  );
  divider();
  const time = row(
    "btn-time-mode",
    "Light",
    "Light from the clock, a whole day in a minute (the ground wears as fast), or hold morning, day, evening or night",
    options.onCycleTime,
  );
  const speed = row("btn-clock-speed", "Speed", "Clock speed 1x, 2x, 4x", options.onCycleClockSpeed);
  const xp = row(
    "btn-xp-rate",
    "XP",
    "XP rate 1x, 10x, 100x. Work speed stays the same.",
    options.onCycleXpRate,
  );
  const stack = row("btn-stack-cap", "Stack cap", "Stack cap 3–6. Play starts at 3.", options.onCycleStackCap);
  const ground = row(
    "btn-ground-cycle",
    "Ground",
    "Live terrain, or the layers of the earlier mat",
    options.onCycleGround,
  );
  const contrib = row(
    "btn-contrib-fx",
    "Contribution",
    "Contribution animation styles",
    options.onCycleContribFx,
  );
  divider();
  const stats = mountDebugStats({ host: options.host });
  const syncStats = () => {
    statsRow.value.textContent = stats.isOpen() ? "on" : "off";
    statsRow.button.setAttribute("aria-pressed", String(stats.isOpen()));
  };
  const statsRow = row("btn-debug-stats", "Stats", "Show live stats", () => {
    stats.setOpen(!stats.isOpen());
    syncStats();
  });
  const zoom = document.createElement("div");
  zoom.id = "debug-zoom";
  const zoomValue = document.createElement("span");
  const zoomSample = document.createElement("span");
  zoom.append("Zoom ", zoomValue, zoomSample);
  list.appendChild(zoom);

  const setZoom = (camHeight: number) => {
    const pct = Math.round((options.defaultHeight / camHeight) * 100);
    zoomValue.textContent = `${pct}% · h ${camHeight.toFixed(1)}`;
  };
  const setSample = (sharp: boolean) => {
    zoomSample.textContent = sharp ? " · full" : " · mip";
    zoomSample.title = sharp ? "Full-resolution card sampling" : "Mipmapped card sampling";
  };

  time.value.textContent = "clock";
  ground.value.textContent = "live";
  stack.value.textContent = String(options.stackCap);
  speed.value.textContent = `${options.clockSpeed}x`;
  xp.value.textContent = `${options.xpRate}x`;
  contrib.value.textContent = options.contribFx;
  syncStats();
  setZoom(options.camHeight);
  setSample(false);

  const stop = (event: Event) => event.stopPropagation();
  root.addEventListener("pointerdown", stop);
  root.addEventListener("wheel", stop, { passive: true });
  // The right-click that opens the menu ends on top of it.
  root.addEventListener("contextmenu", (event) => event.preventDefault());

  const onOutsidePress = (event: PointerEvent) => {
    if (event.target instanceof Node && root.contains(event.target)) return;
    close();
  };
  window.addEventListener("pointerdown", onOutsidePress, true);
  window.addEventListener("resize", close);
  options.host.appendChild(root);

  return {
    unmount: () => {
      window.removeEventListener("pointerdown", onOutsidePress, true);
      window.removeEventListener("resize", close);
      spawn.unmount();
      stats.unmount();
      root.remove();
    },
    setZoom,
    setSample,
    setGroundKind: (kind) => {
      ground.value.textContent = kind;
    },
    setTimeMode: (mode) => {
      time.value.textContent = mode;
    },
    setStackCap: (cap) => {
      stack.value.textContent = String(cap);
    },
    setClockSpeed: (next) => {
      speed.value.textContent = `${next}x`;
    },
    setContribFx: (style) => {
      contrib.value.textContent = style;
    },
    setXpRate: (rate) => {
      xp.value.textContent = `${rate}x`;
    },
    setQuest: (label) => {
      if (quest.name.textContent !== label) quest.name.textContent = label;
    },
    tick: (now) => {
      stats.tick(now, options.getStats);
    },
    openAt: (clientX, clientY) => {
      root.hidden = false;
      showSubmenu(null);
      const size = list.getBoundingClientRect();
      const left = Math.min(clientX + 2, window.innerWidth - size.width - EDGE_PAD_PX);
      const top = Math.min(clientY + 2, window.innerHeight - size.height - EDGE_PAD_PX);
      list.style.left = `${Math.max(EDGE_PAD_PX, left)}px`;
      list.style.top = `${Math.max(EDGE_PAD_PX, top)}px`;
    },
    isOpen: () => !root.hidden,
    close,
  };
}
