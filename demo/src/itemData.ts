/** Item cards — working demo catalog. Frames inherit from the shared set. */

import {
  frameSrc,
  qualityForLevel,
  qualityLabel,
  type CardQuality,
} from "./cardFrame";
import {
  HELMET_ARMOR_SHARE,
  armorValue,
  formatCombatNumber,
  formatTravelingBackpackSlot,
  formatWorkPackSlot,
} from "./itemLevel";

export type ItemQuality = CardQuality;

export type ItemCard = {
  id: string;
  name: string;
  cardLabel: string;
  quality: ItemQuality;
  qualityLabel: string;
  slotLabel: string;
  /** Every Item card has a level. Live faces pick frame quality from this level. */
  level: number;
  /** Combat modifier on helmets and other leveled gear. Plain cards use 0. */
  modifier?: number;
  /** Full pack size for ammunition. */
  packSize?: number;
  /** Rounds left in an ammunition pack. Live faces read this. */
  remaining?: number;
  frameSrc: string;
  plateSrc: string;
};

export function isAmmoItem(item: ItemCard): boolean {
  return item.id.startsWith("item.ammo.");
}

export function ammoPackSize(item: ItemCard): number {
  return item.packSize ?? item.remaining ?? 0;
}

export function ammoRemaining(item: ItemCard): number {
  return item.remaining ?? ammoPackSize(item);
}

export function ammoRemainingLabel(item: ItemCard): string {
  return `Remaining ${ammoRemaining(item)}/${ammoPackSize(item)}`;
}

/** Rules-band lines for an Item face. Ammo shows the live pack count. */
export function itemRulesLines(item: ItemCard): string[] {
  if (isAmmoItem(item)) return [ammoRemainingLabel(item)];
  return [item.slotLabel];
}

/** Spend rounds from an ammo pack. Remaining never drops below 0. */
export function spendAmmoRounds(item: ItemCard, rounds: number): ItemCard {
  if (!isAmmoItem(item)) return item;
  const packSize = ammoPackSize(item);
  const spent = Math.max(0, Math.floor(rounds));
  return {
    ...item,
    packSize,
    remaining: Math.max(0, ammoRemaining(item) - spent),
  };
}

export const IRON_ORE_PLATE = "/art/plates/plate-iron-ore-v1.png";
export const IRON_BAR_PLATE = "/art/plates/plate-iron-bar-v1.png";
export const WOOD_PLATE = "/art/plates/plate-wood-v1.png";
export const PLANK_PLATE = "/art/plates/plate-plank-v1.png";
export const TACTICAL_HELMET_PLATE = "/art/plates/plate-tactical-helmet-v1.png";
export const FIELD_HELMET_PLATE = "/art/plates/plate-field-helmet-v1.png";
export const TRAVELING_BACKPACK_PLATE = "/art/plates/plate-traveling-backpack-v1.png";
export const WORK_PACK_PLATE = "/art/plates/plate-work-pack-v1.png";

export {
  FRAME_ART_BOX as QUALITY_ART_BOX,
  FRAME_NAME_BOX as QUALITY_NAME_BOX,
  FRAME_RULES_BOX as QUALITY_RULES_BOX,
} from "./cardFrame";

function itemFrameFields(level: number): Pick<
  ItemCard,
  "quality" | "qualityLabel" | "frameSrc"
> {
  const quality = qualityForLevel(level);
  return {
    quality,
    qualityLabel: qualityLabel(quality),
    frameSrc: frameSrc("item", quality),
  };
}

/** Apply a level and the matching live item frame quality. */
export function withItemLevel(item: ItemCard, level: number): ItemCard {
  return {
    ...item,
    level,
    ...itemFrameFields(level),
  };
}

function weaponCard(
  slug: string,
  name: string,
  cardLabel: string,
  slotLabel: string,
  plateSrc: string,
  level = 1,
): ItemCard {
  return {
    id: `item.weapon.${slug}`,
    name,
    cardLabel,
    ...itemFrameFields(level),
    slotLabel,
    level,
    plateSrc,
  };
}

export type ItemLevelRange = {
  min: number;
  max: number;
};

