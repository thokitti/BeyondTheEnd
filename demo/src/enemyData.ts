/** Enemy cards: the masked faces with a level, skills, and gear — design/combat.md. */

import {
  CHARACTER_SKILLS,
  characterQualityForLevel,
  type CharacterCard,
  type CharacterGroupId,
  type CharacterSkillId,
} from "./characterData";
import { ENEMY_FACES, faceSrc, type EnemyFace, type EnemyRank } from "./faceData";
import { MELEE_WEAPON_LEVEL_RANGES } from "./itemData";
import type { EnemyRole } from "./combat";

/** Health compared with a plain person of the same level. */
const RANK_TOUGHNESS: Record<EnemyRank, number> = {
  scout: 0.7,
  fighter: 0.85,
  heavy: 1.4,
  leader: 1.6,
};

const ENEMY_ID_PREFIX = "character.enemy.";

const GROUP_IDS: CharacterGroupId[] = [
  "brawns",
  "reflexes",
  "survival",
  "handicraft",
  "brains",
  "social",
];

export function enemyFaceOf(card: CharacterCard): EnemyFace | null {
  return ENEMY_FACES.find((face) => `${ENEMY_ID_PREFIX}${face.id}` === card.id) ?? null;
}

/** Fighting skills follow the enemy's level, so they keep pace with the camp. */
export function withEnemyLevel(card: CharacterCard, level: number): CharacterCard {
  const fighting = 2 + Math.floor(level / 3);
  return {
    ...card,
    level,
    quality: characterQualityForLevel(level),
    groups: Object.fromEntries(
      GROUP_IDS.map((id) => [id, 1 + Math.floor(level / 4)]),
    ) as Record<CharacterGroupId, number>,
    skills: Object.fromEntries(
      CHARACTER_SKILLS.map((skill) => [
        skill.id,
        ["melee", "shooting", "movement", "health"].includes(skill.id) ? fighting : 1,
      ]),
    ) as Record<CharacterSkillId, number>,
  };
}

function enemyCard(face: EnemyFace): CharacterCard {
  const name = face.id.split("-")[1]!;
  return withEnemyLevel(
    {
      id: `${ENEMY_ID_PREFIX}${face.id}`,
      name: `${name[0]!.toUpperCase()}${name.slice(1)}`,
      cardLabel: name.toUpperCase(),
      quality: "crude",
      frameSeries: "character.armor",
      armorHardware: "xp",
      side: "enemy",
      portraitSrc: faceSrc(face),
      toughness: RANK_TOUGHNESS[face.rank],
      level: 1,
      xpProgress: 0,
      health: 0,
      ammo: 0,
      rations: 0,
      frontSkills: { melee: 1, ranged: 1, defence: 1, nature: 1, industry: 1, engineering: 1 },
      groups: {} as Record<CharacterGroupId, number>,
      skills: {} as Record<CharacterSkillId, number>,
    },
    1,
  );
}

export const ENEMY_CARDS: CharacterCard[] = ENEMY_FACES.filter(
  (face) => !face.planned,
).map(enemyCard);

const MELEE_BY_RANK: Record<EnemyRank, [low: string, high: string]> = {
  scout: ["item.weapon.broadsword", "item.weapon.daggerfang-knife"],
  fighter: ["item.weapon.hand-axe", "item.weapon.ragnarok-warblade"],
  heavy: ["item.weapon.cudgel", "item.weapon.juggernaut-gauntlet"],
  leader: ["item.weapon.broadsword", "item.weapon.ragnarok-warblade"],
};

const GUN_BY_RANK: Record<EnemyRank, [gun: string, ammo: string]> = {
  scout: ["item.weapon.rusty-spinner", "item.ammo.44-magnum"],
  fighter: ["item.weapon.cyclone-smg", "item.ammo.9mm"],
  heavy: ["item.weapon.havoc-12", "item.ammo.shotgun-shells"],
  leader: ["item.weapon.reaper-x9", "item.ammo.556"],
};
const BOW: [gun: string, ammo: string] = ["item.weapon.makeshift-bow", "item.ammo.arrows"];

/** Gear an enemy brings. Shooters carry no melee weapon, so getting close pays off. */
export function enemyKit(face: EnemyFace, level: number): string[] {
  const kit: string[] = [];
  if (face.attack === "ranged") {
    const wild = face.faction === "nomads" || face.faction === "mystics";
    kit.push(...(wild ? BOW : GUN_BY_RANK[face.rank]));
  } else {
    const [low, high] = MELEE_BY_RANK[face.rank];
    kit.push(level <= (MELEE_WEAPON_LEVEL_RANGES[low]?.max ?? 60) ? low : high);
  }
  if (face.rank !== "scout") kit.push("item.helmet.field-helmet");
  return kit;
}

export type RaidMember = { faceId: string; role: EnemyRole; levelOffset: number };
export type RaidPlan = { id: string; label: string; hint: string; members: RaidMember[] };

const member = (
  faceId: string,
  role: EnemyRole = "hunter",
  levelOffset = 0,
): RaidMember => ({ faceId: `raiders-${faceId}`, role, levelOffset });

/** Test raids. Level is the camp's average plus the offset. */
export const RAID_PLANS: RaidPlan[] = [
  { id: "one", label: "One fighter", hint: "Even fight for one armed person", members: [member("hazard")] },
  { id: "thief", label: "Thief", hint: "Takes goods and runs", members: [member("sack", "thief")] },
  { id: "shooter", label: "Shooter", hint: "Shoots from afar. Your people will not walk to it", members: [member("goggles")] },
  {
    id: "party",
    label: "Raid party",
    hint: "Fighter, shooter, and thief",
    members: [member("hazard"), member("goggles"), member("sack", "thief")],
  },
  { id: "heavy", label: "Heavy", hint: "Three levels above the camp. Gang up on it", members: [member("welder", "hunter", 3)] },
];
