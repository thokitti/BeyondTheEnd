export type DebugStatsSnapshot = {
  geometries: number;
  textures: number;
  calls: number;
  triangles: number;
  programs: number;
  cardCount: number;
  sceneObjects: number;
  canvasW: number;
  canvasH: number;
  pixelRatio: number;
};

export type DebugStatsHandles = {
  unmount: () => void;
  tick: (now: number, getSnapshot: () => DebugStatsSnapshot) => void;
  isOpen: () => boolean;
  setOpen: (open: boolean) => void;
};

type HeapMemory = {
  usedJSHeapSize: number;
  totalJSHeapSize: number;
  jsHeapSizeLimit: number;
};

const REFRESH_MS = 250;

function readHeap(): HeapMemory | null {
  const memory = (performance as Performance & { memory?: HeapMemory }).memory;
  if (!memory) return null;
  if (
    typeof memory.usedJSHeapSize !== "number" ||
    typeof memory.totalJSHeapSize !== "number" ||
    typeof memory.jsHeapSizeLimit !== "number"
  ) {
    return null;
  }
  return memory;
}

function formatMb(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  return `${mb.toFixed(1)} MB`;
}

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.round(n));
}

export function mountDebugStats(options: {
  host: HTMLElement;
}): DebugStatsHandles {
  const root = document.createElement("div");
  root.id = "debug-stats";
  root.innerHTML = `
    <div class="debug-stats-head">
      <span>Stats</span>
      <span class="debug-spawn-tag">Debug</span>
    </div>
    <dl class="debug-stats-grid">
      <dt>FPS</dt><dd id="debug-stats-fps">—</dd>
      <dt>Frame</dt><dd id="debug-stats-frame">—</dd>
      <dt>JS heap</dt><dd id="debug-stats-heap">—</dd>
      <dt>Heap cap</dt><dd id="debug-stats-heap-cap">—</dd>
      <dt>GPU</dt><dd id="debug-stats-gpu">—</dd>
      <dt>Draws</dt><dd id="debug-stats-draws">—</dd>
      <dt>Tris</dt><dd id="debug-stats-tris">—</dd>
      <dt>Cards</dt><dd id="debug-stats-cards">—</dd>
      <dt>Scene</dt><dd id="debug-stats-scene">—</dd>
      <dt>Canvas</dt><dd id="debug-stats-canvas">—</dd>
    </dl>
  `;

  const fpsEl = root.querySelector<HTMLElement>("#debug-stats-fps");
  const frameEl = root.querySelector<HTMLElement>("#debug-stats-frame");
  const heapEl = root.querySelector<HTMLElement>("#debug-stats-heap");
  const heapCapEl = root.querySelector<HTMLElement>("#debug-stats-heap-cap");
  const gpuEl = root.querySelector<HTMLElement>("#debug-stats-gpu");
  const drawsEl = root.querySelector<HTMLElement>("#debug-stats-draws");
  const trisEl = root.querySelector<HTMLElement>("#debug-stats-tris");
  const cardsEl = root.querySelector<HTMLElement>("#debug-stats-cards");
  const sceneEl = root.querySelector<HTMLElement>("#debug-stats-scene");
  const canvasEl = root.querySelector<HTMLElement>("#debug-stats-canvas");
  if (
    !fpsEl ||
    !frameEl ||
    !heapEl ||
    !heapCapEl ||
    !gpuEl ||
    !drawsEl ||
    !trisEl ||
    !cardsEl ||
    !sceneEl ||
    !canvasEl
  ) {
    throw new Error("debug stats markup incomplete");
  }

  let open = false;
  let lastTickMs = 0;
  let windowStartMs = 0;
  let windowFrames = 0;
  let windowFrameMs = 0;

  const setOpen = (next: boolean) => {
    open = next;
    root.hidden = !open;
  };

  const paint = (snapshot: DebugStatsSnapshot, fps: number, frameMs: number) => {
    fpsEl.textContent = fps > 0 ? fps.toFixed(0) : "—";
    frameEl.textContent = frameMs > 0 ? `${frameMs.toFixed(1)} ms` : "—";

    const heap = readHeap();
    if (heap) {
      heapEl.textContent = `${formatMb(heap.usedJSHeapSize)} / ${formatMb(heap.totalJSHeapSize)}`;
      heapCapEl.textContent = formatMb(heap.jsHeapSizeLimit);
      heapEl.title = "Used / allocated JS heap (Chromium)";
      heapCapEl.title = "JS heap size limit";
    } else {
      heapEl.textContent = "n/a";
      heapCapEl.textContent = "n/a";
      heapEl.title = "JS heap stats need Chromium (Chrome / Edge)";
      heapCapEl.title = "JS heap stats need Chromium (Chrome / Edge)";
    }

    gpuEl.textContent = `${snapshot.geometries} geo · ${snapshot.textures} tex · ${snapshot.programs} prog`;
    drawsEl.textContent = String(snapshot.calls);
    trisEl.textContent = formatCount(snapshot.triangles);
    cardsEl.textContent = String(snapshot.cardCount);
    sceneEl.textContent = `${snapshot.sceneObjects} objects`;
    canvasEl.textContent = `${snapshot.canvasW}×${snapshot.canvasH} @${snapshot.pixelRatio.toFixed(2).replace(/\.00$/, "")}x`;
  };

  options.host.appendChild(root);
  setOpen(false);

  return {
    unmount: () => {
      root.remove();
    },
    tick: (now, getSnapshot) => {
      if (!open) {
        lastTickMs = now;
        return;
      }
      if (lastTickMs > 0) {
        const dt = now - lastTickMs;
        if (dt > 0 && dt < 1000) {
          windowFrames += 1;
          windowFrameMs += dt;
        }
      }
      lastTickMs = now;
      if (windowStartMs === 0) windowStartMs = now;
      if (now - windowStartMs < REFRESH_MS) return;

      const elapsed = now - windowStartMs;
      const fps = windowFrames > 0 ? (windowFrames * 1000) / elapsed : 0;
      const frameMs = windowFrames > 0 ? windowFrameMs / windowFrames : 0;
      windowStartMs = now;
      windowFrames = 0;
      windowFrameMs = 0;
      paint(getSnapshot(), fps, frameMs);
    },
    isOpen: () => open,
    setOpen,
  };
}
