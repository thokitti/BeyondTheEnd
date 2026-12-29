import type { CardLevelRange } from "./cardCatalog";

export type DebugCardLevelHandles = {
  open: (options: {
    clientX: number;
    clientY: number;
    name: string;
    level: number;
    range: CardLevelRange;
    onApply: (level: number) => void;
  }) => void;
  close: () => void;
  isOpen: () => boolean;
  contains: (target: EventTarget | null) => boolean;
  unmount: () => void;
};

function formatRange(range: CardLevelRange): string {
  return `${range.min}–${range.max}`;
}

function parseLevel(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const value = Number(trimmed);
  if (!Number.isInteger(value)) return null;
  return value;
}

export function mountDebugCardLevel(host: HTMLElement): DebugCardLevelHandles {
  const root = document.createElement("div");
  root.id = "debug-card-level";
  root.hidden = true;
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", "Debug card level");
  root.innerHTML = `
    <div class="debug-card-level-head">
      <span>Card level</span>
      <span class="debug-spawn-tag">Debug</span>
    </div>
    <p class="debug-card-level-name" id="debug-card-level-name"></p>
    <p class="debug-card-level-available" id="debug-card-level-available"></p>
    <div class="debug-card-level-row">
      <button type="button" class="debug-card-level-step" id="debug-card-level-down" aria-label="Lower level">−</button>
      <input
        type="number"
        id="debug-card-level-input"
        class="debug-card-level-input"
        step="1"
        inputmode="numeric"
      />
      <button type="button" class="debug-card-level-step" id="debug-card-level-up" aria-label="Raise level">+</button>
    </div>
    <input
      type="range"
      id="debug-card-level-slider"
      class="debug-card-level-slider"
      step="1"
    />
    <p class="debug-card-level-note" id="debug-card-level-note" hidden></p>
    <button type="button" class="debug-card-level-ok" id="debug-card-level-ok">OK</button>
  `;
  host.appendChild(root);

  const nameEl = root.querySelector<HTMLElement>("#debug-card-level-name");
  const availableEl = root.querySelector<HTMLElement>(
    "#debug-card-level-available",
  );
  const input = root.querySelector<HTMLInputElement>("#debug-card-level-input");
  const slider = root.querySelector<HTMLInputElement>("#debug-card-level-slider");
  const noteEl = root.querySelector<HTMLElement>("#debug-card-level-note");
  const downBtn = root.querySelector<HTMLButtonElement>("#debug-card-level-down");
  const upBtn = root.querySelector<HTMLButtonElement>("#debug-card-level-up");
  const okBtn = root.querySelector<HTMLButtonElement>("#debug-card-level-ok");
  if (
    !nameEl ||
    !availableEl ||
    !input ||
    !slider ||
    !noteEl ||
    !downBtn ||
    !upBtn ||
    !okBtn
  ) {
    throw new Error("debug card level markup incomplete");
  }

  let range: CardLevelRange = { min: 1, max: 60 };
  let apply: ((level: number) => void) | null = null;

  const currentLevel = (): number | null => parseLevel(input.value);

  const syncReadout = (level: number) => {
    const outside = level < range.min || level > range.max;
    slider.value = String(Math.min(range.max, Math.max(range.min, level)));
    noteEl.hidden = !outside;
    noteEl.textContent = outside
      ? `Outside available ${formatRange(range)}`
      : "";
    okBtn.disabled = false;
  };

  const setLevel = (level: number) => {
    input.value = String(level);
    syncReadout(level);
  };

  const place = (clientX: number, clientY: number) => {
    root.hidden = false;
    const rect = root.getBoundingClientRect();
    const pad = 8;
    let left = clientX + 12;
    let top = clientY + 12;
    if (left + rect.width > window.innerWidth - pad) {
      left = clientX - rect.width - 12;
    }
    if (top + rect.height > window.innerHeight - pad) {
      top = clientY - rect.height - 12;
    }
    left = Math.max(pad, Math.min(left, window.innerWidth - rect.width - pad));
    top = Math.max(pad, Math.min(top, window.innerHeight - rect.height - pad));
    root.style.left = `${left}px`;
    root.style.top = `${top}px`;
  };

  const close = () => {
    root.hidden = true;
    apply = null;
  };

  input.addEventListener("input", () => {
    const level = currentLevel();
    if (level == null) {
      okBtn.disabled = true;
      noteEl.hidden = true;
      return;
    }
    syncReadout(level);
  });

  slider.addEventListener("input", () => {
    setLevel(Number(slider.value));
  });

  downBtn.addEventListener("click", (event) => {
    event.preventDefault();
    const level = currentLevel() ?? range.min;
    setLevel(level - 1);
  });

  upBtn.addEventListener("click", (event) => {
    event.preventDefault();
    const level = currentLevel() ?? range.min;
    setLevel(level + 1);
  });

  const commit = () => {
    const level = currentLevel();
    if (level == null || !apply) return;
    apply(level);
    close();
  };

  okBtn.addEventListener("click", (event) => {
    event.preventDefault();
    commit();
  });

  root.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    }
  });

  root.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
  });

  return {
    open: (options) => {
      range = options.range;
      apply = options.onApply;
      nameEl.textContent = options.name;
      availableEl.textContent = `Available: ${formatRange(options.range)}`;
      slider.min = String(options.range.min);
      slider.max = String(options.range.max);
      setLevel(options.level);
      place(options.clientX, options.clientY);
      input.focus();
      input.select();
    },
    close,
    isOpen: () => !root.hidden,
    contains: (target) => target instanceof Node && root.contains(target),
    unmount: () => {
      close();
      root.remove();
    },
  };
}
