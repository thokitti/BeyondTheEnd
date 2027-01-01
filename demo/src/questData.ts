/** Quest cards — mirrors design/player_drive.md */

import { type BlueprintGoods } from "./blueprintData";
import { WORK_CYCLE_MS } from "./clock";
import type { WorkPlan } from "./engineering";

/** One full-screen page of a quest's story, shown like an intro card. */
export type QuestScene = {
  title: string;
  image: string;
  text: string;
  /** What this page gives the camp. Every reward is explained by a page. */
  gain?: string;
};

export type QuestCard = {
  id: string;
  name: string;
  cardLabel: string;
  /** Covers the whole card. `focus` is the part to keep in view, 0–1 across and down. */
  picture: { src: string; focusX: number; focusY: number; zoom?: number };
  task: string;
  hint?: string;
  effortCostMs: number;
  goods: BlueprintGoods[];
  /** Second side as a few lines on the card itself. Only used without `scenes`. */
  story?: string;
  /** Second side as full-screen pages. The card flies up to the camera to show them. */
  scenes: QuestScene[];
  /** Catalog ids on the third side. */
  rewards: string[];
  done: boolean;
};

/** What the job system needs to run a quest. A finished quest takes no more work. */
export function questPlan(quest: QuestCard): WorkPlan | null {
  if (quest.done) return null;
  return {
    effortCostMs: quest.effortCostMs,
    goods: quest.goods,
    output: { kind: "quest" },
    usesLeft: 1,
  };
}

export const SHELTER_QUEST: QuestCard = {
  id: "quest.shelter",
  name: "Build a Shelter",
  cardLabel: "BUILD A SHELTER",
  picture: { src: "/intro/quest-shelter-1-smoke.webp", focusX: 0.49, focusY: 0.6, zoom: 1.15 },
  task: "Four walls, a roof, and a fire.",
  hint: "Smoke can be seen from far away.",
  effortCostMs: 2 * WORK_CYCLE_MS,
  goods: [{ itemId: "item.bulk.wood", count: 5, name: "Wood", icon: "wood" }],
  scenes: [
    {
      title: "The First Night",
      image: "/intro/quest-shelter-1-smoke.webp",
      text: `The last plank went up as it got dark. The whole thing leans a little. Nobody said anything about that.

Then the rain came, and not a drop got in. Someone lit a fire. Someone else found half a tin of coffee and lied about how old it was.

The smoke climbed straight up over the trees. You knew what that meant. Anyone could see it.`,
    },
    {
      title: "The Man in the Doorway",
      image: "/intro/quest-shelter-2-wounded.webp",
      text: `He came in the middle of the night, and he did not knock. He fell.

Raiders had taken his pack and left him with a knife wound in the leg. He had limped toward your smoke since sundown, with a broken radio under his arm. “I thought,” he said, “that anyone who builds a roof might not be all bad.”

Yesterday you would have had nowhere to put him. Now there was a dry corner by the fire. You cleaned the wound and took turns keeping watch. On the third morning the fever broke, and he asked who had built that wall.

“I'm Calder. I fix things. Let me start with that wall.”`,
      gain: "Calder joins the camp",
    },
    {
      title: "Room for More",
      image: "/intro/quest-shelter-3-plan.webp",
      text: `Calder had found you by the smoke. Others would too. Some of them would need a bed, and there was hardly room to turn around.

So he leaned his crutch on the table, sat down in the sun, and drew the camp as it was. Then he drew it bigger. Clear the brush here. Pull the stumps there. Use the wood to hold the edge.

You argued about it until the coffee was gone. By then it was a plan.

“Five logs and a day without rain,” said Calder, and pushed the paper across the table. “You pick the side.”`,
      gain: "New blueprint: Clear Land",
    },
  ],
  rewards: ["character.calder", "blueprint.clear-land"],
  done: false,
};

export const QUEST_CARDS: QuestCard[] = [SHELTER_QUEST];
