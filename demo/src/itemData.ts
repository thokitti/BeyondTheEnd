/** Item cards — working demo catalog. Frames inherit from the shared set. */

import {
  QUALITY_STEPS,
  frameSrc,
  levelForQualityBand,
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
  frameSrc: string;
  plateSrc: string;
};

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

function weaponQualityCards(
  slug: string,
  name: string,
  cardLabel: string,
  slotLabel: string,
  plateSrc: string,
): ItemCard[] {
  return QUALITY_STEPS.map((step) => {
    const level = levelForQualityBand(step.id);
    return {
      id: `item.weapon.${slug}.${step.id}`,
      name: `${name} — ${step.label}`,
      cardLabel,
      ...itemFrameFields(level),
      slotLabel,
      level,
      plateSrc,
    };
  });
}

export type WeaponFamily = {
  slug: string;
  label: string;
  cards: ItemCard[];
};

const MELEE_WEAPON_DEFS: {
  slug: string;
  name: string;
  cardLabel: string;
}[] = [
  { slug: "broadsword", name: "Broadsword", cardLabel: "BROADSWORD" },
  { slug: "hand-axe", name: "Hand Axe", cardLabel: "HAND AXE" },
  { slug: "cudgel", name: "Cudgel", cardLabel: "CUDGEL" },
  { slug: "ragnarok-warblade", name: "Ragnarok Warblade", cardLabel: "RAGNAROK WARBLADE" },
  { slug: "juggernaut-gauntlet", name: "Juggernaut Gauntlet", cardLabel: "JUGGERNAUT GAUNTLET" },
  { slug: "daggerfang-knife", name: "Daggerfang Knife", cardLabel: "DAGGERFANG KNIFE" },
];

export const MELEE_WEAPONS: WeaponFamily[] = MELEE_WEAPON_DEFS.map((weapon) => ({
  slug: weapon.slug,
  label: weapon.name,
  cards: weaponQualityCards(
    weapon.slug,
    weapon.name,
    weapon.cardLabel,
    "Melee",
    `/art/plates/plate-${weapon.slug}-v1.png`,
  ),
}));

export const MELEE_WEAPON_CARDS: ItemCard[] = MELEE_WEAPONS.flatMap(
  (weapon) => weapon.cards,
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
];

export const RANGED_WEAPONS: WeaponFamily[] = RANGED_WEAPON_DEFS.map((weapon) => ({
  slug: weapon.slug,
  label: weapon.name,
  cards: weaponQualityCards(
    weapon.slug,
    weapon.name,
    weapon.cardLabel,
    "Ranged",
    `/art/plates/plate-${weapon.slug}-v1.png`,
  ),
}));

export const RANGED_WEAPON_CARDS: ItemCard[] = RANGED_WEAPONS.flatMap(
  (weapon) => weapon.cards,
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

export const ALL_ITEM_CARDS: ItemCard[] = [
  ...MELEE_WEAPON_CARDS,
  ...RANGED_WEAPON_CARDS,
  ...BULK_ITEM_CARDS,
  ...HELMET_CARDS,
  ...BACKPACK_CARDS,
];
