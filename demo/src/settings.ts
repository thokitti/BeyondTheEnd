/** Player settings. They belong to the browser, not to a run. */

const SETTINGS_KEY = "bte.settings.v1";

export type Keybinds = {
  inspectCard: string;
  multiSelect: string;
};

const DEFAULT_KEYBINDS: Keybinds = {
  inspectCard: "AltLeft",
  multiSelect: "ShiftLeft",
};

export const EDGE_PAN_DISTANCE_DEFAULT_PX = 108;
export const EDGE_PAN_DISTANCE_MAX_PX = 240;
const EDGE_PAN_DISTANCE_LEGACY_DEFAULTS_PX = new Set([28, 72]);

export type Settings = {
  skipIntro: boolean;
  keybinds: Keybinds;
  /** Pixel band at the window edge that starts a pan. 0 disables. */
  edgePanDistancePx: number;
};

const defaultSettings: Settings = {
  skipIntro: false,
  keybinds: { ...DEFAULT_KEYBINDS },
  edgePanDistancePx: EDGE_PAN_DISTANCE_DEFAULT_PX,
};

function parseKeybinds(raw: unknown): Keybinds {
  const next = { ...DEFAULT_KEYBINDS };
  if (!raw || typeof raw !== "object") return next;
  const parsed = raw as Partial<Keybinds>;
  for (const id of Object.keys(DEFAULT_KEYBINDS) as (keyof Keybinds)[]) {
    const value = parsed[id];
    if (typeof value === "string" && value.length > 0) {
      next[id] = value;
    }
  }
  return next;
}

export function parseEdgePanDistancePx(raw: unknown): number {
  if (typeof raw !== "number" || !Number.isFinite(raw)) {
    return EDGE_PAN_DISTANCE_DEFAULT_PX;
  }
  return Math.min(
    EDGE_PAN_DISTANCE_MAX_PX,
    Math.max(0, Math.round(raw)),
  );
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...defaultSettings, keybinds: { ...DEFAULT_KEYBINDS } };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      skipIntro: Boolean(parsed.skipIntro),
      keybinds: parseKeybinds(parsed.keybinds),
      edgePanDistancePx:
        typeof parsed.edgePanDistancePx === "number" &&
        EDGE_PAN_DISTANCE_LEGACY_DEFAULTS_PX.has(parsed.edgePanDistancePx)
          ? EDGE_PAN_DISTANCE_DEFAULT_PX
          : parseEdgePanDistancePx(parsed.edgePanDistancePx),
    };
  } catch {
    return { ...defaultSettings, keybinds: { ...DEFAULT_KEYBINDS } };
  }
}

export function saveSettings(patch: Partial<Settings>): Settings {
  const current = loadSettings();
  const next: Settings = {
    skipIntro:
      patch.skipIntro === undefined ? current.skipIntro : Boolean(patch.skipIntro),
    keybinds: patch.keybinds
      ? parseKeybinds({ ...current.keybinds, ...patch.keybinds })
      : current.keybinds,
    edgePanDistancePx:
      patch.edgePanDistancePx === undefined
        ? current.edgePanDistancePx
        : parseEdgePanDistancePx(patch.edgePanDistancePx),
  };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}
