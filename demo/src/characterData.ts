/** Demo character cards — review mocks promoted to spawnable faces. */

import { qualityForLevel, type CardQuality } from "./cardFrame";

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
      { id: "mining", label: "Mining" },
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
      { id: "foraging", label: "Foraging" },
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
      { id: "research", label: "Research" },
      { id: "science", label: "Science" },
    ],
  },
  {
    id: "social",
    label: "Social",
    column: 1,
    skills: [
      { id: "charisma", label: "Charisma" },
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
  portraitSrc: string;
  /** Character level. Live faces pick frame quality from this level. */
  level: number;
  /** Fill of the XP ring toward the next level, 0–1. Curve TBD. */
  xpProgress: number;
  health: number;
  ammo: number;
  rations: number;
  frontSkills: Record<FrontSkillId, number>;
  groups: Record<CharacterGroupId, number>;
  skills: Record<CharacterSkillId, number>;
};

/** Group score plus the skill score, e.g. Survival 2 + Animals 2. */
export function characterSkillBreakdown(
  card: CharacterCard,
  skillId: CharacterSkillId,
): { title: string; detail: string } | null {
  for (const group of CHARACTER_SKILL_GROUPS) {
    const skill = group.skills.find((entry) => entry.id === skillId);
    if (!skill) continue;
    return {
      title: skill.label,
      detail: `${group.label} ${card.groups[group.id]} + ${skill.label} ${card.skills[skill.id]}`,
    };
  }
  return null;
}

const GLYPH_ROOT = "/art/characters/glyphs";

export const CHARACTER_GLYPHS = {
  character: `${GLYPH_ROOT}/character.png`,
  health: `${GLYPH_ROOT}/health.png`,
  ammo: `${GLYPH_ROOT}/ammo.png`,
  rations: `${GLYPH_ROOT}/rations.png`,
  melee: `${GLYPH_ROOT}/melee.png`,
  ranged: `${GLYPH_ROOT}/ranged.png`,
  defence: `${GLYPH_ROOT}/defence.png`,
  nature: `${GLYPH_ROOT}/nature.png`,
  industry: `${GLYPH_ROOT}/industry.png`,
  engineering: `${GLYPH_ROOT}/engineering.png`,
} as const;

export const CHARACTER_CARDS: CharacterCard[] = [
  {
    id: "character.maya",
    name: "Maya",
    cardLabel: "MAYA",
    quality: characterQualityForLevel(48),
    frameSeries: "character.armor",
    armorHardware: "xp",
    portraitSrc: "/art/characters/portraits/maya.png",
    level: 48,
    xpProgress: 0.62,
    health: 8,
    ammo: 4,
    rations: 3,
    frontSkills: {
      melee: 3,
      ranged: 2,
      defence: 3,
      nature: 2,
      industry: 2,
      engineering: 3,
    },
    groups: {
      brawns: 3,
      reflexes: 3,
      survival: 2,
      handicraft: 2,
      brains: 3,
      social: 3,
    },
    skills: {
      mining: 2,
      melee: 3,
      health: 3,
      movement: 3,
      driving: 2,
      shooting: 2,
      farming: 2,
      animals: 2,
      foraging: 2,
      smithing: 2,
      repair: 3,
      tailoring: 2,
      engineering: 3,
      research: 2,
      science: 2,
      charisma: 3,
      diplomacy: 2,
      trading: 2,
    },
  },
  {
    id: "character.jonah",
    name: "Jonah",
    cardLabel: "JONAH",
    quality: characterQualityForLevel(1),
    frameSeries: "character.armor",
    armorHardware: "xp",
    portraitSrc: "/art/characters/portraits/jonah.png",
    level: 1,
    xpProgress: 0.28,
    health: 7,
    ammo: 6,
    rations: 4,
    frontSkills: {
      melee: 2,
      ranged: 4,
      defence: 2,
      nature: 5,
      industry: 1,
      engineering: 1,
    },
    groups: {
      brawns: 2,
      reflexes: 4,
      survival: 5,
      handicraft: 1,
      brains: 1,
      social: 2,
    },
    skills: {
      mining: 1,
      melee: 2,
      health: 3,
      movement: 4,
      driving: 2,
      shooting: 4,
      farming: 4,
      animals: 5,
      foraging: 5,
      smithing: 1,
      repair: 2,
      tailoring: 1,
      engineering: 1,
      research: 1,
      science: 1,
      charisma: 2,
      diplomacy: 1,
      trading: 2,
    },
  },
  {
    id: "character.rhee",
    name: "Rhee",
    cardLabel: "RHEE",
    quality: characterQualityForLevel(1),
    frameSeries: "character.armor",
    armorHardware: "xp",
    portraitSrc: "/art/characters/portraits/rhee.png",
    level: 1,
    xpProgress: 0.81,
    health: 6,
    ammo: 2,
    rations: 2,
    frontSkills: {
      melee: 2,
      ranged: 1,
      defence: 3,
      nature: 1,
      industry: 5,
      engineering: 2,
    },
    groups: {
      brawns: 4,
      reflexes: 2,
      survival: 1,
      handicraft: 5,
      brains: 1,
      social: 2,
    },
    skills: {
      mining: 5,
      melee: 2,
      health: 2,
      movement: 2,
      driving: 3,
      shooting: 1,
      farming: 1,
      animals: 1,
      foraging: 1,
      smithing: 5,
      repair: 4,
      tailoring: 3,
      engineering: 2,
      research: 1,
      science: 1,
      charisma: 2,
      diplomacy: 2,
      trading: 3,
    },
  },
  {
    id: "character.calder",
    name: "Calder",
    cardLabel: "CALDER",
    quality: characterQualityForLevel(1),
    frameSeries: "character.armor",
    armorHardware: "xp",
    portraitSrc: "/art/characters/portraits/calder.png",
    level: 1,
    xpProgress: 0.14,
    health: 8,
    ammo: 1,
    rations: 5,
    frontSkills: {
      melee: 1,
      ranged: 2,
      defence: 2,
      nature: 1,
      industry: 3,
      engineering: 5,
    },
    groups: {
      brawns: 2,
      reflexes: 2,
      survival: 1,
      handicraft: 3,
      brains: 5,
      social: 3,
    },
    skills: {
      mining: 2,
      melee: 1,
      health: 3,
      movement: 2,
      driving: 3,
      shooting: 2,
      farming: 1,
      animals: 1,
      foraging: 2,
      smithing: 3,
      repair: 4,
      tailoring: 2,
      engineering: 5,
      research: 4,
      science: 5,
      charisma: 3,
      diplomacy: 3,
      trading: 2,
    },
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
    id: "character.maya.armor",
    name: "Maya — Iron Man Pristine",
    quality: "pristine",
    frameSeries: "character.armor",
    armorHardware: "xp",
    level: 48,
    xpProgress: 0.62,
  },
];

/** Complete Iron Man static-plaque faces for every quality. */
export const ARMOR_STATIC_CARDS: CharacterCard[] = [
  {
    ...CHARACTER_CARDS[0],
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
    id: "character.maya.armor.static",
    name: "Maya — Iron Man Pristine static",
    quality: "pristine",
    frameSeries: "character.armor",
    armorHardware: "static",
    level: 48,
    xpProgress: 0.62,
  },
];
