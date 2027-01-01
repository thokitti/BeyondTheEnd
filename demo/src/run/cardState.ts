/**
 * Everything about one card that changes while you play, besides its catalog values.
 * A new kind of state belongs here. `saveCardState` does not compile until it is saved too.
 */

import type { CharacterSkillId } from "../characterData";
import type { EnemyRole } from "../combat";
import type { CharacterVitals } from "../hunger";
import type { ResourceSeatMode } from "../productionSeats";
import { createCharacterReload, type CharacterReload } from "../reload";

export type Meal = {
  foodValue: number;
  /** The card being eaten, when it lies on the mat. It is gone when the meal is over. */
  boardFoodId: number | null;
};

export type CardState<Card> = {
  // People
  vitals: CharacterVitals | null;
  reload: CharacterReload;
  /** Healing that does not add up to a whole point yet. */
  restBank: number;
  meal: Meal | null;
  /** Work that has not turned into XP yet, in ms. */
  unbankedWork: Map<CharacterSkillId, number>;
  /** One pile per kit slot, the top card last. These cards are not on the mat. */
  kit: Card[][] | null;
  // Enemies
  role: EnemyRole | null;
  /** What a thief carries. Not on the mat either. */
  loot: Card | null;
  // Places
  seatModes: ResourceSeatMode[] | null;
  /** The space where an outside place got its path. */
  pathSpot: string | null;
  /** Where the card goes when its trip is over. */
  plannedMove: { x: number; z: number } | null;
};

/** Cards in a kit or with a thief say so in their own record, see `CardPlace`. */
type HeldCards = "kit" | "loot";

export type SavedCardState = Partial<
  Omit<CardState<never>, HeldCards | "unbankedWork"> & {
    unbankedWork: [CharacterSkillId, number][];
  }
>;

export function newCardState<Card>(): CardState<Card> {
  return {
    vitals: null,
    reload: createCharacterReload(),
    restBank: 0,
    meal: null,
    unbankedWork: new Map(),
    kit: null,
    role: null,
    loot: null,
    seatModes: null,
    pathSpot: null,
    plannedMove: null,
  };
}

/** Only what differs from a new card, so most cards save nothing here. */
export function saveCardState<Card>(state: CardState<Card>): SavedCardState {
  const all = {
    vitals: state.vitals,
    reload: state.reload,
    restBank: state.restBank,
    meal: state.meal,
    unbankedWork: [...state.unbankedWork],
    role: state.role,
    seatModes: state.seatModes,
    pathSpot: state.pathSpot,
    plannedMove: state.plannedMove,
  } satisfies Record<Exclude<keyof CardState<Card>, HeldCards>, unknown>;
  const fresh = newCardState<Card>();
  const untouched = { ...fresh, unbankedWork: [] } as Record<string, unknown>;
  return structuredClone(
    Object.fromEntries(
      Object.entries(all).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(untouched[key])),
    ),
  );
}

export function loadCardState<Card>(saved: SavedCardState = {}): CardState<Card> {
  const { unbankedWork, ...rest } = structuredClone(saved);
  return { ...newCardState<Card>(), ...rest, unbankedWork: new Map(unbankedWork) };
}
