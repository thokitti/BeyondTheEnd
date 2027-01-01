/**
 * Runs in the browser's storage: one slot, and the save before it as a backup.
 * What a run looks like: run/runRecord.ts.
 */

import { runProblem, type RunRecord } from "./run/runRecord";

const SAVE_KEY = "bte.save.v1";
const BACKUP_KEY = "bte.save.v1.backup";

/** Raise this when an old save can no longer be read as it is, and add a step to `UPGRADES`. */
export const SAVE_VERSION = 1;

/** From version `n` to `n + 1`. */
const UPGRADES: Record<number, (run: unknown) => unknown> = {};

export type SaveEnvelope = {
  schemaVersion: number;
  savedAt: string;
  run: RunRecord;
};

export type SaveResult =
  | { ok: true; savedAt: string }
  /** `full`: no room left. `blocked`: the browser allows no storage, as in some private windows. */
  | { ok: false; reason: "full" | "blocked" };

export type LoadResult =
  | { found: "save"; save: SaveEnvelope; fromBackup: boolean }
  | { found: "nothing" }
  /** `newer`: made by a later version of the game. */
  | { found: "unreadable"; reason: string; newer: boolean };

/** Reads a save from text: from storage, or a file someone sent. */
export function parseSave(text: string): LoadResult {
  const unreadable = (reason: string, newer = false): LoadResult => ({ found: "unreadable", reason, newer });
  let raw: Partial<SaveEnvelope> | null;
  try {
    raw = JSON.parse(text) as Partial<SaveEnvelope> | null;
  } catch {
    return unreadable("not JSON");
  }
  const version = raw?.schemaVersion;
  if (!raw || typeof version !== "number" || typeof raw.savedAt !== "string") return unreadable("not a save");
  if (version > SAVE_VERSION) return unreadable(`version ${version}`, true);
  let run: unknown = raw.run;
  for (let from = version; from < SAVE_VERSION; from += 1) {
    const upgrade = UPGRADES[from];
    if (!upgrade) return unreadable(`no way up from version ${from}`);
    try {
      run = upgrade(run);
    } catch {
      return unreadable(`upgrade from version ${from} failed`);
    }
  }
  const problem = runProblem(run);
  if (problem) return unreadable(problem);
  return {
    found: "save",
    fromBackup: false,
    save: { schemaVersion: SAVE_VERSION, savedAt: raw.savedAt, run: run as RunRecord },
  };
}

/** The newest save that can be read. */
export function readSave(): LoadResult {
  let text: string | null = null;
  let backup: string | null = null;
  try {
    text = localStorage.getItem(SAVE_KEY);
    backup = localStorage.getItem(BACKUP_KEY);
  } catch {
    return { found: "nothing" };
  }
  const newest: LoadResult = text === null ? { found: "nothing" } : parseSave(text);
  // A newer game's save is fine, only not for us. Opening the backup instead would lose it.
  if (newest.found === "save" || (newest.found === "unreadable" && newest.newer) || backup === null) return newest;
  const older = parseSave(backup);
  return older.found === "save" ? { ...older, fromBackup: true } : newest;
}

export function loadSave(): SaveEnvelope | null {
  const result = readSave();
  return result.found === "save" ? result.save : null;
}

export function hasSave(): boolean {
  return loadSave() !== null;
}

export function writeSave(run: RunRecord): SaveResult {
  const envelope: SaveEnvelope = {
    schemaVersion: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    run,
  };
  try {
    const before = localStorage.getItem(SAVE_KEY);
    // When this fails, the browser keeps the old save as it was.
    localStorage.setItem(SAVE_KEY, JSON.stringify(envelope));
    // Only a save that can be read is worth keeping as a backup.
    if (before !== null && parseSave(before).found === "save") {
      try {
        localStorage.setItem(BACKUP_KEY, before);
      } catch {
        // No room for both. The new save matters more.
        localStorage.removeItem(BACKUP_KEY);
      }
    }
    return { ok: true, savedAt: envelope.savedAt };
  } catch (error) {
    const full = error instanceof DOMException && /quota/i.test(error.name);
    return { ok: false, reason: full ? "full" : "blocked" };
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(BACKUP_KEY);
  } catch {
    /* storage is blocked, so there is nothing to clear */
  }
}

export function formatSavedAt(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
