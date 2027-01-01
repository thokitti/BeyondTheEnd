import { mountDebugSpawn, type DebugSpawnHandles } from "./debugSpawn";
import {
  mountDebugStats,
  type DebugStatsSnapshot,
} from "./debugStats";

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
  tick: (now: number) => void;
  isOpen: () => boolean;
  close: () => void;
};

export function mountDebugHud(options: {
  host: HTMLElement;
  onSpawn: (cardId: string) => void;
  onDropSpawn?: (cardId: string, clientX: number, clientY: number) => void;
  onCycleGround: () => void;
  onCycleTime: () => void;
  onCycleStackCap: () => void;
  onCycleClockSpeed: () => void;
  onCycleContribFx: () => void;
  onCycleXpRate: () => void;
  xpRate: number;
  contribFx: string;
  getStats: () => DebugStatsSnapshot;
  camHeight: number;
  defaultHeight: number;
  stackCap: number;
  clockSpeed: number;
}): DebugHudHandles {
  const root = document.createElement("div");
  root.id = "debug-hud";

  const groundBtn = document.createElement("button");
  groundBtn.type = "button";
  groundBtn.id = "btn-ground-cycle";
  groundBtn.title = "Debug: live terrain, or the layers of the earlier mat";
  groundBtn.innerHTML = `
    Ground: <span id="debug-ground-kind">live</span>
    <span class="debug-spawn-tag">Debug</span>
  `;
  const groundKindEl = groundBtn.querySelector<HTMLElement>("#debug-ground-kind");
  if (!groundKindEl) {
    throw new Error("debug ground markup incomplete");
  }

  const timeBtn = document.createElement("button");
  timeBtn.type = "button";
  timeBtn.id = "btn-time-mode";
  timeBtn.title =
    "Debug: light from the clock, a whole day in a minute (the ground wears as fast), or hold morning, day, evening or night";
  timeBtn.innerHTML = `
    Light: <span id="debug-time-mode">clock</span>
    <span class="debug-spawn-tag">Debug</span>
  `;
  const timeModeEl = timeBtn.querySelector<HTMLElement>("#debug-time-mode");
  if (!timeModeEl) {
    throw new Error("debug light markup incomplete");
  }

  const stackBtn = document.createElement("button");
  stackBtn.type = "button";
  stackBtn.id = "btn-stack-cap";
  stackBtn.title = "Debug: cycle stack cap 3–6. Play starts at 3.";
  stackBtn.innerHTML = `
    Stack cap: <span id="debug-stack-cap">${options.stackCap}</span>
    <span class="debug-spawn-tag">Debug</span>
  `;
  const stackCapEl = stackBtn.querySelector<HTMLElement>("#debug-stack-cap");
  if (!stackCapEl) {
    throw new Error("debug stack markup incomplete");
  }

  const speedBtn = document.createElement("button");
  speedBtn.type = "button";
  speedBtn.id = "btn-clock-speed";
  speedBtn.title = "Debug: cycle clock speed 1x, 2x, 4x";
  speedBtn.innerHTML = `
    Speed: <span id="debug-clock-speed">${options.clockSpeed}x</span>
    <span class="debug-spawn-tag">Debug</span>
  `;
  const clockSpeedEl = speedBtn.querySelector<HTMLElement>("#debug-clock-speed");
  if (!clockSpeedEl) {
    throw new Error("debug clock speed markup incomplete");
  }

  const contribBtn = document.createElement("button");
  contribBtn.type = "button";
  contribBtn.id = "btn-contrib-fx";
  contribBtn.title = "Debug: cycle contribution animation styles";
  contribBtn.innerHTML = `
    Contrib: <span id="debug-contrib-fx">${options.contribFx}</span>
    <span class="debug-spawn-tag">Debug</span>
  `;
  const contribFxEl = contribBtn.querySelector<HTMLElement>("#debug-contrib-fx");
  if (!contribFxEl) {
    throw new Error("debug contrib markup incomplete");
  }

  const xpBtn = document.createElement("button");
  xpBtn.type = "button";
  xpBtn.id = "btn-xp-rate";
  xpBtn.title = "Debug: cycle XP rate 1x, 10x, 100x. Work speed stays the same.";
  xpBtn.innerHTML = `
    XP: <span id="debug-xp-rate">${options.xpRate}x</span>
    <span class="debug-spawn-tag">Debug</span>
  `;
  const xpRateEl = xpBtn.querySelector<HTMLElement>("#debug-xp-rate");
  if (!xpRateEl) {
    throw new Error("debug xp rate markup incomplete");
  }

  const statsBtn = document.createElement("button");
  statsBtn.type = "button";
  statsBtn.id = "btn-debug-stats";
  statsBtn.title = "Debug: toggle live stats";
  statsBtn.innerHTML = `
    Stats
    <span class="debug-spawn-tag">Debug</span>
  `;

  const zoom = document.createElement("div");
  zoom.id = "debug-zoom";
  zoom.innerHTML = `
    <span class="debug-zoom-key">Zoom</span>
    <span class="debug-zoom-value" id="debug-zoom-value">100%</span>
    <span class="debug-zoom-height" id="debug-zoom-height">h 15.0</span>
    <span class="debug-zoom-sample" id="debug-zoom-sample">mip</span>
    <span class="debug-spawn-tag">Debug</span>
  `;
  const valueEl = zoom.querySelector<HTMLElement>("#debug-zoom-value");
  const heightEl = zoom.querySelector<HTMLElement>("#debug-zoom-height");
  const sampleEl = zoom.querySelector<HTMLElement>("#debug-zoom-sample");
  if (!valueEl || !heightEl || !sampleEl) {
    throw new Error("debug zoom markup incomplete");
  }

  const setZoom = (camHeight: number) => {
    const pct = Math.round((options.defaultHeight / camHeight) * 100);
    valueEl.textContent = `${pct}%`;
    heightEl.textContent = `h ${camHeight.toFixed(1)}`;
    zoom.title = `Camera height ${camHeight.toFixed(1)} · farthest zoom-out is 54%`;
  };

  const setSample = (sharp: boolean) => {
    sampleEl.textContent = sharp ? "full" : "mip";
    sampleEl.title = sharp
      ? "Full-resolution card sampling"
      : "Mipmapped card sampling";
  };

  const setGroundKind = (kind: string) => {
    groundKindEl.textContent = kind;
  };

  const setTimeMode = (mode: string) => {
    timeModeEl.textContent = mode;
  };

  const setStackCap = (cap: number) => {
    stackCapEl.textContent = String(cap);
  };

  const setClockSpeed = (speed: number) => {
    clockSpeedEl.textContent = `${speed}x`;
  };

  const setXpRate = (rate: number) => {
    xpRateEl.textContent = `${rate}x`;
  };

  const setContribFx = (style: string) => {
    contribFxEl.textContent = style;
  };

  groundBtn.addEventListener("click", (event) => {
    event.preventDefault();
    options.onCycleGround();
  });

  timeBtn.addEventListener("click", (event) => {
    event.preventDefault();
    options.onCycleTime();
  });

  stackBtn.addEventListener("click", (event) => {
    event.preventDefault();
    options.onCycleStackCap();
  });

  speedBtn.addEventListener("click", (event) => {
    event.preventDefault();
    options.onCycleClockSpeed();
  });

  xpBtn.addEventListener("click", (event) => {
    event.preventDefault();
    options.onCycleXpRate();
  });

  contribBtn.addEventListener("click", (event) => {
    event.preventDefault();
    options.onCycleContribFx();
  });

  options.host.appendChild(root);
  const spawn: DebugSpawnHandles = mountDebugSpawn({
    host: root,
    onSpawn: options.onSpawn,
    onDrop: options.onDropSpawn,
  });
  root.appendChild(groundBtn);
  root.appendChild(timeBtn);
  root.appendChild(stackBtn);
  root.appendChild(speedBtn);
  root.appendChild(xpBtn);
  root.appendChild(contribBtn);
  root.appendChild(statsBtn);
  root.appendChild(zoom);
  const stats = mountDebugStats({ host: options.host });
  const syncStatsBtn = () => {
    statsBtn.classList.toggle("is-on", stats.isOpen());
    statsBtn.setAttribute("aria-pressed", stats.isOpen() ? "true" : "false");
  };
  statsBtn.addEventListener("click", (event) => {
    event.preventDefault();
    stats.setOpen(!stats.isOpen());
    syncStatsBtn();
  });
  syncStatsBtn();
  setZoom(options.camHeight);
  setSample(false);

  return {
    unmount: () => {
      spawn.unmount();
      stats.unmount();
      root.remove();
    },
    setZoom,
    setSample,
    setGroundKind,
    setTimeMode,
    setStackCap,
    setClockSpeed,
    setContribFx,
    setXpRate,
    tick: (now) => {
      stats.tick(now, options.getStats);
    },
    isOpen: () => spawn.isOpen(),
    close: () => spawn.close(),
  };
}
