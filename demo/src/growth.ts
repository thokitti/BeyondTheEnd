/**
 * Growth from use — mirrors design/skills.md.
 * One piece of work feeds three independent tracks: the skill, its group, and
 * the character level. Every working number to tune sits in GROWTH.
 */

import {
  CHARACTER_SKILL_GROUPS,
  withCharacterLevel,
  type CharacterCard,
  type CharacterGroupId,
  type CharacterSkillId,
} from "./characterData";
import type { LocationCardId } from "./locationData";

export const GROWTH = {
  /** Going from level L to L + 1 costs this many work minutes × L. */
  minutesPerLevel: 3.4,
  /** A group level costs this many times a skill level. */
  groupCost: 3,
  /** Work speed added per point of score: 0.005 = +0.5%. */
  speedPerPoint: 0.005,
  /** Extra XP a neighbor gets per point of Leadership score: 0.01 = +1%. */
  leadershipXpPerPoint: 0.01,
  /** Share of a neighbor's work that the person leading them earns as Leadership. */
  leadershipXpShare: 0.25,
  /** Character level stops here. Skills and groups have no cap. */
  maxCharacterLevel: 60,
} as const;

export type GrowthUps = {
  level: number | null;
  groups: { label: string; level: number }[];
  skills: { label: string; level: number }[];
};

const LOCATION_WORK_SKILL: Partial<Record<LocationCardId, CharacterSkillId>> = {
  "location.external.rural": "scavenging",
  "location.external.suburbs": "scavenging",
  "location.external.city": "scavenging",
  "location.external.forest": "labor",
  "location.external.mine": "labor",
  "location.building.sawmill": "labor",
  "location.building.smelter": "smithing",
};

/** Skills that speed up a job today. Their tips show the bonus. */
const WORK_SKILLS = new Set<CharacterSkillId>([
  ...Object.values(LOCATION_WORK_SKILL),
  "engineering",
]);

export function locationWorkSkill(
  locationId: LocationCardId,
): CharacterSkillId | null {
  return LOCATION_WORK_SKILL[locationId] ?? null;
}

export function groupOf(skillId: CharacterSkillId) {
  const group = CHARACTER_SKILL_GROUPS.find((entry) =>
    entry.skills.some((skill) => skill.id === skillId),
  );
  if (!group) throw new Error(`No group for skill ${skillId}`);
  return group;
}

function skillLabel(skillId: CharacterSkillId): string {
  return groupOf(skillId).skills.find((skill) => skill.id === skillId)!.label;
}

/** Score = group + skill. Each mechanic uses it with its own plain rule. */
export function skillScore(
  card: CharacterCard,
  skillId: CharacterSkillId,
): number {
  return card.groups[groupOf(skillId).id] + card.skills[skillId];
}

export function skillSpeedFactor(
  card: CharacterCard,
  skillId: CharacterSkillId,
): number {
  return 1 + skillScore(card, skillId) * GROWTH.speedPerPoint;
}

export function leadershipXpFactor(leader: CharacterCard): number {
  return 1 + skillScore(leader, "leadership") * GROWTH.leadershipXpPerPoint;
}

export function levelCostMinutes(level: number): number {
  return GROWTH.minutesPerLevel * Math.max(1, level);
}

export function groupCostMinutes(level: number): number {
  return levelCostMinutes(level) * GROWTH.groupCost;
}

type Track = { level: number; progress: number };

/** Leftover minutes carry into the next level. */
function advance(
  track: Track,
  minutes: number,
  cost: (level: number) => number,
  maxLevel = Infinity,
): Track {
  let { level, progress } = track;
  if (level >= maxLevel) return track;
  let banked = progress * cost(level) + minutes;
  while (level < maxLevel && banked >= cost(level)) {
    banked -= cost(level);
    level += 1;
  }
  progress = level >= maxLevel ? 1 : banked / cost(level);
  return { level, progress };
}

export function skillProgress(
  card: CharacterCard,
  skillId: CharacterSkillId,
): number {
  return card.skillProgress?.[skillId] ?? 0;
}

export function groupProgress(
  card: CharacterCard,
  groupId: CharacterGroupId,
): number {
  return card.groupProgress?.[groupId] ?? 0;
}

/** Feed work minutes into the skill, its group, and the character level. */
export function applyWork(
  card: CharacterCard,
  skillId: CharacterSkillId,
  minutes: number,
): { card: CharacterCard; ups: GrowthUps } {
  const ups: GrowthUps = { level: null, groups: [], skills: [] };
  if (!(minutes > 0)) return { card, ups };
  const group = groupOf(skillId);
  const skill = advance(
    { level: card.skills[skillId], progress: skillProgress(card, skillId) },
    minutes,
    levelCostMinutes,
  );
  const bucket = advance(
    { level: card.groups[group.id], progress: groupProgress(card, group.id) },
    minutes,
    groupCostMinutes,
  );
  const level = advance(
    { level: card.level, progress: card.xpProgress },
    minutes,
    levelCostMinutes,
    GROWTH.maxCharacterLevel,
  );
  if (skill.level > card.skills[skillId]) {
    ups.skills.push({ label: skillLabel(skillId), level: skill.level });
  }
  if (bucket.level > card.groups[group.id]) {
    ups.groups.push({ label: group.label, level: bucket.level });
  }
  if (level.level > card.level) ups.level = level.level;

  const grown: CharacterCard = {
    ...card,
    xpProgress: level.progress,
    skills: { ...card.skills, [skillId]: skill.level },
    groups: { ...card.groups, [group.id]: bucket.level },
    skillProgress: { ...card.skillProgress, [skillId]: skill.progress },
    groupProgress: { ...card.groupProgress, [group.id]: bucket.progress },
  };
  return {
    card:
      level.level === card.level
        ? grown
        : withCharacterLevel(grown, level.level),
    ups,
  };
}

function percent(progress: number): number {
  return Math.floor(Math.max(0, Math.min(1, progress)) * 100);
}

/** Back-of-card tip: the sum, what it does, and how far both tracks are. */
export function characterSkillTip(
  card: CharacterCard,
  skillId: CharacterSkillId,
): { title: string; detail: string } {
  const group = groupOf(skillId);
  const label = skillLabel(skillId);
  const score = skillScore(card, skillId);
  const lines = [
    `${group.label} ${card.groups[group.id]} + ${label} ${card.skills[skillId]}`,
  ];
  if (WORK_SKILLS.has(skillId)) {
    const bonus = score * GROWTH.speedPerPoint * 100;
    lines.push(`Work speed: +${Number(bonus.toFixed(1))}%`);
  }
  if (skillId === "leadership") {
    const bonus = score * GROWTH.leadershipXpPerPoint * 100;
    lines.push(`Neighbors learn ${Number(bonus.toFixed(1))}% faster`);
  }
  lines.push(
    `Next ${label}: ${percent(skillProgress(card, skillId))}%`,
    `Next ${group.label}: ${percent(groupProgress(card, group.id))}%`,
  );
  return { title: `${label} ${score}`, detail: lines.join("\n") };
}
