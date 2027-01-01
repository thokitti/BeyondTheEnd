/**
 * One whole run as plain JSON. The board opens a run from this, and can write itself back to it.
 * A new game is only a run that nobody has played yet.
 */

import { kitSlotFor, type CharacterKitSlotId } from "../characterKit";
import type { CombatSnapshot } from "../combat";
import type { EngineeringSnapshot } from "../engineering";
import type { LandSnapshot } from "../landSize";
import { START_LAND } from "../landSize";
import type { StarterLocation } from "../locationData";
import type { PlayerChoices } from "../playerCharacter";
import { PLAYER_CHARACTER_ID } from "../playerCharacter";
import type { ProductionSnapshot } from "../production";
import { catalogCardById } from "../cardCatalog";
import { changesOf, type CardChanges } from "./cardChanges";
import type { SavedCardState } from "./cardState";

/** Where a card is. Every card in a run has exactly one place. */
export type CardPlace =
  /** In spaces from the middle of the camp. Cards with the same `stack` lie on each other, `index` 0 at the bottom. */
  | { at: "mat"; column: number; row: number; stack: number; index: number; faceDown?: boolean }
  | { at: "kit"; owner: number; slot: CharacterKitSlotId; index: number }
  | { at: "stolen"; thief: number };

export type CardRecord = {
  /** Jobs, trips, kits, and thieves refer to cards by this number, so it never changes. */
  id: number;
  catalogId: string;
  place: CardPlace;
  changes: CardChanges;
  state: SavedCardState;
};

export type RunRecord = {
  /** Who the player built. Null plays with Maya. */
  player: PlayerChoices | null;
  /** Decides the ground of the camp. */
  startLocationId: string;
  elapsedMs: number;
  /** Hours of hunger already taken out of everyone. Without it a loaded camp would pay them all again. */
  hungerHours: number;
  stackCap: number;
  cards: CardRecord[];
  production: ProductionSnapshot;
  engineering: EngineeringSnapshot;
  combat: CombatSnapshot;
  land: LandSnapshot;
  view?: { x: number; z: number; height: number };
};

/** How many cards fit in a stack when a run starts. */
export const STACK_CAP_START = 3;

export function newRun(location: StarterLocation, player: PlayerChoices | null): RunRecord {
  const person = 2;
  const cards: CardRecord[] = [
    {
      id: 1,
      catalogId: location.id,
      place: { at: "mat", column: -START_LAND.left, row: 0, stack: 1, index: 0 },
      changes: {},
      state: {},
    },
    {
      id: person,
      catalogId: player ? PLAYER_CHARACTER_ID : "character.maya",
      place: { at: "mat", column: -START_LAND.left + 1, row: 0, stack: 2, index: 0 },
      changes: {},
      state: {},
    },
  ];
  const keepsake = player ? catalogCardById(player.itemId) : undefined;
  const slot = keepsake?.kind === "item" ? kitSlotFor(keepsake.item) : null;
  if (keepsake && slot) {
    cards.push({
      id: 3,
      catalogId: keepsake.id,
      place: { at: "kit", owner: person, slot, index: 0 },
      changes: changesOf(keepsake),
      state: {},
    });
  }
  return {
    player,
    startLocationId: location.id,
    elapsedMs: 0,
    hungerHours: 0,
    stackCap: STACK_CAP_START,
    cards,
    production: [],
    engineering: [],
    combat: [],
    land: { size: { ...START_LAND }, marks: [], trails: [] },
  };
}

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

/**
 * What is wrong with a stored run, or null when it can be opened. It checks the
 * shape and that every card has a place, not every value.
 */
export function runProblem(raw: unknown): string | null {
  const run = raw as Partial<RunRecord> | null;
  if (!run || typeof run !== "object") return "not a run";
  for (const key of ["elapsedMs", "hungerHours", "stackCap"] as const) {
    if (!isNumber(run[key])) return `${key} is missing`;
  }
  for (const key of ["cards", "production", "engineering", "combat"] as const) {
    if (!Array.isArray(run[key])) return `${key} is missing`;
  }
  if (typeof run.startLocationId !== "string") return "startLocationId is missing";
  if (!run.land?.size || !Array.isArray(run.land.marks) || !Array.isArray(run.land.trails)) return "land is missing";
  const ids = new Set<number>();
  for (const card of run.cards!) {
    if (!isNumber(card?.id) || typeof card.catalogId !== "string" || !card.place || !card.changes || !card.state) {
      return "a card is damaged";
    }
    if (ids.has(card.id)) return `card ${card.id} is there twice`;
    ids.add(card.id);
  }
  for (const { id, place } of run.cards!) {
    if (place.at === "mat") {
      if (![place.column, place.row, place.stack, place.index].every(isNumber)) return `card ${id} has no space`;
    } else if (!ids.has(place.at === "kit" ? place.owner : place.thief)) {
      return `nobody has card ${id}`;
    }
  }
  return null;
}
