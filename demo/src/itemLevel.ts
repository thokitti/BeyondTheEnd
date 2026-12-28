/** Shared item level curve. Weapons use DPS; helmet and body armor use a share of that baseline. */

export const HELMET_ARMOR_SHARE = 0.15;
export const BODY_ARMOR_SHARE = 0.3;

/** Combat results are whole numbers. Any fraction rounds up. */
export function roundCombat(value: number): number {
  return Math.ceil(value);
}

export function rawLevelBaseline(level: number, modifier = 0): number {
  return ((level + 1) * 10 + modifier) * (level / 2);
}

export function levelBaseline(level: number, modifier = 0): number {
  return roundCombat(rawLevelBaseline(level, modifier));
}

export function damageValue(dps: number, time: number): number {
  return roundCombat(dps * time);
}

export function armorValue(
  level: number,
  share: number,
  modifier = 0,
): number {
  return roundCombat(share * rawLevelBaseline(level, modifier));
}

export function formatCombatNumber(value: number): string {
  return String(roundCombat(value));
}

export type TravelingBackpackBonuses = {
  scavenge: number;
  rations: number;
  medkits: number;
};

/** Traveling Backpack bonuses stack across 1–60. Each decade repeats +scavenge, +ration, +medkit, +scavenge. */
export function travelingBackpackBonuses(level: number): TravelingBackpackBonuses {
  const lv = Math.max(1, Math.min(60, Math.floor(level)));
  let scavenge = 0;
  let rations = 0;
  let medkits = 0;
  for (let decade = 0; decade < 6; decade += 1) {
    const base = decade * 10;
    if (lv >= base + 1) scavenge += 1;
    if (lv >= base + 4) rations += 1;
    if (lv >= base + 7) medkits += 1;
    if (lv >= base + 10) scavenge += 1;
  }
  return { scavenge, rations, medkits };
}

export function formatTravelingBackpackSlot(level: number): string {
  const bonus = travelingBackpackBonuses(level);
  const parts = [`+${bonus.scavenge} Scavenge`];
  if (bonus.rations) parts.push(`+${bonus.rations} Ration`);
  if (bonus.medkits) parts.push(`+${bonus.medkits} Medkit`);
  return `Backpack · ${parts.join(" · ")}`;
}

/** Work Pack extra tools. Null = unavailable or still TBD. */
export function workPackExtraTools(level: number): number | null {
  if (level < 20) return null;
  if (level <= 29) return 1;
  if (level <= 39) return 2;
  if (level <= 49) return null;
  if (level <= 60) return 3;
  return null;
}

export function formatWorkPackSlot(level: number): string {
  const extra = workPackExtraTools(level);
  if (extra == null) return "Backpack · Tools TBD";
  return extra === 1 ? "Backpack · +1 Tool" : `Backpack · +${extra} Tools`;
}
