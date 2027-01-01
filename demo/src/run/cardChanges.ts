/**
 * What play has changed on a catalog card. A save holds the card's id and these values,
 * so new art, names, and balance also reach cards in old saves.
 */

import { catalogCardById, cloneCatalogCard, withCatalogLevel, type CatalogCard } from "../cardCatalog";
import type { CharacterCard } from "../characterData";
import type { ItemCard } from "../itemData";

const ITEM_CHANGES = ["remaining", "loaded", "usage", "degradeMs"] as const satisfies readonly (keyof ItemCard)[];
const GROWTH = [
  "xpProgress",
  "frontSkills",
  "groups",
  "skills",
  "groupProgress",
  "skillProgress",
] as const satisfies readonly (keyof CharacterCard)[];

export type CardChanges = {
  level?: number;
  item?: Partial<Pick<ItemCard, (typeof ITEM_CHANGES)[number]>>;
  growth?: Partial<Pick<CharacterCard, (typeof GROWTH)[number]>>;
  usesLeft?: number;
  done?: boolean;
};

/** A card fresh from the catalog, free to change. */
export function newCatalogCard(id: string, level?: number): CatalogCard | undefined {
  const source = catalogCardById(id);
  if (!source) return undefined;
  const card = cloneCatalogCard(source);
  return level === undefined ? card : withCatalogLevel(card, level);
}

function picked<T extends object, K extends keyof T>(from: T, keys: readonly K[]): Partial<Pick<T, K>> {
  return Object.fromEntries(
    keys.filter((key) => from[key] !== undefined).map((key) => [key, structuredClone(from[key])]),
  ) as Partial<Pick<T, K>>;
}

export function changesOf(entry: CatalogCard): CardChanges {
  switch (entry.kind) {
    case "location":
      return { level: entry.location.level };
    case "item":
      return { level: entry.item.level, item: picked(entry.item, ITEM_CHANGES) };
    case "blueprint":
      return { level: entry.blueprint.level, usesLeft: entry.blueprint.usesLeft };
    case "quest":
      return { done: entry.quest.done };
    case "character":
      // An enemy's skills follow from its level. Own people earned theirs.
      return entry.character.side === "enemy"
        ? { level: entry.character.level }
        : { level: entry.character.level, growth: picked(entry.character, GROWTH) };
    case "template":
      return {};
  }
}

/** The catalog card as it was when `changes` was taken. Undefined when the card no longer exists. */
export function catalogCardWith(id: string, changes: CardChanges): CatalogCard | undefined {
  const entry = newCatalogCard(id, changes.level);
  if (!entry) return undefined;
  const { item, growth, usesLeft, done } = structuredClone(changes);
  if (entry.kind === "item") return { ...entry, item: { ...entry.item, ...item } };
  if (entry.kind === "character") return { ...entry, character: { ...entry.character, ...growth } };
  if (entry.kind === "blueprint" && usesLeft !== undefined) {
    return { ...entry, blueprint: { ...entry.blueprint, usesLeft } };
  }
  if (entry.kind === "quest" && done !== undefined) return { ...entry, quest: { ...entry.quest, done } };
  return entry;
}
