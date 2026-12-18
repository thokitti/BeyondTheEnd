const SAVE_KEY = "bte.save.v1";
const SETTINGS_KEY = "bte.settings.v1";

export type SaveEnvelope = {
  schemaVersion: number;
  savedAt: string;
  run: Record<string, unknown>;
};

export type Settings = {
  skipIntro: boolean;
};

const defaultSettings: Settings = {
  skipIntro: false,
};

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

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...defaultSettings };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      skipIntro: Boolean(parsed.skipIntro),
    };
  } catch {
    return { ...defaultSettings };
  }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function formatSavedAt(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
