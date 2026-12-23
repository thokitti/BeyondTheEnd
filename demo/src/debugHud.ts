import { mountDebugSpawn, type DebugSpawnHandles } from "./debugSpawn";

export type DebugHudHandles = {
  unmount: () => void;
  setZoom: (camHeight: number) => void;
  setSample: (sharp: boolean) => void;
  setGroundKind: (kind: string) => void;
  isOpen: () => boolean;
  close: () => void;
};

export function mountDebugHud(options: {
  host: HTMLElement;
  onSpawn: (cardId: string) => void;
  onCycleGround: () => void;
  camHeight: number;
  defaultHeight: number;
}): DebugHudHandles {
  const root = document.createElement("div");
  root.id = "debug-hud";

  const groundBtn = document.createElement("button");
  groundBtn.type = "button";
  groundBtn.id = "btn-ground-cycle";
  groundBtn.title = "Debug: cycle apron layers";
  groundBtn.innerHTML = `
    Ground: <span id="debug-ground-kind">full</span>
    <span class="debug-spawn-tag">Debug</span>
  `;
  const groundKindEl = groundBtn.querySelector<HTMLElement>("#debug-ground-kind");
  if (!groundKindEl) {
    throw new Error("debug ground markup incomplete");
  }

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
    zoom.title = `Camera height ${camHeight.toFixed(1)} · farthest zoom-out is 116%`;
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

  groundBtn.addEventListener("click", (event) => {
    event.preventDefault();
    options.onCycleGround();
  });

  options.host.appendChild(root);
  const spawn: DebugSpawnHandles = mountDebugSpawn({
    host: root,
    onSpawn: options.onSpawn,
  });
  root.appendChild(groundBtn);
  root.appendChild(zoom);
  setZoom(options.camHeight);
  setSample(false);

  return {
    unmount: () => {
      spawn.unmount();
      root.remove();
    },
    setZoom,
    setSample,
    setGroundKind,
    isOpen: () => spawn.isOpen(),
    close: () => spawn.close(),
  };
}
