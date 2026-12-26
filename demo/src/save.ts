const SAVE_KEY = "bte.save.v1";
const SETTINGS_KEY = "bte.settings.v1";

export type Keybinds = {
  inspectCard: string;
  multiSelect: string;
};

const DEFAULT_KEYBINDS: Keybinds = {
  inspectCard: "AltLeft",
  multiSelect: "ShiftLeft",
};

export type SaveEnvelope = {
  schemaVersion: number;
  savedAt: string;
  run: Record<string, unknown>;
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

export function loadSave(): SaveEnvelope | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveEnvelope;
    if (
      typeof parsed?.schemaVersion !== "number" ||
      typeof parsed?.savedAt !== "string" ||
      typeof parsed?.run !== "object" ||
      parsed.run === null
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function hasSave(): boolean {
  return loadSave() !== null;
}

export function writeSave(run: Record<string, unknown>): SaveEnvelope {
  const envelope: SaveEnvelope = {
    schemaVersion: 1,
    savedAt: new Date().toISOString(),
    run,
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(envelope));
  return envelope;
}

export function clearSave(): void {
  localStorage.removeItem(SAVE_KEY);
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

export function formatSavedAt(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
