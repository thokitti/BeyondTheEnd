/**
 * The questions that make the player's character — mirrors
 * design/character_builder.md. Every answer places POINTS_PER_ANSWER points.
 * The answers are voices, not only actions: funny, dark, tough, or clever.
 */

import type { CharacterSkillId } from "./characterData";

export const POINTS_PER_ANSWER = 2;

export type SkillPoints = Partial<Record<CharacterSkillId, number>>;

export type StoryAnswer = {
  text: string;
  points: SkillPoints;
  /** How the finished card tells it. */
  past: string;
};

export type StoryQuestion = {
  id: string;
  /** The intro card this question follows. */
  after: string;
  title: string;
  year: string;
  image: string;
  text: string;
  answers: StoryAnswer[];
};

export const STORY_QUESTIONS: StoryQuestion[] = [
  {
    id: "riots",
    after: "story.intro.03-public-awareness",
    title: "The Night of the Riots",
    year: "2042",
    image: "/intro/q1-riots.webp",
    text: "You were young when the riots reached your street. Glass broke downstairs, and a man sat bleeding on the steps. Your parents were shouting over each other.\n\nWhat did you do?",
    answers: [
      {
        text: "Ran a cable from the generator to the whole building. Dad called it illegal. Mom called it light.",
        points: { repair: 1, electronics: 1 },
        past: "When the riots came, you kept the lights on, and nobody asked how.",
      },
      {
        text: "Knocked on every door and said we were having a party. Bring a weapon.",
        points: { leadership: 1, diplomacy: 1 },
        past: "When the riots came, you threw a party and armed the guests.",
      },
      {
        text: "Climbed onto the roof with a bag of bricks. Nobody touched our door.",
        points: { movement: 2 },
        past: "When the riots came, you held the roof with a bag of bricks.",
      },
      {
        text: "Held the man's hand and told him he would be fine. He wasn't.",
        points: { medicine: 2 },
        past: "When the riots came, you held a stranger's hand until it went cold.",
      },
    ],
  },
  {
    id: "shelter",
    after: "story.intro.05-impact",
    title: "The Door Closes",
    year: "2043",
    image: "/intro/q2-shelter.webp",
    text: "The last daylight disappeared as the shelter door closed. There were too many people and too little of everything. Everyone got a job, even the youngest.\n\nWhat was yours?",
    answers: [
      {
        text: "The goat. She hated everyone but me. We had an understanding.",
        points: { animals: 2 },
        past: "In the shelter, your best friend was a goat.",
      },
      {
        text: "Digging. The grown-ups took breaks. I didn't.",
        points: { labor: 1, health: 1 },
        past: "In the shelter, you outdug people twice your size.",
      },
      {
        text: "Sewing. Blankets first. Later, for the ones who didn't wake up.",
        points: { tailoring: 2 },
        past: "In the shelter, you sewed for the living, and then for the dead.",
      },
      {
        text: "The air pumps. The engineer had it all wrong. I let him think it was his idea.",
        points: { engineering: 2 },
        past: "In the shelter, everyone breathed because of you. The engineer took the credit.",
      },
    ],
  },
  {
    id: "hunger",
    after: "story.intro.07-long-winter",
    title: "The Last Shelf",
    year: "2050",
    image: "/intro/q3-hunger.webp",
    text: "Seven years into the winter, the shelves were almost empty. The old leaders were gone. By the stove, an old woman kept drawing the same mountain, over and over, and told nobody why.\n\nWhen you turned around, people were looking at you. How did you get them through?",
    answers: [
      {
        text: "Mushrooms. They grow in the dark, on things nobody wants to talk about.",
        points: { farming: 2 },
        past: "In the long winter, you grew dinner in the dark. Nobody asked in what.",
      },
      {
        text: "Took the rifle and walked into the storm. I came back. The wolf didn't.",
        points: { shooting: 2 },
        past: "In the long winter, you walked into a storm hungry and came back with a wolf.",
      },
      {
        text: "Went through the frozen houses. Some families were still at the table.",
        points: { scavenging: 2 },
        past: "In the long winter, you took food from tables where the families were still sitting.",
      },
      {
        text: "Sold the same truck to three shelters. Then drove home in it.",
        points: { driving: 1, trading: 1 },
        past: "In the long winter, you sold one truck three times and still drove home in it.",
      },
    ],
  },
  {
    id: "gate",
    after: "story.intro.08-rise-of-factions",
    title: "Half of Everything",
    year: "2055",
    image: "/intro/q4-gate.webp",
    text: "They came at sunset with torches and armored trucks. They wanted half of everything you had, every season, from now on. Behind you, nobody said a word.\n\nWhat did you do?",
    answers: [
      {
        text: "Told them to come and take it. One of them tried.",
        points: { melee: 2 },
        past: "When the raiders came, you dared them to try. One did.",
      },
      {
        text: "Said they could have half of our problems too. We settled on a quarter.",
        points: { diplomacy: 1, trading: 1 },
        past: "When the raiders came, you bargained until they felt robbed.",
      },
      {
        text: "Got everyone out the back and drove all night. Not everyone wanted to come.",
        points: { driving: 2 },
        past: "When the raiders came, you drove all night and never looked in the mirror.",
      },
      {
        text: "Fixed their guns for free. They never shot straight again.",
        points: { smithing: 1, repair: 1 },
        past: "When the raiders came, you repaired their guns. None of them ever shot straight again.",
      },
    ],
  },
  {
    id: "bunker",
    after: "story.intro.09-forgotten-past",
    title: "The Old Woman's Map",
    year: "2060",
    image: "/intro/q5-bunker.webp",
    text: "Everyone had a treasure map that year. Most were fakes, sold for a can of beans. Yours was different. It came from the old woman by the stove. She had put it in your hand the night she died.\n\nNine days of walking, and there it was: her mountain, and a steel door in the rock. But your guide was hurt, it was getting dark, and the others had started to argue.\n\nWhat did you do?",
    answers: [
      {
        text: "Talked nicely to the lock. It had been alone for twenty years.",
        points: { electronics: 1, engineering: 1 },
        past: "At the mountain, you charmed a lonely lock into opening.",
      },
      {
        text: "Cut the hinges. It took two days. The door lost.",
        points: { labor: 1, smithing: 1 },
        past: "At the mountain, you fought a steel door for two days and won.",
      },
      {
        text: "Said \"Enough.\" Once.",
        points: { leadership: 2 },
        past: "At the mountain, you said one word, and they have followed you ever since.",
      },
      {
        text: "Sat with the guide, who talked about home all night. By morning it was quiet.",
        points: { medicine: 1, health: 1 },
        past: "At the mountain, you let the door wait and stayed with the guide to the end.",
      },
    ],
  },
];

