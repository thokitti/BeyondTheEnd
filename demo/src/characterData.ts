/** Demo character cards — review mocks promoted to spawnable faces. */

import type { CharacterSide } from "./armorFrame";
import { QUALITY_STEPS, qualityForLevel, type CardQuality } from "./cardFrame";

/** Working: character frame quality follows level in 12-step bands on 1–60. */
export function characterQualityForLevel(level: number): CardQuality {
  return qualityForLevel(level);
}

/** Back-of-card buckets. Left column then right; three groups each. */
export const CHARACTER_SKILL_GROUPS = [
  {
    id: "brawns",
    label: "Brawns",
    column: 0,
    skills: [
      { id: "labor", label: "Labor" },
      { id: "melee", label: "Melee" },
      { id: "health", label: "Health" },
    ],
  },
  {
    id: "reflexes",
    label: "Reflexes",
    column: 0,
    skills: [
      { id: "movement", label: "Movement" },
      { id: "driving", label: "Driving" },
      { id: "shooting", label: "Shooting" },
    ],
  },
  {
    id: "survival",
    label: "Survival",
    column: 0,
    skills: [
      { id: "farming", label: "Farming" },
      { id: "animals", label: "Animals" },
      { id: "scavenging", label: "Scavenging" },
    ],
  },
  {
    id: "handicraft",
    label: "Crafting",
    column: 1,
    skills: [
      { id: "smithing", label: "Smithing" },
      { id: "repair", label: "Repair" },
      { id: "tailoring", label: "Tailoring" },
    ],
  },
  {
    id: "brains",
    label: "Brains",
    column: 1,
    skills: [
      { id: "engineering", label: "Engineering" },
      { id: "medicine", label: "Medicine" },
      { id: "electronics", label: "Electronics" },
    ],
  },
  {
    id: "social",
    label: "Social",
    column: 1,
    skills: [
      { id: "leadership", label: "Leadership" },
      { id: "diplomacy", label: "Diplomacy" },
      { id: "trading", label: "Trading" },
    ],
  },
] as const;

export const CHARACTER_SKILLS = [
  ...CHARACTER_SKILL_GROUPS[0].skills,
  ...CHARACTER_SKILL_GROUPS[1].skills,
  ...CHARACTER_SKILL_GROUPS[2].skills,
  ...CHARACTER_SKILL_GROUPS[3].skills,
  ...CHARACTER_SKILL_GROUPS[4].skills,
  ...CHARACTER_SKILL_GROUPS[5].skills,
] as const;

export type CharacterSkillId = (typeof CHARACTER_SKILLS)[number]["id"];
export type CharacterGroupId = (typeof CHARACTER_SKILL_GROUPS)[number]["id"];

export const FRONT_SKILLS = [
  { id: "melee", label: "Melee" },
  { id: "ranged", label: "Ranged" },
  { id: "defence", label: "Defence" },
  { id: "nature", label: "Nature" },
  { id: "industry", label: "Industry" },
  { id: "engineering", label: "Engineering" },
] as const;

export type FrontSkillId = (typeof FRONT_SKILLS)[number]["id"];

export type CharacterCard = {
  id: string;
  name: string;
  cardLabel: string;
  quality: CardQuality;
  /** Frame series. Live characters use the Iron Man quality ladder. */
  frameSeries?: "character.armor";
  /** XP housing is the default armor hardware. Static uses the plaque. */
  armorHardware?: "xp" | "static";
  /** Enemy, friend, or neutral frame. Own people are friends. Without it the card keeps Iron Man green. */
  side?: CharacterSide;
  portraitSrc: string;
  /** Health multiplier for enemy ranks. Own people leave it out. */
  toughness?: number;
  /** Character level. Live faces pick frame quality from this level. */
  level: number;
  /** Fill of the XP ring toward the next level, 0–1. Curve: growth.ts. */
  xpProgress: number;
  health: number;
  ammo: number;
  rations: number;
  frontSkills: Record<FrontSkillId, number>;
  groups: Record<CharacterGroupId, number>;
  skills: Record<CharacterSkillId, number>;
  /** Fill toward the next group / skill level, 0–1. Missing = 0. */
  groupProgress?: Partial<Record<CharacterGroupId, number>>;
  skillProgress?: Partial<Record<CharacterSkillId, number>>;
};

