/** Self-initiated gun reload from equipped or adjacent ammo packs. */

import {
  ammoPackFitsWeapon,
  ammoRemaining,
  isRangedWeapon,
  weaponLoaded,
  type ItemCard,
} from "./itemData";

export type CharacterReload = {
  remainingMs: number;
  totalMs: number;
};

export function createCharacterReload(): CharacterReload {
  return { remainingMs: 0, totalMs: 0 };
}

export function reloadDurationMs(weapon: ItemCard): number | null {
  if (!isRangedWeapon(weapon) || weapon.reload == null) return null;
  if (weapon.reload < 0) return null;
  return Math.round(weapon.reload * 1000);
}

export function gunNeedsReload(weapon: ItemCard | null | undefined): boolean {
  if (!weapon || !isRangedWeapon(weapon) || weapon.capacity == null) {
    return false;
  }
  const loaded = weaponLoaded(weapon);
  return loaded != null && loaded < weapon.capacity;
}

export function matchingAmmoReserve(
  weapon: ItemCard | null | undefined,
  packs: readonly ItemCard[],
): number {
  if (!weapon || !isRangedWeapon(weapon)) return 0;
  return packs.reduce((sum, pack) => {
    if (!ammoPackFitsWeapon(pack, weapon)) return sum;
    return sum + ammoRemaining(pack);
  }, 0);
}

export function canStartReload(
  weapon: ItemCard | null | undefined,
  packs: readonly ItemCard[],
): boolean {
  if (!weapon || !gunNeedsReload(weapon)) return false;
  if (reloadDurationMs(weapon) == null) return false;
  return matchingAmmoReserve(weapon, packs) > 0;
}

export function roundsToLoad(
  weapon: ItemCard,
  reserve: number,
): number {
  const loaded = weaponLoaded(weapon) ?? 0;
  const capacity = weapon.capacity ?? loaded;
  return Math.max(0, Math.min(capacity - loaded, reserve));
}

export function fillWeapon(weapon: ItemCard, rounds: number): ItemCard {
  const loaded = weaponLoaded(weapon) ?? 0;
  const capacity = weapon.capacity ?? loaded;
  return {
    ...weapon,
    loaded: Math.min(capacity, loaded + Math.max(0, Math.floor(rounds))),
  };
}

export function tickReload(
  job: CharacterReload,
  dtMs: number,
): CharacterReload {
  if (job.remainingMs <= 0 || dtMs <= 0) return job;
  return {
    ...job,
    remainingMs: Math.max(0, job.remainingMs - dtMs),
  };
}

export function startReloadJob(totalMs: number): CharacterReload {
  return { remainingMs: totalMs, totalMs };
}

export function clearReloadJob(): CharacterReload {
  return createCharacterReload();
}

export function reloadInProgress(job: CharacterReload | undefined): boolean {
  return Boolean(job && job.remainingMs > 0);
}