export type StoryItem = {
  itemId: string;
  name: string;
  image: string;
  line: string;
  /** Item bonus in plain words. */
  bonus: string;
  past: string;
};

export const ITEM_QUESTION = {
  title: "One Thing From Before",
  year: "2063",
  image: "/intro/q6-keepsake.webp",
  text: "Twenty years. You have lost homes, people, and most of what you owned. But one thing has been with you all the way.\n\nWhat is it?",
};

export const STORY_ITEMS: StoryItem[] = [
  {
    itemId: "item.keepsake.fathers-wrench",
    name: "Father's wrench",
    image: "/art/plates/plate-fathers-wrench-v1.webp",
    line: "He fixed everything with this one. Except the marriage.",
    bonus: "Repair work goes faster",
    past: "You still carry your father's wrench.",
  },
  {
    itemId: "item.weapon.brothers-club",
    name: "Brother's club",
    image: "/art/plates/plate-brothers-club-v1.webp",
    line: "He carved it the first winter. He didn't see the second.",
    bonus: "Hits a little harder than a normal club",
    past: "You still carry the club your brother carved.",
  },
  {
    itemId: "item.backpack.hiking-pack",
    name: "Hiking pack",
    image: "/art/plates/plate-hiking-pack-v1.webp",
    line: "We were going to walk the coast. Then the coast moved.",
    bonus: "Room for one extra ration",
    past: "You still carry the pack from a trip that never happened.",
  },
  {
    itemId: "item.keepsake.first-aid-tin",
    name: "Mother's first aid tin",
    image: "/art/plates/plate-first-aid-tin-v1.webp",
    line: "She never left home without it. Neither do I.",
    bonus: "Heals a little more",
    past: "You still carry your mother's first aid tin.",
  },
];

export type StoryAnswers = {
  /** Answer index per question, in STORY_QUESTIONS order. */
  answers: number[];
  itemId: string;
};

const pick = <T>(list: readonly T[]): T =>
  list[Math.floor(Math.random() * list.length)]!;

/** Fills whatever is still open. Given answers stay. */
export function randomStoryAnswers(
  given: readonly (number | null)[] = [],
  itemId: string | null = null,
): StoryAnswers {
  return {
    answers: STORY_QUESTIONS.map(
      (question, i) =>
        given[i] ?? Math.floor(Math.random() * question.answers.length),
    ),
    itemId: itemId ?? pick(STORY_ITEMS).itemId,
  };
}

export function storyPoints(answers: readonly number[]): SkillPoints {
  const total: SkillPoints = {};
  STORY_QUESTIONS.forEach((question, i) => {
    const points = question.answers[answers[i] ?? -1]?.points ?? {};
    for (const [id, value] of Object.entries(points)) {
      const skill = id as CharacterSkillId;
      total[skill] = (total[skill] ?? 0) + value;
    }
  });
  return total;
}

export function storyLines(story: StoryAnswers): string[] {
  const lines = STORY_QUESTIONS.map(
    (question, i) => question.answers[story.answers[i] ?? -1]?.past ?? "",
  );
  const item = STORY_ITEMS.find((entry) => entry.itemId === story.itemId);
  return [...lines, item?.past ?? ""].filter(Boolean);
}