const GLYPH_ROOT = "/art/characters/glyphs";

export const CHARACTER_GLYPHS = {
  character: `${GLYPH_ROOT}/character.webp`,
  health: `${GLYPH_ROOT}/health.webp`,
  ammo: `${GLYPH_ROOT}/ammo.webp`,
  rations: `${GLYPH_ROOT}/rations.webp`,
  melee: `${GLYPH_ROOT}/melee.webp`,
  ranged: `${GLYPH_ROOT}/ranged.webp`,
  defence: `${GLYPH_ROOT}/defence.webp`,
  nature: `${GLYPH_ROOT}/nature.webp`,
  industry: `${GLYPH_ROOT}/industry.webp`,
  engineering: `${GLYPH_ROOT}/engineering.webp`,
} as const;

/**
 * Level 1 is the same for everyone: 1 in every group and skill, plus
 * 10 skill points placed on top — design/character_builder.md.
 */
export function startingGrowth(
  points: Partial<Record<CharacterSkillId, number>>,
) {
  return {
    level: 1,
    quality: characterQualityForLevel(1),
    xpProgress: 0,
    frontSkills: {
      melee: 1,
      ranged: 1,
      defence: 1,
      nature: 1,
      industry: 1,
      engineering: 1,
    },
    groups: {
      brawns: 1,
      reflexes: 1,
      survival: 1,
      handicraft: 1,
      brains: 1,
      social: 1,
    },
    skills: Object.fromEntries(
      CHARACTER_SKILLS.map((skill) => [skill.id, 1 + (points[skill.id] ?? 0)]),
    ) as Record<CharacterSkillId, number>,
  };
}

export const CHARACTER_CARDS: CharacterCard[] = [
  {
    id: "character.maya",
    name: "Maya",
    cardLabel: "MAYA",
    frameSeries: "character.armor",
    armorHardware: "xp",
    side: "friend",
    portraitSrc: "/art/characters/portraits/maya-wide.webp",
    ...startingGrowth({
      leadership: 3,
      diplomacy: 1,
      medicine: 2,
      scavenging: 2,
      melee: 2,
    }),
    health: 8,
    ammo: 4,
    rations: 3,
  },
  {
    id: "character.jonah",
    name: "Jonah",
    cardLabel: "JONAH",
    frameSeries: "character.armor",
    armorHardware: "xp",
    side: "friend",
    portraitSrc: "/art/characters/portraits/jonah-wide.webp",
    ...startingGrowth({
      shooting: 2,
      animals: 2,
      movement: 2,
      driving: 2,
      medicine: 1,
      health: 1,
    }),
    health: 7,
    ammo: 6,
    rations: 4,
  },
  {
    id: "character.rhee",
    name: "Rhee",
    cardLabel: "RHEE",
    frameSeries: "character.armor",
    armorHardware: "xp",
    side: "friend",
    portraitSrc: "/art/characters/portraits/rhee-wide.webp",
    ...startingGrowth({
      labor: 2,
      smithing: 2,
      repair: 2,
      health: 1,
      farming: 2,
      electronics: 1,
    }),
    health: 6,
    ammo: 2,
    rations: 2,
  },
  {
    id: "character.calder",
    name: "Calder",
    cardLabel: "CALDER",
    frameSeries: "character.armor",
    armorHardware: "xp",
    side: "friend",
    portraitSrc: "/art/characters/portraits/calder-wide.webp",
    ...startingGrowth({
      electronics: 2,
      engineering: 3,
      repair: 2,
      smithing: 1,
      scavenging: 2,
    }),
    health: 8,
    ammo: 1,
    rations: 5,
  },
];

/** Apply a level and the matching live character frame quality. */
export function withCharacterLevel(
  card: CharacterCard,
  level: number,
): CharacterCard {
  return {
    ...card,
    level,
    quality: characterQualityForLevel(level),
  };
}