const MELEE_WEAPON_DEFS: {
  slug: string;
  name: string;
  cardLabel: string;
  level: number;
  range: ItemLevelRange;
}[] = [
  {
    slug: "broadsword",
    name: "Broadsword",
    cardLabel: "BROADSWORD",
    level: 1,
    range: { min: 1, max: 20 },
  },
  {
    slug: "hand-axe",
    name: "Hand Axe",
    cardLabel: "HAND AXE",
    level: 1,
    range: { min: 1, max: 20 },
  },
  {
    slug: "cudgel",
    name: "Cudgel",
    cardLabel: "CUDGEL",
    level: 1,
    range: { min: 1, max: 20 },
  },
  {
    slug: "ragnarok-warblade",
    name: "Ragnarok Warblade",
    cardLabel: "RAGNAROK WARBLADE",
    level: 20,
    range: { min: 20, max: 60 },
  },
  {
    slug: "juggernaut-gauntlet",
    name: "Juggernaut Gauntlet",
    cardLabel: "JUGGERNAUT GAUNTLET",
    level: 20,
    range: { min: 20, max: 60 },
  },
  {
    slug: "daggerfang-knife",
    name: "Daggerfang Knife",
    cardLabel: "DAGGERFANG KNIFE",
    level: 10,
    range: { min: 10, max: 60 },
  },
];

export const MELEE_WEAPON_LEVEL_RANGES: Record<string, ItemLevelRange> =
  Object.fromEntries(
    MELEE_WEAPON_DEFS.map((weapon) => [
      `item.weapon.${weapon.slug}`,
      weapon.range,
    ]),
  );

export const MELEE_WEAPON_CARDS: ItemCard[] = MELEE_WEAPON_DEFS.map((weapon) =>
  weaponCard(
    weapon.slug,
    weapon.name,
    weapon.cardLabel,
    "Melee",
    `/art/plates/plate-${weapon.slug}-v1.png`,
    weapon.level,
  ),
);

const RANGED_WEAPON_DEFS: {
  slug: string;
  name: string;
  cardLabel: string;
}[] = [
  { slug: "rusty-spinner", name: "Rusty Spinner", cardLabel: "RUSTY SPINNER" },
  { slug: "six-bang-special", name: "Six-Bang Special", cardLabel: "SIX-BANG SPECIAL" },
  { slug: "viper-mk-7", name: "Viper Mk-7", cardLabel: "VIPER MK-7" },
  { slug: "cyclone-smg", name: "Cyclone SMG", cardLabel: "CYCLONE SMG" },
  { slug: "havoc-12", name: "Havoc-12", cardLabel: "HAVOC-12" },
  { slug: "thunderstrike-50", name: "Thunderstrike .50", cardLabel: "THUNDERSTRIKE .50" },
  { slug: "reaper-x9", name: "Reaper X9", cardLabel: "REAPER X9" },
  { slug: "stormbreaker-lmg", name: "Stormbreaker LMG", cardLabel: "STORMBREAKER LMG" },
  { slug: "titan-railgun", name: "Titan Railgun", cardLabel: "TITAN RAILGUN" },
  { slug: "specter-gauss-rifle", name: "Specter Gauss Rifle", cardLabel: "SPECTER GAUSS RIFLE" },
  { slug: "nova-plasma-rifle", name: "Nova Plasma Rifle", cardLabel: "NOVA PLASMA RIFLE" },
  { slug: "ion-fang-pistol", name: "Ion Fang Pistol", cardLabel: "ION FANG PISTOL" },
  { slug: "helix-beam-carbine", name: "Helix Beam Carbine", cardLabel: "HELIX BEAM CARBINE" },
  { slug: "onyx-emp-launcher", name: "Onyx EMP Launcher", cardLabel: "ONYX EMP LAUNCHER" },
  {
    slug: "eclipse-tactical-crossbow",
    name: "Eclipse Tactical Crossbow",
    cardLabel: "ECLIPSE TACTICAL CROSSBOW",
  },
  { slug: "makeshift-bow", name: "Makeshift Bow", cardLabel: "MAKESHIFT BOW" },
  {
    slug: "nyx-compound-bow",
    name: "Nyx Compound Bow",
    cardLabel: "NYX COMPOUND BOW",
  },
];

export const RANGED_WEAPON_CARDS: ItemCard[] = RANGED_WEAPON_DEFS.map((weapon) =>
  weaponCard(
    weapon.slug,
    weapon.name,
    weapon.cardLabel,
    "Ranged",
    `/art/plates/plate-${weapon.slug}-v1.png`,
  ),
);

function bulkItem(
  id: string,
  name: string,
  cardLabel: string,
  slotLabel: string,
  plateSrc: string,
): ItemCard {
  const level = 1;
  return {
    id,
    name,
    cardLabel,
    ...itemFrameFields(level),
    slotLabel,
    level,
    plateSrc,
  };
}

export const WOOD_CARD = bulkItem(
  "item.bulk.wood",
  "Wood",
  "WOOD",
  "Timber",
  WOOD_PLATE,
);

export const PLANK_CARD = bulkItem(
  "item.bulk.plank",
  "Plank",
  "PLANK",
  "Timber",
  PLANK_PLATE,
);

