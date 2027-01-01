/** Closed-character face stats: health, armor, hunger, and equipped combat output. */

import type { CharacterCard } from "./characterData";
import { CHARACTER_KIT_SLOTS, type CharacterKitSlotId } from "./characterKit";
import { formatHungerLabel } from "./hunger";
import {
  WEAPON_RANGED_DAMAGE_ICON_SRC,
  WEAPON_STAT_ICON_SRC,
  ammoPackFitsWeapon,
  ammoRemaining,
  isMeleeWeapon,
  isRangedWeapon,
  itemArmorValue,
  type ItemCard,
  weaponDamage,
  weaponLoaded,
} from "./itemData";
import { formatCombatNumber, rawLevelBaseline, roundCombat } from "./itemLevel";

export const CHARACTER_STAT_ICON_SRC = {
  health: "/art/icons/character-health.webp?v=1",
  armor: "/art/icons/character-armor.webp?v=1",
  hunger: "/art/icons/character-hunger.webp?v=2",
  melee: WEAPON_STAT_ICON_SRC.damage,
  ranged: WEAPON_RANGED_DAMAGE_ICON_SRC,
  ammo: WEAPON_STAT_ICON_SRC.ammo,
} as const;

export type CharacterFaceStatKey = keyof typeof CHARACTER_STAT_ICON_SRC;

export type CharacterFaceStat = {
  key: CharacterFaceStatKey;
  label: string;
  value: string;
  iconSrc: string;
  emptyLoaded?: boolean;
  emptyReserve?: boolean;
  hungry?: boolean;
};

export type CharacterFaceVitals = {
  health: number;
  maxHealth?: number;
  hunger: number;
  rationsFoodValue: number;
};

/** Working HP pool: five plain hits of the person's own level, plus a little per point. */
export const HEALTH_HITS = 5;
/** Each point of Brawns + Health adds 0.5%. */
export const HEALTH_PER_POINT = 0.005;

export function characterMaxHealth(card: CharacterCard): number {
  return roundCombat(
    rawLevelBaseline(card.level) *
      HEALTH_HITS *
      (1 + (card.groups.brawns + card.skills.health) * HEALTH_PER_POINT) *
      (card.toughness ?? 1),
  );
}

export function formatCharacterHealth(value: number): string {
  return Number.isInteger(value) ? String(value) : String(value);
}

/** Full pool prints max. Damaged prints current, then max in parentheses. */
export function formatCharacterHealthFace(
  health: number,
  maxHealth: number,
): string {
  if (health >= maxHealth) return formatCharacterHealth(maxHealth);
  return `${formatCharacterHealth(health)} (${formatCharacterHealth(maxHealth)})`;
}

export function kitItem(
  kit: readonly (ItemCard | null)[],
  slotId: CharacterKitSlotId,
): ItemCard | null {
  const index = CHARACTER_KIT_SLOTS.findIndex((slot) => slot.id === slotId);
  return index >= 0 ? (kit[index] ?? null) : null;
}

export function characterArmorTotal(kit: readonly (ItemCard | null)[]): number {
  return kit.reduce((sum, item) => sum + (item ? itemArmorValue(item) : 0), 0);
}

function ammoPackList(
  pack: ItemCard | readonly ItemCard[] | null,
): ItemCard[] {
  if (!pack) return [];
  return Array.isArray(pack) ? [...pack] : [pack as ItemCard];
}

export function characterAmmoReserve(
  ranged: ItemCard | null,
  pack: ItemCard | readonly ItemCard[] | null,
): number {
  if (!ranged || !isRangedWeapon(ranged) || !ranged.ammoType) return 0;
  return ammoPackList(pack).reduce((sum, item) => {
    if (!ammoPackFitsWeapon(item, ranged)) return sum;
    return sum + ammoRemaining(item);
  }, 0);
}

export function characterAmmoLabel(
  ranged: ItemCard | null,
  pack: ItemCard | readonly ItemCard[] | null,
): string {
  if (!ranged || !isRangedWeapon(ranged)) return "";
  const reserve = characterAmmoReserve(ranged, pack);
  const loaded = weaponLoaded(ranged);
  const gun =
    ranged.capacity == null || loaded == null
      ? "TBD"
      : `${loaded}/${ranged.capacity}`;
  return `${gun} (${reserve})`;
}

export function characterFaceStats(
  card: CharacterCard,
  kit: readonly (ItemCard | null)[] = [],
  ammoPacks: readonly ItemCard[] = [],
  vitals?: CharacterFaceVitals,
): CharacterFaceStat[] {
  const melee = kitItem(kit, "melee");
  const ranged = kitItem(kit, "ranged");
  const pack = ammoPacks.length > 0 ? ammoPacks : kitItem(kit, "ammo");
  const meleeDamage = melee && isMeleeWeapon(melee) ? weaponDamage(melee) : 0;
  const rangedDamage = ranged && isRangedWeapon(ranged) ? weaponDamage(ranged) : 0;
  const rangedGun = ranged && isRangedWeapon(ranged) ? ranged : null;
  const loaded = rangedGun ? weaponLoaded(rangedGun) : 0;
  const reserve = characterAmmoReserve(rangedGun, pack);
  const maxHealth = vitals?.maxHealth ?? characterMaxHealth(card);
  const health = vitals?.health ?? maxHealth;
  const hunger = vitals?.hunger ?? 0;
  const rationsFoodValue = vitals?.rationsFoodValue ?? 0;
  const stats: CharacterFaceStat[] = [
    {
      key: "health",
      label: "Health",
      value: formatCharacterHealthFace(health, maxHealth),
      iconSrc: CHARACTER_STAT_ICON_SRC.health,
    },
    {
      key: "armor",
      label: "Armor",
      value: formatCombatNumber(characterArmorTotal(kit)),
      iconSrc: CHARACTER_STAT_ICON_SRC.armor,
    },
    {
      key: "hunger",
      label: "Hunger",
      value: formatHungerLabel(hunger, rationsFoodValue),
      iconSrc: CHARACTER_STAT_ICON_SRC.hunger,
      hungry: hunger > 25,
    },
    {
      key: "melee",
      label: "Melee",
      value: formatCombatNumber(meleeDamage),
      iconSrc: CHARACTER_STAT_ICON_SRC.melee,
    },
    {
      key: "ranged",
      label: "Ranged",
      value: formatCombatNumber(rangedDamage),
      iconSrc: CHARACTER_STAT_ICON_SRC.ranged,
    },
  ];
  if (rangedGun) {
    stats.push({
      key: "ammo",
      label: "Ammo",
      value: characterAmmoLabel(rangedGun, pack),
      iconSrc: CHARACTER_STAT_ICON_SRC.ammo,
      emptyLoaded: loaded === 0,
      emptyReserve: reserve === 0,
    });
  }
  return stats;
}

export const CHARACTER_FACE_STAT_ROWS: CharacterFaceStatKey[][] = [
  ["health", "armor", "hunger"],
  ["melee", "ranged", "ammo"],
];
