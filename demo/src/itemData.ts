/** Item cards — working demo catalog. Frames inherit from the shared set. */

import {
  frameSrc,
  qualityForLevel,
  qualityLabel,
  type CardQuality,
} from "./cardFrame";
import {
  BODY_ARMOR_SHARE,
  HELMET_ARMOR_SHARE,
  armorValue,
  damageValue,
  formatCombatNumber,
  formatTravelingBackpackSlot,
  formatWorkPackSlot,
  rawLevelBaseline,
} from "./itemLevel";
import {
  FOOD_DEGRADE_MS,
  FOOD_USAGE,
  FOOD_VALUE,
  formatDegradeLabel,
  foodDegradeMs,
  isEdibleItem,
} from "./hunger";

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
  /** Seconds between hits. Weapons only. */
  time?: number;
  /** Steps a shot can travel. Ranged only. */
  reach?: number;
  /** Ammo pack type the gun spends. Ranged only. */
  ammoType?: string;
  /** Shots the gun holds. Null means TBD. Ranged only. */
  capacity?: number | null;
  /** Seconds to fill the gun. Null means TBD. Ranged only. */
  reload?: number | null;
  /** Loaded shots. Defaults to 0 when unset. */
  loaded?: number;
  /** True when the card can be eaten. */
  edible?: boolean;
  /** Hunger reduced when this card is eaten. */
  foodValue?: number;
  /** Uses left. Edible cards start at 1. */
  usage?: number;
  /** Remaining degradation time in colony-clock ms. */
  degradeMs?: number;
  /** Full degradation length in colony-clock ms. */
  degradeMaxMs?: number;
  frameSrc: string;
  plateSrc: string;
};

export type WeaponStatKey = "damage" | "time" | "ammo" | "reload";

export type WeaponFaceStat = {
  key: WeaponStatKey;
  label: string;
  value: string;
  score: number | null;
  iconSrc: string;
  /** True when a ranged gun has 0 loaded shots. */
  empty?: boolean;
};

export const WEAPON_STAT_ICON_SRC: Record<WeaponStatKey, string> = {
  damage: "/art/icons/weapon-melee.webp?v=3",
  time: "/art/icons/weapon-time.webp?v=2",
  ammo: "/art/icons/weapon-ammo.webp?v=2",
  reload: "/art/icons/weapon-reload.webp?v=2",
};

export const WEAPON_RANGED_DAMAGE_ICON_SRC = "/art/icons/weapon-ranged.webp?v=3";

export function isAmmoItem(item: ItemCard): boolean {
  return item.id.startsWith("item.ammo.");
}

export function isWeaponItem(item: ItemCard): boolean {
  return item.id.startsWith("item.weapon.");
}

export function isRangedWeapon(item: ItemCard): boolean {
  return isWeaponItem(item) && item.slotLabel.startsWith("Ranged");
}

export function isMeleeWeapon(item: ItemCard): boolean {
  return isWeaponItem(item) && item.slotLabel.startsWith("Melee");
}

export function itemSlotName(item: ItemCard): string {
  return item.slotLabel.split("·")[0]?.trim() || item.slotLabel;
}

/** Armor granted by a worn item. Helmets and body armor; other items contribute 0. */
export function itemArmorValue(item: ItemCard): number {
  const modifier = item.modifier ?? 0;
  if (item.id.startsWith("item.helmet.")) {
    return armorValue(item.level, HELMET_ARMOR_SHARE, modifier);
  }
  if (itemSlotName(item) === "Armor") {
    return armorValue(item.level, BODY_ARMOR_SHARE, modifier);
  }
  return 0;
}

export function ammoPackFitsWeapon(pack: ItemCard, weapon: ItemCard | null): boolean {
  if (!isAmmoItem(pack) || !weapon?.ammoType) return false;
  return pack.name === weapon.ammoType;
}

export function weaponDamage(item: ItemCard): number {
  return damageValue(rawLevelBaseline(item.level, item.modifier ?? 0), item.time ?? 1);
}

export function weaponLoaded(item: ItemCard): number | null {
  if (item.capacity == null) return null;
  return item.loaded ?? 0;
}

export function formatWeaponSeconds(value: number): string {
  return `${value.toFixed(2)}s`;
}

export function weaponCaption(item: ItemCard): string {
  if (isRangedWeapon(item)) {
    const reach = item.reach == null ? "" : ` · Reach ${item.reach}`;
    return `${item.ammoType ?? ""}${reach}`;
  }
  return item.slotLabel.split("·")[0]?.trim() || item.slotLabel;
}

