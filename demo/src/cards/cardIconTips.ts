/** Tooltip text for the icons on card faces: what the number is and how it is worked out. */

import type { BlueprintGoods } from "../blueprintData";
import type { CharacterCard } from "../characterData";
import {
  HEALTH_HITS,
  HEALTH_PER_POINT,
  characterAmmoReserve,
  characterArmorTotal,
  characterMaxHealth,
  formatCharacterHealth,
  kitItem,
  type CharacterFaceStat,
  type CharacterFaceVitals,
} from "../characterFace";
import { CHARACTER_KIT_SLOTS } from "../characterOpen";
import { COMBAT } from "../combat";
import { WORK_CYCLE_MS, formatJobTime } from "../clock";
import {
  HUNGER_EAT_AT,
  HUNGER_MAX,
  HUNGER_PENALTY_AFTER,
  starveLoss,
  workSpeedFactor,
} from "../hunger";
import {
  ammoPackFitsWeapon,
  ammoRemaining,
  formatWeaponSeconds,
  isMeleeWeapon,
  isRangedWeapon,
  itemArmorValue,
  weaponDamage,
  weaponLoaded,
  type ItemCard,
  type WeaponFaceStat,
} from "../itemData";
import {
  BODY_ARMOR_SHARE,
  HELMET_ARMOR_SHARE,
  BASE_WEAPON_TIME,
  POWER_BASE,
  POWER_GROWTH,
  POWER_PER_MODIFIER,
  rawLevelBaseline,
} from "../itemLevel";
import {
  chancePoolTooltipDetail,
  type ChanceOutput,
  type RecipeOutput,
} from "../locationData";

export type CardIconTip = {
  title: string;
  detail: string;
};

const CREW_SIZES = [1, 2, 4];