/** Complete Iron Man XP test faces for every quality. */
export const ARMOR_CHARACTER_CARDS: CharacterCard[] = [
  {
    ...CHARACTER_CARDS[0],
    side: undefined,
    id: "character.maya.armor.crude",
    name: "Maya — Iron Man Crude",
    quality: "crude",
    frameSeries: "character.armor",
    armorHardware: "xp",
    level: 48,
    xpProgress: 0.62,
  },
  {
    ...CHARACTER_CARDS[0],
    side: undefined,
    id: "character.maya.armor.plain",
    name: "Maya — Iron Man Plain",
    quality: "plain",
    frameSeries: "character.armor",
    armorHardware: "xp",
    level: 48,
    xpProgress: 0.62,
  },
  {
    ...CHARACTER_CARDS[0],
    side: undefined,
    id: "character.maya.armor.good",
    name: "Maya — Iron Man Good",
    quality: "good",
    frameSeries: "character.armor",
    armorHardware: "xp",
    level: 48,
    xpProgress: 0.62,
  },
  {
    ...CHARACTER_CARDS[0],
    side: undefined,
    id: "character.maya.armor.superior",
    name: "Maya — Iron Man Superior",
    quality: "superior",
    frameSeries: "character.armor",
    armorHardware: "xp",
    level: 48,
    xpProgress: 0.62,
  },
  {
    ...CHARACTER_CARDS[0],
    side: undefined,
    id: "character.maya.armor",
    name: "Maya — Iron Man Pristine",
    quality: "pristine",
    frameSeries: "character.armor",
    armorHardware: "xp",
    level: 48,
    xpProgress: 0.62,
  },
];

/** One face per tier for each side frame. Levels sit in the middle of the tier's band. */
export const SIDE_CHARACTER_CARDS: CharacterCard[] = (
  [
    ["enemy", ["raiders-sack", "raiders-goggles", "raiders-gasmask", "tech-visor", "raiders-boss"]],
    ["friend", ["wren", "kofi", "tuva", "amara", "ingrid"]],
    ["neutral", ["moss", "suri", "yusuf", "josephine", "safiya"]],
  ] as const
).flatMap(([side, faces]) =>
  QUALITY_STEPS.map((step, i) => {
    const face = faces[i]!;
    const name = side === "enemy" ? face.split("-")[1]! : face;
    return {
      ...CHARACTER_CARDS[0]!,
      id: `character.side.${side}.${step.id}`,
      name,
      cardLabel: name.toUpperCase(),
      portraitSrc:
        side === "enemy"
          ? `/art/characters/enemies/${face}.webp`
          : `/art/characters/portraits/${face}-wide.webp`,
      side,
      quality: step.id,
      level: 6 + i * 12,
      xpProgress: 0.62,
    };
  }),
);

/** Complete Iron Man static-plaque faces for every quality. */
export const ARMOR_STATIC_CARDS: CharacterCard[] = [
  {
    ...CHARACTER_CARDS[0],
    side: undefined,
    id: "character.maya.armor.static.crude",
    name: "Maya — Iron Man Crude static",
    quality: "crude",
    frameSeries: "character.armor",
    armorHardware: "static",
    level: 48,
    xpProgress: 0.62,
  },
  {
    ...CHARACTER_CARDS[0],
    side: undefined,
    id: "character.maya.armor.static.plain",
    name: "Maya — Iron Man Plain static",
    quality: "plain",
    frameSeries: "character.armor",
    armorHardware: "static",
    level: 48,
    xpProgress: 0.62,
  },
  {
    ...CHARACTER_CARDS[0],
    side: undefined,
    id: "character.maya.armor.static.good",
    name: "Maya — Iron Man Good static",
    quality: "good",
    frameSeries: "character.armor",
    armorHardware: "static",
    level: 48,
    xpProgress: 0.62,
  },
  {
    ...CHARACTER_CARDS[0],
    side: undefined,
    id: "character.maya.armor.static.superior",
    name: "Maya — Iron Man Superior static",
    quality: "superior",
    frameSeries: "character.armor",
    armorHardware: "static",
    level: 48,
    xpProgress: 0.62,
  },
  {
    ...CHARACTER_CARDS[0],
    side: undefined,
    id: "character.maya.armor.static",
    name: "Maya — Iron Man Pristine static",
    quality: "pristine",
    frameSeries: "character.armor",
    armorHardware: "static",
    level: 48,
    xpProgress: 0.62,
  },
];
