/**
 * The character the player built. It belongs to the run: opening a board sets it.
 * Kept for the tab as well, so a reload keeps them.
 */

import {
  startingGrowth,
  type CharacterCard,
} from "./characterData";
import {
  STORY_ITEMS,
  STORY_QUESTIONS,
  storyPoints,
  type StoryAnswers,
} from "./characterStory";
import { PERSON_FACES, faceSrc } from "./faceData";

export const PLAYER_CHARACTER_ID = "character.player";
const PLAYER_KEY = "bte.player.v1";

export const PLAYER_AGE = { min: 28, max: 50, start: 33 } as const;
export const PLAYER_NAME_MAX = 14;

export type PlayerSex = "woman" | "man";

export type PlayerPortrait = {
  id: string;
  sex: PlayerSex;
  src: string;
  /** Ages the player can pick for this face. */
  age: { min: number; max: number };
};

export const PLAYER_PORTRAITS: PlayerPortrait[] = PERSON_FACES.filter(
  (face) => face.roles.includes("builder") && !face.planned,
).map((face) => ({
  id: face.id,
  sex: face.sex,
  src: faceSrc(face),
  age: {
    min: Math.max(PLAYER_AGE.min, face.age[0]),
    max: Math.min(PLAYER_AGE.max, face.age[1]),
  },
}));

export const PLAYER_NAMES: Record<PlayerSex, string[]> = {
  woman: ["Ada", "Freya", "Iris", "June", "Leila", "Mara", "Nora", "Runa", "Sol", "Tess", "Vera", "Zuri"],
  man: ["Amir", "Bram", "Dov", "Elias", "Finn", "Hugo", "Ivo", "Leo", "Milo", "Omar", "Silas", "Tomas"],
};

export type PlayerChoices = StoryAnswers & {
  name: string;
  sex: PlayerSex;
  age: number;
  portraitId: string;
};

let player: PlayerChoices | null = load();

export function buildPlayerCard(choices: PlayerChoices): CharacterCard {
  const face =
    PLAYER_PORTRAITS.find((entry) => entry.id === choices.portraitId) ??
    PLAYER_PORTRAITS[0]!;
  return {
    id: PLAYER_CHARACTER_ID,
    name: choices.name,
    cardLabel: choices.name.toUpperCase(),
    frameSeries: "character.armor",
    armorHardware: "xp",
    side: "friend",
    portraitSrc: face.src,
    ...startingGrowth(storyPoints(choices.answers)),
    health: 0,
    ammo: 0,
    rations: 0,
  };
}

export function playerCard(): CharacterCard | null {
  return player ? buildPlayerCard(player) : null;
}

export function currentPlayer(): PlayerChoices | null {
  return player;
}

export function setPlayer(choices: PlayerChoices | null): void {
  player = choices;
  try {
    if (choices) sessionStorage.setItem(PLAYER_KEY, JSON.stringify(choices));
    else sessionStorage.removeItem(PLAYER_KEY);
  } catch {
    /* ignore quota / private mode */
  }
}

function load(): PlayerChoices | null {
  try {
    const raw = JSON.parse(sessionStorage.getItem(PLAYER_KEY) ?? "null");
    const valid =
      raw &&
      typeof raw.name === "string" &&
      raw.name.length > 0 &&
      Array.isArray(raw.answers) &&
      STORY_QUESTIONS.every((q, i) => q.answers[raw.answers[i]]) &&
      STORY_ITEMS.some((item) => item.itemId === raw.itemId);
    return valid ? (raw as PlayerChoices) : null;
  } catch {
    return null;
  }
}