function num(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** "= 1.5, rounds up to 2", or just "= 10" when nothing was rounded. */
function result(raw: number, rounded: number): string {
  const shown = num(raw);
  return shown === String(rounded)
    ? `= ${shown}`
    : `= ${shown}, rounds up to ${rounded}`;
}

function powerFormula(level: number): string {
  return level <= 1
    ? `${POWER_BASE}`
    : `${POWER_BASE} × ${POWER_GROWTH}^${level - 1}`;
}

function levelFormula(item: ItemCard): string {
  const modifier = item.modifier ?? 0;
  const base = powerFormula(item.level);
  return modifier === 0
    ? base
    : `${base} × ${num(1 + modifier * POWER_PER_MODIFIER)}`;
}

function modifierLines(item: ItemCard): string[] {
  const modifier = item.modifier ?? 0;
  if (modifier === 0) return [];
  return [
    `Item modifier: ${modifier > 0 ? "+" : "−"}${Math.abs(modifier * POWER_PER_MODIFIER * 100)}%`,
  ];
}

function damageLines(item: ItemCard): string[] {
  const modifier = item.modifier ?? 0;
  const power = rawLevelBaseline(item.level, modifier);
  const time = item.time ?? 1;
  return [
    ...modifierLines(item),
    `Power at level ${item.level}: ${levelFormula(item)} = ${num(power)}`,
    `Damage per hit: ${num(power)} × ${num(time)}s / ${BASE_WEAPON_TIME}s ${result((power * time) / BASE_WEAPON_TIME, weaponDamage(item))}`,
  ];
}

function timeLine(item: ItemCard): string {
  const time = item.time ?? 1;
  return `One strike every ${formatWeaponSeconds(time)}. Slower weapons hit harder.`;
}

function loadedLine(item: ItemCard): string {
  const loaded = weaponLoaded(item);
  return item.capacity == null || loaded == null
    ? "Capacity is TBD."
    : `${loaded} loaded of ${item.capacity}`;
}

function reloadLine(item: ItemCard): string {
  return item.reload == null
    ? "Reload time is TBD."
    : `One reload takes ${item.reload}s, however many shots are missing.`;
}

export function weaponStatTip(item: ItemCard, stat: WeaponFaceStat): CardIconTip {
  const title = `${stat.label} ${stat.value}`;
  const lines: string[] = [];
  if (stat.key === "damage") lines.push(...damageLines(item));
  if (stat.key === "time") {
    lines.push(timeLine(item));
    if (item.reach != null) lines.push(`Reach: ${item.reach} fields`);
  }
  if (stat.key === "ammo") {
    lines.push(loadedLine(item), `Uses ${item.ammoType ?? "TBD"}.`);
  }
  if (stat.key === "reload") lines.push(reloadLine(item));
  return { title, detail: lines.join("\n") };
}

function healthLines(
  card: CharacterCard,
  health: number,
  maxHealth: number,
): string[] {
  const lines = [
    `Level ${card.level}: ${HEALTH_HITS} × ${powerFormula(card.level)} = ${num(HEALTH_HITS * rawLevelBaseline(card.level))}`,
    `Brawns ${card.groups.brawns} + Health ${card.skills.health}: +${num((card.groups.brawns + card.skills.health) * HEALTH_PER_POINT * 100)}%`,
    ...(card.toughness ? [`Toughness: × ${num(card.toughness)}`] : []),
    `Max: ${formatCharacterHealth(characterMaxHealth(card))}`,
  ];
  if (health < maxHealth) {
    lines.push(
      `Now: ${formatCharacterHealth(health)} / ${formatCharacterHealth(maxHealth)} = ${Math.round((health / maxHealth) * 100)}%`,
      health <= maxHealth * COMBAT.woundedAt
        ? `Wounded: works at ${COMBAT.woundedWork * 100}% speed`
        : `Rest heals ${COMBAT.restPerHour * 100}% each colony hour`,
    );
  }
  return lines;
}

function armorLines(kit: readonly (ItemCard | null)[]): string[] {
  const worn = kit.filter(
    (item): item is ItemCard => item !== null && itemArmorValue(item) > 0,
  );
  if (worn.length === 0) {
    return ["No helmet or body armor equipped.", "Every hit does full damage."];
  }
  const lines = worn.flatMap((item) => {
    const share = item.id.startsWith("item.helmet.")
      ? HELMET_ARMOR_SHARE
      : BODY_ARMOR_SHARE;
    const raw = share * rawLevelBaseline(item.level, item.modifier ?? 0);
    return [
      `${item.name}, level ${item.level}`,
      ...modifierLines(item),
      `${Math.round(share * 100)}% × ${levelFormula(item)} ${result(raw, itemArmorValue(item))}`,
    ];
  });
  if (worn.length > 1) {
    lines.push(
      `Total: ${worn.map((item) => itemArmorValue(item)).join(" + ")} = ${characterArmorTotal(kit)}`,
    );
  }
  return lines;
}

function hungerLines(
  hunger: number,
  rationsFoodValue: number,
  maxHealth: number,
): string[] {
  const lines = [
    `Hunger: ${Math.round(hunger)} of ${HUNGER_MAX}, +1 each colony hour`,
    `Food in Rations: ${Math.round(rationsFoodValue)}`,
    `Eats from hunger ${HUNGER_EAT_AT}. A meal lowers hunger by its food value.`,
  ];
  const speed = Math.round(workSpeedFactor(hunger) * 100);
  lines.push(
    speed < 100
      ? `Work speed: 100% − (${Math.round(hunger)} − ${HUNGER_PENALTY_AFTER})% = ${speed}%`
      : `Work speed: 100%. Drops 1% per point above ${HUNGER_PENALTY_AFTER}.`,
  );
  if (hunger >= HUNGER_MAX) {
    lines.push(`Starving: −${starveLoss(maxHealth)} health each colony hour`);
  }
  return lines;
}

function characterAmmoLines(
  gun: ItemCard,
  packs: readonly ItemCard[],
): string[] {
  const matching = packs.filter((pack) => ammoPackFitsWeapon(pack, gun));
  const counts = matching.map((pack) => ammoRemaining(pack));
  const reserve = characterAmmoReserve(gun, packs);
  const sum = counts.length > 1 ? `${counts.join(" + ")} = ${reserve}` : `${reserve}`;
  return [
    `${gun.name}: ${loadedLine(gun)}`,
    matching.length > 0
      ? `Reserve in ${gun.ammoType} packs: ${sum}`
      : `Reserve: 0. No ${gun.ammoType ?? "matching"} pack equipped.`,
    reloadLine(gun),
  ];
}

export function characterStatTip(
  stat: CharacterFaceStat,
  card: CharacterCard,
  kit: readonly (ItemCard | null)[] = [],
  ammoPacks: readonly ItemCard[] = [],
  vitals?: CharacterFaceVitals,
): CardIconTip {
  const title = `${stat.label} ${stat.value}`;
  const weaponLines = (weapon: ItemCard | null, kind: string) =>
    weapon
      ? [`${weapon.name}, level ${weapon.level}`, ...damageLines(weapon), timeLine(weapon)]
      : [`No ${kind} weapon equipped.`];
  const melee = kitItem(kit, "melee");
  const ranged = kitItem(kit, "ranged");
  const gun = ranged && isRangedWeapon(ranged) ? ranged : null;
  let lines: string[] = [];
  switch (stat.key) {
    case "health": {
      const maxHealth = vitals?.maxHealth ?? characterMaxHealth(card);
      lines = healthLines(card, vitals?.health ?? maxHealth, maxHealth);
      break;
    }
    case "armor":
      lines = armorLines(kit);
      break;
    case "hunger":
      lines = hungerLines(
        vitals?.hunger ?? 0,
        vitals?.rationsFoodValue ?? 0,
        vitals?.maxHealth ?? characterMaxHealth(card),
      );
      break;
    case "melee":
      lines = weaponLines(melee && isMeleeWeapon(melee) ? melee : null, "melee");
      lines.push("Reach: the 8 fields around them.");
      break;
    case "ranged":
      lines = weaponLines(gun, "ranged");
      if (gun?.reach != null) {
        lines.push(`Reach: ${gun.reach} fields. No shooting with an enemy right beside them.`);
      }
      break;
    case "ammo": {
      const slotPack = kitItem(kit, "ammo");
      const packs = ammoPacks.length > 0 ? ammoPacks : slotPack ? [slotPack] : [];
      if (gun) lines = characterAmmoLines(gun, packs);
      break;
    }
  }
  return { title, detail: lines.join("\n") };
}

export function characterKitTip(kit: readonly (ItemCard | null)[]): CardIconTip {
  const filled = CHARACTER_KIT_SLOTS.flatMap((slot, index) => {
    const item = kit[index];
    return item ? [`${slot.label}: ${item.name}`] : [];
  });
  return {
    title: `Kit ${filled.length}/${CHARACTER_KIT_SLOTS.length}`,
    detail: filled.length > 0 ? filled.join("\n") : "Nothing equipped.",
  };
}

export const LOCATION_SEATS_TIP: CardIconTip = {
  title: "Resource seats",
  detail:
    "Sets which of the 8 fields around this building take goods in, out, both, or neither.",
};

function cycleLine(): string {
  const times = CREW_SIZES.map(
    (crew) => `${crew} → ${formatJobTime(WORK_CYCLE_MS / crew)}`,
  );
  return `Cycle time by healthy workers: ${times.join(", ")}`;
}

export function locationInputTip(input: RecipeOutput): CardIconTip {
  return {
    title: input.title,
    detail: `${input.detail}\nUses ${input.count} per work cycle.\n${cycleLine()}`,
  };
}

export function locationOutputTip(out: RecipeOutput): CardIconTip {
  return {
    title: out.title,
    detail: `${out.detail}\nGives ${out.count} per work cycle.\n${cycleLine()}`,
  };
}

export function locationChanceTip(chances: ChanceOutput[]): CardIconTip {
  const known = chances.flatMap((entry) =>
    entry.chance == null ? [] : [entry.chance],
  );
  const lines = [
    chancePoolTooltipDetail(chances),
    "Each is rolled separately when a cycle finishes.",
  ];
  if (known.length > 1) {
    const miss = known.reduce((product, chance) => product * (1 - chance / 100), 1);
    lines.push(
      `At least one: 100% − ${known.map((chance) => `${100 - chance}%`).join(" × ")} = ${num((1 - miss) * 100)}%`,
    );
  }
  if (known.length < chances.length) lines.push("TBD finds do not drop yet.");
  return { title: "Random finds", detail: lines.join("\n") };
}

export function blueprintGoodTip(good: BlueprintGoods, have: number): CardIconTip {
  const left = Math.max(0, good.count - have);
  return {
    title: `${good.name} ${have} (${good.count})`,
    detail: [
      left > 0
        ? `${good.count} needed − ${have} used = ${left} left`
        : `All ${good.count} are in.`,
      "Matching cards on the 8 seats around this card are used as they are placed.",
    ].join("\n"),
  };
}
