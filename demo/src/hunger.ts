/** Personal hunger, edible food, meals, and starvation. */

import { COLONY_HOUR_MS, COLONY_HOURS_PER_DAY } from "./clock";
import type { ItemCard } from "./itemData";

export const HUNGER_MAX = 100;
export const HUNGER_EAT_AT = 25;
export const HUNGER_PENALTY_AFTER = 25;
/** Starving costs this share of full health each colony hour. */
export const STARVE_SHARE_PER_HOUR = 0.1;
export const EAT_MS = 15_000;
export const RATIONS_STACK_CAP = 3;
export const FOOD_VALUE = 20;
export const FOOD_USAGE = 1;
export const FOOD_DEGRADE_HOURS = 14 * COLONY_HOURS_PER_DAY;
export const FOOD_DEGRADE_MS = FOOD_DEGRADE_HOURS * COLONY_HOUR_MS;

export type CharacterVitals = {
  hunger: number;
  health: number;
  maxHealth: number;
  eatRemainingMs: number;
  eatTotalMs: number;
};

export function createCharacterVitals(maxHealth: number): CharacterVitals {
  return {
    hunger: 0,
    health: maxHealth,
    maxHealth,
    eatRemainingMs: 0,
    eatTotalMs: 0,
  };
}

export function isEdibleItem(item: ItemCard | null | undefined): boolean {
  return Boolean(item?.edible);
}

export function foodValueOf(item: ItemCard | null | undefined): number {
  return isEdibleItem(item) ? (item?.foodValue ?? 0) : 0;
}

export function foodDegradeMs(item: ItemCard): number {
  return item.degradeMs ?? item.degradeMaxMs ?? FOOD_DEGRADE_MS;
}

export function hungerPenalty(hunger: number): number {
  if (hunger <= HUNGER_PENALTY_AFTER) return 0;
  return Math.min(0.75, (Math.min(HUNGER_MAX, hunger) - HUNGER_PENALTY_AFTER) / 100);
}

export function workSpeedFactor(hunger: number): number {
  return Math.max(0.25, 1 - hungerPenalty(hunger));
}

export function formatHungerLabel(hunger: number, rationsFoodValue: number): string {
  return `${Math.round(hunger)} (${Math.round(rationsFoodValue)})`;
}

export function formatDegradeLabel(ms: number): string {
  const hours = Math.max(0, Math.ceil(ms / COLONY_HOUR_MS));
  const days = Math.floor(hours / COLONY_HOURS_PER_DAY);
  const rem = hours % COLONY_HOURS_PER_DAY;
  if (days > 0 && rem > 0) return `${days}d ${rem}h`;
  if (days > 0) return `${days}d`;
  return `${hours}h`;
}

export function degradeFoodItem(item: ItemCard, dtMs: number): ItemCard {
  if (!isEdibleItem(item) || dtMs <= 0) return item;
  const max = item.degradeMaxMs ?? FOOD_DEGRADE_MS;
  return {
    ...item,
    degradeMaxMs: max,
    degradeMs: Math.max(0, foodDegradeMs(item) - dtMs),
  };
}

export function starveLoss(maxHealth: number): number {
  return Math.max(1, Math.round(maxHealth * STARVE_SHARE_PER_HOUR));
}

export function applyHungerHours(
  vitals: CharacterVitals,
  hours: number,
): CharacterVitals {
  let next = { ...vitals };
  for (let i = 0; i < hours; i += 1) {
    if (next.hunger < HUNGER_MAX) {
      next.hunger = Math.min(HUNGER_MAX, next.hunger + 1);
    } else {
      next.health = Math.max(0, next.health - starveLoss(next.maxHealth));
    }
  }
  return next;
}

export function finishMeal(vitals: CharacterVitals, foodValue: number): CharacterVitals {
  return {
    ...vitals,
    hunger: Math.max(0, vitals.hunger - foodValue),
    eatRemainingMs: 0,
    eatTotalMs: 0,
  };
}