export function weaponFaceStats(item: ItemCard): WeaponFaceStat[] {
  const damage = weaponDamage(item);
  const time = item.time ?? 1;
  const stats: WeaponFaceStat[] = [
    {
      key: "damage",
      label: "Damage",
      value: formatCombatNumber(damage),
      score: damage,
      iconSrc: isRangedWeapon(item)
        ? WEAPON_RANGED_DAMAGE_ICON_SRC
        : WEAPON_STAT_ICON_SRC.damage,
    },
    {
      key: "time",
      label: "Time",
      value: formatWeaponSeconds(time),
      score: -time,
      iconSrc: WEAPON_STAT_ICON_SRC.time,
    },
  ];
  if (!isRangedWeapon(item)) return stats;

  const loaded = weaponLoaded(item);
  stats.push({
    key: "ammo",
    label: "Ammo",
    value: item.capacity == null || loaded == null ? "TBD" : `${loaded}/${item.capacity}`,
    score: loaded,
    iconSrc: WEAPON_STAT_ICON_SRC.ammo,
    empty: loaded === 0,
  });
  stats.push({
    key: "reload",
    label: "Reload",
    value: item.reload == null ? "TBD" : `${item.reload}s`,
    score: item.reload == null ? null : -item.reload,
    iconSrc: WEAPON_STAT_ICON_SRC.reload,
  });
  return stats;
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

export function edibleRulesLines(item: ItemCard): string[] {
  if (!isEdibleItem(item)) return [item.slotLabel];
  return [
    "Edible",
    `Food ${item.foodValue ?? 0} · ${formatDegradeLabel(foodDegradeMs(item))}`,
  ];
}

/** Rules-band lines for an Item face. Ammo shows the live pack count. */
export function itemRulesLines(item: ItemCard): string[] {
  if (isAmmoItem(item)) return [ammoRemainingLabel(item)];
  if (isWeaponItem(item)) return [weaponCaption(item)];
  if (isEdibleItem(item)) return edibleRulesLines(item);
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

export const IRON_ORE_PLATE = "/art/plates/plate-iron-ore-v1.webp";
export const IRON_BAR_PLATE = "/art/plates/plate-iron-bar-v1.webp";
export const WOOD_PLATE = "/art/plates/plate-wood-v1.webp";
export const PLANK_PLATE = "/art/plates/plate-plank-v1.webp";
export const TACTICAL_HELMET_PLATE = "/art/plates/plate-tactical-helmet-v1.webp";
export const FIELD_HELMET_PLATE = "/art/plates/plate-field-helmet-v1.webp";
export const TRAVELING_BACKPACK_PLATE = "/art/plates/plate-traveling-backpack-v1.webp";
export const WORK_PACK_PLATE = "/art/plates/plate-work-pack-v1.webp";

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
  stats: {
    time: number;
    reach?: number;
    ammoType?: string;
    capacity?: number | null;
    reload?: number | null;
  } = { time: 1 },
): ItemCard {
  return {
    id: `item.weapon.${slug}`,
    name,
    cardLabel,
    ...itemFrameFields(level),
    slotLabel,
    level,
    modifier: 0,
    time: stats.time,
    reach: stats.reach,
    ammoType: stats.ammoType,
    capacity: stats.capacity,
    reload: stats.reload,
    loaded: stats.capacity == null ? undefined : 0,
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
  time: number;
  range: ItemLevelRange;
}[] = [
  {
    slug: "broadsword",
    name: "Broadsword",
    cardLabel: "BROADSWORD",
    level: 1,
    time: 2,
    range: { min: 1, max: 20 },
  },
  {
    slug: "hand-axe",
    name: "Hand Axe",
    cardLabel: "HAND AXE",
    level: 1,
    time: 4,
    range: { min: 1, max: 20 },
  },
  {
    slug: "cudgel",
    name: "Cudgel",
    cardLabel: "CUDGEL",
    level: 1,
    time: 8,
    range: { min: 1, max: 20 },
  },
  {
    slug: "ragnarok-warblade",
    name: "Ragnarok Warblade",
    cardLabel: "RAGNAROK WARBLADE",
    level: 20,
    time: 2,
    range: { min: 20, max: 60 },
  },
  {
    slug: "juggernaut-gauntlet",
    name: "Juggernaut Gauntlet",
    cardLabel: "JUGGERNAUT GAUNTLET",
    level: 20,
    time: 3,
    range: { min: 20, max: 60 },
  },
  {
    slug: "daggerfang-knife",
    name: "Daggerfang Knife",
    cardLabel: "DAGGERFANG KNIFE",
    level: 10,
    time: 1,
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
    `/art/plates/plate-${weapon.slug}-v1.webp`,
    weapon.level,
    { time: weapon.time },
  ),
);

const RANGED_WEAPON_DEFS: {
  slug: string;
  name: string;
  cardLabel: string;
  /** Seconds between shots. */
  time: number;
  /** Radius of the circle a shot can reach, in fields. */
  reach: number;
  ammoType: string;
  capacity: number | null;
  reload: number | null;
}[] = [
  {
    slug: "rusty-spinner",
    name: "Rusty Spinner",
    cardLabel: "RUSTY SPINNER",
    time: 4,
    reach: 5,
    ammoType: ".44 Magnum",
    capacity: 6,
    reload: 10,
  },
  {
    slug: "six-bang-special",
    name: "Six-Bang Special",
    cardLabel: "SIX-BANG SPECIAL",
    time: 4,
    reach: 5,
    ammoType: ".44 Magnum",
    capacity: 6,
    reload: 5,
  },
  {
    slug: "viper-mk-7",
    name: "Viper Mk-7",
    cardLabel: "VIPER MK-7",
    time: 3,
    reach: 5,
    ammoType: "9mm",
    capacity: 13,
    reload: 3,
  },
  {
    slug: "cyclone-smg",
    name: "Cyclone SMG",
    cardLabel: "CYCLONE SMG",
    time: 2,
    reach: 6,
    ammoType: "9mm",
    capacity: 30,
    reload: 3,
  },
  {
    slug: "havoc-12",
    name: "Havoc-12",
    cardLabel: "HAVOC-12",
    time: 5,
    reach: 4,
    ammoType: "Shotgun shells",
    capacity: 8,
    reload: 15,
  },
  {
    slug: "thunderstrike-50",
    name: "Thunderstrike .50",
    cardLabel: "THUNDERSTRIKE .50",
    time: 8,
    reach: 10,
    ammoType: ".50 BMG",
    capacity: 1,
    reload: 5,
  },
  {
    slug: "reaper-x9",
    name: "Reaper X9",
    cardLabel: "REAPER X9",
    time: 4,
    reach: 8,
    ammoType: "5.56",
    capacity: 20,
    reload: 3,
  },
  {
    slug: "stormbreaker-lmg",
    name: "Stormbreaker LMG",
    cardLabel: "STORMBREAKER LMG",
    time: 2,
    reach: 7,
    ammoType: "7.62",
    capacity: 100,
    reload: 30,
  },
  {
    slug: "titan-railgun",
    name: "Titan Railgun",
    cardLabel: "TITAN RAILGUN",
    time: 8,
    reach: 10,
    ammoType: "Energy cartridges",
    capacity: 10,
    reload: 6,
  },
  {
    slug: "specter-gauss-rifle",
    name: "Specter Gauss Rifle",
    cardLabel: "SPECTER GAUSS RIFLE",
    time: 4,
    reach: 8,
    ammoType: "Energy cartridges",
    capacity: 10,
    reload: 6,
  },
  {
    slug: "nova-plasma-rifle",
    name: "Nova Plasma Rifle",
    cardLabel: "NOVA PLASMA RIFLE",
    time: 4,
    reach: 8,
    ammoType: "Energy cartridges",
    capacity: 10,
    reload: 6,
  },
  {
    slug: "ion-fang-pistol",
    name: "Ion Fang Pistol",
    cardLabel: "ION FANG PISTOL",
    time: 3,
    reach: 5,
    ammoType: "Energy cartridges",
    capacity: 10,
    reload: 6,
  },
  {
    slug: "helix-beam-carbine",
    name: "Helix Beam Carbine",
    cardLabel: "HELIX BEAM CARBINE",
    time: 2,
    reach: 7,
    ammoType: "Energy cartridges",
    capacity: 10,
    reload: 6,
  },
  {
    slug: "onyx-emp-launcher",
    name: "Onyx EMP Launcher",
    cardLabel: "ONYX EMP LAUNCHER",
    time: 6,
    reach: 5,
    ammoType: "Energy cartridges",
    capacity: 10,
    reload: 6,
  },
  {
    slug: "eclipse-tactical-crossbow",
    name: "Eclipse Tactical Crossbow",
    cardLabel: "ECLIPSE TACTICAL CROSSBOW",
    time: 8,
    reach: 7,
    ammoType: "Bolts",
    capacity: 1,
    reload: 8,
  },
  {
    slug: "makeshift-bow",
    name: "Makeshift Bow",
    cardLabel: "MAKESHIFT BOW",
    time: 5,
    reach: 6,
    ammoType: "Arrows",
    capacity: 1,
    reload: 5,
  },
  {
    slug: "nyx-compound-bow",
    name: "Nyx Compound Bow",
    cardLabel: "NYX COMPOUND BOW",
    time: 5,
    reach: 8,
    ammoType: "Arrows",
    capacity: 1,
    reload: 5,
  },
];

export const RANGED_WEAPON_CARDS: ItemCard[] = RANGED_WEAPON_DEFS.map((weapon) =>
  weaponCard(
    weapon.slug,
    weapon.name,
    weapon.cardLabel,
    "Ranged",
    `/art/plates/plate-${weapon.slug}-v1.webp`,
    1,
    {
      time: weapon.time,
      reach: weapon.reach,
      ammoType: weapon.ammoType,
      capacity: weapon.capacity,
      reload: weapon.reload,
    },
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

export const FOOD_CARD: ItemCard = {
  ...bulkItem("item.bulk.food", "Food", "FOOD", "Food", "/art/plates/plate-food-v1.webp"),
  edible: true,
  foodValue: FOOD_VALUE,
  usage: FOOD_USAGE,
  degradeMs: FOOD_DEGRADE_MS,
  degradeMaxMs: FOOD_DEGRADE_MS,
};

export const FABRIC_CARD = bulkItem(
  "item.bulk.fabric",
  "Fabric",
  "FABRIC",
  "Cloth",
  "/art/plates/plate-fabric-v1.webp",
);

export const MEAT_CARD = bulkItem(
  "item.bulk.meat",
  "Meat",
  "MEAT",
  "Food",
  "/art/plates/plate-meat-v1.webp",
);

export const POWER_CELL_CARD = bulkItem(
  "item.bulk.cells",
  "Power Cell",
  "POWER CELL",
  "Power",
  "/art/plates/plate-power-cell-v1.webp",
);

export const BULK_ITEM_CARDS: ItemCard[] = [
  WOOD_CARD,
  PLANK_CARD,
  IRON_ORE_CARD,
  IRON_BAR_CARD,
  FOOD_CARD,
  FABRIC_CARD,
  MEAT_CARD,
  POWER_CELL_CARD,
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
    plateSrc: `/art/plates/plate-${slug}-v1.webp`,
  };
}

export const AMMO_CARDS: ItemCard[] = AMMO_DEFS.map((ammo) =>
  ammoCard(ammo.slug, ammo.name, ammo.cardLabel, ammo.count),
);

/** The one thing a built character carried from before. Basic gear with a small bonus. */
export const HIKING_PACK_ID = "item.backpack.hiking-pack";
export const HIKING_PACK_RATIONS = 1;

export const KEEPSAKE_CARDS: ItemCard[] = [
  {
    id: "item.keepsake.fathers-wrench",
    name: "Father's Wrench",
    cardLabel: "FATHER'S WRENCH",
    ...itemFrameFields(1),
    slotLabel: "Tool",
    level: 1,
    plateSrc: "/art/plates/plate-fathers-wrench-v1.webp",
  },
  {
    ...weaponCard(
      "brothers-club",
      "Brother's Club",
      "BROTHER'S CLUB",
      "Melee",
      "/art/plates/plate-brothers-club-v1.webp",
      1,
      { time: 8 },
    ),
    modifier: 3,
  },
  {
    id: HIKING_PACK_ID,
    name: "Hiking Pack",
    cardLabel: "HIKING PACK",
    ...itemFrameFields(1),
    slotLabel: `Backpack · +${HIKING_PACK_RATIONS} Ration`,
    level: 1,
    plateSrc: "/art/plates/plate-hiking-pack-v1.webp",
  },
  {
    id: "item.keepsake.first-aid-tin",
    name: "Mother's First Aid Tin",
    cardLabel: "FIRST AID TIN",
    ...itemFrameFields(1),
    slotLabel: "Medkit",
    level: 1,
    plateSrc: "/art/plates/plate-first-aid-tin-v1.webp",
  },
];

export const ALL_ITEM_CARDS: ItemCard[] = [
  ...KEEPSAKE_CARDS,
  ...MELEE_WEAPON_CARDS,
  ...RANGED_WEAPON_CARDS,
  ...BULK_ITEM_CARDS,
  ...HELMET_CARDS,
  ...BACKPACK_CARDS,
  ...AMMO_CARDS,
];