export const IRON_ORE_CARD = bulkItem(
  "item.bulk.iron-ore",
  "Iron ore",
  "IRON ORE",
  "Ore",
  IRON_ORE_PLATE,
);

export const IRON_BAR_CARD = bulkItem(
  "item.bulk.iron-bar",
  "Iron bar",
  "IRON BAR",
  "Refined",
  IRON_BAR_PLATE,
);

export const BULK_ITEM_CARDS: ItemCard[] = [
  WOOD_CARD,
  PLANK_CARD,
  IRON_ORE_CARD,
  IRON_BAR_CARD,
];

function helmetCard(
  id: string,
  name: string,
  cardLabel: string,
  plateSrc: string,
  modifier = 0,
): ItemCard {
  const level = 1;
  return {
    id,
    name,
    cardLabel,
    ...itemFrameFields(level),
    slotLabel: `Helmet · Armor ${formatCombatNumber(armorValue(level, HELMET_ARMOR_SHARE, modifier))}`,
    level,
    modifier,
    plateSrc,
  };
}

export const TACTICAL_HELMET_CARD: ItemCard = helmetCard(
  "item.helmet.tactical-helmet",
  "Tactical Helmet",
  "TACTICAL HELMET",
  TACTICAL_HELMET_PLATE,
);

export const FIELD_HELMET_CARD: ItemCard = helmetCard(
  "item.helmet.field-helmet",
  "Field Helmet",
  "FIELD HELMET",
  FIELD_HELMET_PLATE,
  -2,
);

export const HELMET_CARDS: ItemCard[] = [
  TACTICAL_HELMET_CARD,
  FIELD_HELMET_CARD,
];

export const TRAVELING_BACKPACK_CARD: ItemCard = {
  id: "item.backpack.traveling-backpack",
  name: "Traveling Backpack",
  cardLabel: "TRAVELING BACKPACK",
  ...itemFrameFields(1),
  slotLabel: formatTravelingBackpackSlot(1),
  level: 1,
  plateSrc: TRAVELING_BACKPACK_PLATE,
};

export const WORK_PACK_CARD: ItemCard = {
  id: "item.backpack.work-pack",
  name: "Work Pack",
  cardLabel: "WORK PACK",
  ...itemFrameFields(20),
  slotLabel: formatWorkPackSlot(20),
  level: 20,
  plateSrc: WORK_PACK_PLATE,
};

export const BACKPACK_CARDS: ItemCard[] = [
  TRAVELING_BACKPACK_CARD,
  WORK_PACK_CARD,
];

const AMMO_DEFS: {
  slug: string;
  name: string;
  cardLabel: string;
  count: number;
}[] = [
  { slug: "arrows", name: "Arrows", cardLabel: "ARROWS", count: 10 },
  { slug: "bolts", name: "Bolts", cardLabel: "BOLTS", count: 10 },
  {
    slug: "shotgun-shells",
    name: "Shotgun shells",
    cardLabel: "SHOTGUN SHELLS",
    count: 20,
  },
  { slug: "9mm", name: "9mm", cardLabel: "9MM", count: 50 },
  { slug: "556", name: "5.56", cardLabel: "5.56", count: 50 },
  { slug: "762", name: "7.62", cardLabel: "7.62", count: 50 },
  { slug: "50-bmg", name: ".50 BMG", cardLabel: ".50 BMG", count: 20 },
  {
    slug: "energy-cartridges",
    name: "Energy cartridges",
    cardLabel: "ENERGY CARTRIDGES",
    count: 20,
  },
  {
    slug: "44-magnum",
    name: ".44 Magnum",
    cardLabel: ".44 MAGNUM",
    count: 50,
  },
];

function ammoCard(
  slug: string,
  name: string,
  cardLabel: string,
  count: number,
): ItemCard {
  const level = 1;
  return {
    id: `item.ammo.${slug}`,
    name,
    cardLabel,
    ...itemFrameFields(level),
    slotLabel: "Ammo",
    level,
    packSize: count,
    remaining: count,
    plateSrc: `/art/plates/plate-${slug}-v1.png`,
  };
}

export const AMMO_CARDS: ItemCard[] = AMMO_DEFS.map((ammo) =>
  ammoCard(ammo.slug, ammo.name, ammo.cardLabel, ammo.count),
);

export const ALL_ITEM_CARDS: ItemCard[] = [
  ...MELEE_WEAPON_CARDS,
  ...RANGED_WEAPON_CARDS,
  ...BULK_ITEM_CARDS,
  ...HELMET_CARDS,
  ...BACKPACK_CARDS,
  ...AMMO_CARDS,
];
