import type { CardLevelRange } from "./cardCatalog";

export type DebugCardHealth = {
  value: number;
  max: number;
};

export type DebugCardHunger = {
  value: number;
  max: number;
};

export type DebugCardLevelHandles = {
  open: (options: {
    clientX: number;
    clientY: number;
    name: string;
    level: number;
    range: CardLevelRange;
    health?: DebugCardHealth;
    hunger?: DebugCardHunger;
    onApply: (level: number, health?: number, hunger?: number) => void;
  }) => void;
  close: () => void;
  isOpen: () => boolean;
  contains: (target: EventTarget | null) => boolean;
  unmount: () => void;
};

function formatRange(range: CardLevelRange): string {
  return `${range.min}–${range.max}`;
}

function formatHealth(value: number): string {
  return Number.isInteger(value) ? String(value) : String(value);
}

function parseLevel(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const value = Number(trimmed);
  if (!Number.isInteger(value)) return null;
  return value;
}

function parseHealth(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return null;
  return value;
}

function parseHunger(raw: string): number | null {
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
      <span>Card debug</span>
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
    <div class="debug-card-health" id="debug-card-health" hidden>
      <p class="debug-card-level-available" id="debug-card-health-available"></p>
      <div class="debug-card-level-row">
        <button type="button" class="debug-card-level-step" id="debug-card-health-down" aria-label="Lower health">−</button>
        <input
          type="number"
          id="debug-card-health-input"
          class="debug-card-level-input"
          step="0.5"
          inputmode="decimal"
        />
        <button type="button" class="debug-card-level-step" id="debug-card-health-up" aria-label="Raise health">+</button>
      </div>
      <input
        type="range"
        id="debug-card-health-slider"
        class="debug-card-level-slider"
        step="0.5"
      />
    </div>
    <div class="debug-card-hunger" id="debug-card-hunger" hidden>
      <p class="debug-card-level-available" id="debug-card-hunger-available"></p>
      <div class="debug-card-level-row">
        <button type="button" class="debug-card-level-step" id="debug-card-hunger-down" aria-label="Lower hunger">−</button>
        <input
          type="number"
          id="debug-card-hunger-input"
          class="debug-card-level-input"
          step="1"
          inputmode="numeric"
        />
        <button type="button" class="debug-card-level-step" id="debug-card-hunger-up" aria-label="Raise hunger">+</button>
      </div>
      <input
        type="range"
        id="debug-card-hunger-slider"
        class="debug-card-level-slider"
        step="1"
      />
    </div>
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
  const healthBlock = root.querySelector<HTMLElement>("#debug-card-health");
  const healthAvailableEl = root.querySelector<HTMLElement>(
    "#debug-card-health-available",
  );
  const healthInput = root.querySelector<HTMLInputElement>(
    "#debug-card-health-input",
  );
  const healthSlider = root.querySelector<HTMLInputElement>(
    "#debug-card-health-slider",
  );
  const healthDownBtn = root.querySelector<HTMLButtonElement>(
    "#debug-card-health-down",
  );
  const healthUpBtn = root.querySelector<HTMLButtonElement>(
    "#debug-card-health-up",
  );
  const hungerBlock = root.querySelector<HTMLElement>("#debug-card-hunger");
  const hungerAvailableEl = root.querySelector<HTMLElement>(
    "#debug-card-hunger-available",
  );
  const hungerInput = root.querySelector<HTMLInputElement>(
    "#debug-card-hunger-input",
  );
  const hungerSlider = root.querySelector<HTMLInputElement>(
    "#debug-card-hunger-slider",
  );
  const hungerDownBtn = root.querySelector<HTMLButtonElement>(
    "#debug-card-hunger-down",
  );
  const hungerUpBtn = root.querySelector<HTMLButtonElement>(
    "#debug-card-hunger-up",
  );
  const okBtn = root.querySelector<HTMLButtonElement>("#debug-card-level-ok");
  if (
    !nameEl ||
    !availableEl ||
    !input ||
    !slider ||
    !noteEl ||
    !downBtn ||
    !upBtn ||
    !healthBlock ||
    !healthAvailableEl ||
    !healthInput ||
    !healthSlider ||
    !healthDownBtn ||
    !healthUpBtn ||
    !hungerBlock ||
    !hungerAvailableEl ||
    !hungerInput ||
    !hungerSlider ||
    !hungerDownBtn ||
    !hungerUpBtn ||
    !okBtn
  ) {
    throw new Error("debug card level markup incomplete");
  }

  let range: CardLevelRange = { min: 1, max: 60 };
  let healthMax = 0;
  let healthOpen = false;
  let hungerMax = 0;
  let hungerOpen = false;
  let apply: ((level: number, health?: number, hunger?: number) => void) | null =
    null;

  const currentLevel = (): number | null => parseLevel(input.value);
  const currentHealth = (): number | null => parseHealth(healthInput.value);
  const currentHunger = (): number | null => parseHunger(hungerInput.value);

  const syncOk = () => {
    const level = currentLevel();
    if (level == null) {
      okBtn.disabled = true;
      return;
    }
    if (healthOpen && currentHealth() == null) {
      okBtn.disabled = true;
      return;
    }
    if (hungerOpen && currentHunger() == null) {
      okBtn.disabled = true;
      return;
    }
    okBtn.disabled = false;
  };

  const syncReadout = (level: number) => {
    const outside = level < range.min || level > range.max;
    slider.value = String(Math.min(range.max, Math.max(range.min, level)));
    noteEl.hidden = !outside;
    noteEl.textContent = outside
      ? `Outside available ${formatRange(range)}`
      : "";
    syncOk();
  };

  const setLevel = (level: number) => {
    input.value = String(level);
    syncReadout(level);
  };

  const syncHealthReadout = (health: number) => {
    const clamped = Math.min(healthMax, Math.max(0, health));
    healthSlider.value = String(clamped);
    healthAvailableEl.textContent = `Health: ${formatHealth(health)} / ${formatHealth(healthMax)}`;
    syncOk();
  };

  const setHealth = (health: number) => {
    const next = Math.round(health * 2) / 2;
    healthInput.value = formatHealth(next);
    syncHealthReadout(next);
  };

  const syncHungerReadout = (hunger: number) => {
    const clamped = Math.min(hungerMax, Math.max(0, hunger));
    hungerSlider.value = String(clamped);
    hungerAvailableEl.textContent = `Hunger: ${hunger} / ${hungerMax}`;
    syncOk();
  };

  const setHunger = (hunger: number) => {
    const next = Math.round(hunger);
    hungerInput.value = String(next);
    syncHungerReadout(next);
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
    healthOpen = false;
    hungerOpen = false;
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

  healthInput.addEventListener("input", () => {
    const health = currentHealth();
    if (health == null) {
      okBtn.disabled = true;
      return;
    }
    syncHealthReadout(health);
  });

  healthSlider.addEventListener("input", () => {
    setHealth(Number(healthSlider.value));
  });

  healthDownBtn.addEventListener("click", (event) => {
    event.preventDefault();
    const health = currentHealth() ?? healthMax;
    setHealth(health - 1);
  });

  healthUpBtn.addEventListener("click", (event) => {
    event.preventDefault();
    const health = currentHealth() ?? 0;
    setHealth(health + 1);
  });

  hungerInput.addEventListener("input", () => {
    const hunger = currentHunger();
    if (hunger == null) {
      okBtn.disabled = true;
      return;
    }
    syncHungerReadout(hunger);
  });

  hungerSlider.addEventListener("input", () => {
    setHunger(Number(hungerSlider.value));
  });

  hungerDownBtn.addEventListener("click", (event) => {
    event.preventDefault();
    const hunger = currentHunger() ?? hungerMax;
    setHunger(hunger - 1);
  });

  hungerUpBtn.addEventListener("click", (event) => {
    event.preventDefault();
    const hunger = currentHunger() ?? 0;
    setHunger(hunger + 1);
  });

  const commit = () => {
    const level = currentLevel();
    if (level == null || !apply) return;
    let health: number | undefined;
    let hunger: number | undefined;
    if (healthOpen) {
      const nextHealth = currentHealth();
      if (nextHealth == null) return;
      health = Math.min(healthMax, Math.max(0, nextHealth));
    }
    if (hungerOpen) {
      const nextHunger = currentHunger();
      if (nextHunger == null) return;
      hunger = Math.min(hungerMax, Math.max(0, nextHunger));
    }
    apply(level, health, hunger);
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
      if (options.health) {
        healthOpen = true;
        healthMax = options.health.max;
        healthBlock.hidden = false;
        healthSlider.min = "0";
        healthSlider.max = String(options.health.max);
        setHealth(options.health.value);
      } else {
        healthOpen = false;
        healthBlock.hidden = true;
      }
      if (options.hunger) {
        hungerOpen = true;
        hungerMax = options.hunger.max;
        hungerBlock.hidden = false;
        hungerSlider.min = "0";
        hungerSlider.max = String(options.hunger.max);
        setHunger(options.hunger.value);
      } else {
        hungerOpen = false;
        hungerBlock.hidden = true;
      }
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
