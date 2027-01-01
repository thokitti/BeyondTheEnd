# Character builder

Parent: [overview.md](overview.md) · Related: [character.md](cards/character.md), [skills.md](skills.md), [item.md](cards/item.md), [story.md](cards/story.md)

How the player makes their own character at the start of a game. The intro story asks them a few questions, and the answers become the character.

1. [Decisions](#decisions)
2. [The questions](#the-questions) *(first draft)*
3. [Where the demo stands](#where-the-demo-stands)
4. [Open questions](#open-questions)

---

## Decisions

| # | Decision |
|---|----------|
| **B1** | **It is for players**, as part of starting a game. It is not a tool for making test characters. |
| **B2** | **The goal is that the player cares.** They build a story about a person, and feel the game through someone who is theirs. When a choice is between story and stats, story wins. |
| **B3** | **The player builds one character.** Everyone else is met during play. |
| **B4** | **Level 1 means 10 skill points, for everyone.** Every skill and group starts at 1, and 10 points are placed on top, in skills only. After that, growth follows the ladder in [skills.md](skills.md). |
| **B5** | **Questions place the points.** The intro asks five questions, inspired by Jagged Alliance. Each answer places 2 points. There is no separate background to pick: the answers are the background. |
| **B6** | **Points stay hidden while answering.** The finished card shows the result with a short text about the person, and the player can go back and change answers. |
| **B7** | **The player also chooses one item they carried, a portrait, a name, sex, and age.** These come after the questions. |
| **B8** | **The item is a basic item with a small bonus.** It goes in a normal kit slot and can be outgrown. |
| **B9** | **Health has a fixed base:** 40 + 5 × (Brawns + Health), so points in Health help without deciding too much. |
| **B10** | **Skipping the story still shows the questions.** A **Surprise me** button answers the rest at random. |

The 10 points are worth less than an hour of work, so they shape the start and play decides the rest.

---

## The questions

First draft. The wording and the points are there to be changed. The same text is in the demo, in `demo/src/characterStory.ts`.

The intro runs from 2034 to 2063, so the player **grows up through the questions**: young when the secret leaks, and an adult when the game starts. The ages below are for someone who is 33 in 2063. The demo text never says an age, because the player can choose one from 28 to 50. Each question comes right after the intro card it belongs to.

### 1. The Night of the Riots · 2042, age 12

After "Public Awareness".

*You were young when the riots reached your street. Glass broke downstairs, and a man sat bleeding on the steps. Your parents were shouting over each other.*

*What did you do?*

| Answer | Points |
|--------|--------|
| Ran a cable from the generator to the whole building. Dad called it illegal. Mom called it light. | Repair +1, Electronics +1 |
| Knocked on every door and said we were having a party. Bring a weapon. | Leadership +1, Diplomacy +1 |
| Climbed onto the roof with a bag of bricks. Nobody touched our door. | Movement +2 |
| Held the man's hand and told him he would be fine. He wasn't. | Medicine +2 |

### 2. The Door Closes · 2043, age 13

After "The Impact".

*The last daylight disappeared as the shelter door closed. There were too many people and too little of everything. Everyone got a job, even the youngest.*

*What was yours?*

| Answer | Points |
|--------|--------|
| The goat. She hated everyone but me. We had an understanding. | Animals +2 |
| Digging. The grown-ups took breaks. I didn't. | Labor +1, Health +1 |
| Sewing. Blankets first. Later, for the ones who didn't wake up. | Tailoring +2 |
| The air pumps. The engineer had it all wrong. I let him think it was his idea. | Engineering +2 |

### 3. The Last Shelf · 2050, age 20

After "The Long Winter".

*Seven years into the winter, the shelves were almost empty. The old leaders were gone. By the stove, an old woman kept drawing the same mountain, over and over, and told nobody why.*

*When you turned around, people were looking at you. How did you get them through?*

| Answer | Points |
|--------|--------|
| Mushrooms. They grow in the dark, on things nobody wants to talk about. | Farming +2 |
| Took the rifle and walked into the storm. I came back. The wolf didn't. | Shooting +2 |
| Went through the frozen houses. Some families were still at the table. | Scavenging +2 |
| Sold the same truck to three shelters. Then drove home in it. | Driving +1, Trading +1 |

### 4. Half of Everything · 2055, age 25

After "The Rise of Factions".

*They came at sunset with torches and armored trucks. They wanted half of everything you had, every season, from now on. Behind you, nobody said a word.*

*What did you do?*

| Answer | Points |
|--------|--------|
| Told them to come and take it. One of them tried. | Melee +2 |
| Said they could have half of our problems too. We settled on a quarter. | Diplomacy +1, Trading +1 |
| Got everyone out the back and drove all night. Not everyone wanted to come. | Driving +2 |
| Fixed their guns for free. They never shot straight again. | Smithing +1, Repair +1 |

### 5. The Old Woman's Map · 2060, age 30

After "The Forgotten Past".

*Everyone had a treasure map that year. Most were fakes, sold for a can of beans. Yours was different. It came from the old woman by the stove. She had put it in your hand the night she died.*

*Nine days of walking, and there it was: her mountain, and a steel door in the rock. But your guide was hurt, it was getting dark, and the others had started to argue.*

*What did you do?*

| Answer | Points |
|--------|--------|
| Talked nicely to the lock. It had been alone for twenty years. | Electronics +1, Engineering +1 |
| Cut the hinges. It took two days. The door lost. | Labor +1, Smithing +1 |
| Said "Enough." Once. | Leadership +2 |
| Sat with the guide, who talked about home all night. By morning it was quiet. | Medicine +1, Health +1 |

### 6. One Thing From Before · 2063, age 33

After "A New Dawn". This one gives the item and no points.

*Twenty years. You have lost homes, people, and most of what you owned. But one thing has been with you all the way.*

*What is it?*

| Item | Slot | Line | Bonus |
|------|------|------|-------|
| Father's wrench | Tool | "He fixed everything with this one. Except the marriage." | Repair work goes faster |
| Brother's club | Melee | "He carved it the first winter. He didn't see the second." | Hits a little harder than a normal club |
| Hiking pack | Backpack | "We were going to walk the coast. Then the coast moved." | Room for one extra ration |
| Mother's first aid tin | Medkit | "She never left home without it. Neither do I." | Heals a little more |

Then the player picks a portrait, types a name, and sees the finished card.

### Planned text changes

The player now lives in the vault until the game starts — [quest_road.md](quest_road.md#how-it-begins). Three texts do not fit that yet. Not in the demo.

| Where | Now | Suggested |
|-------|-----|-----------|
| Question 4, Driving answer | Got everyone out the back and drove all night. Not everyone wanted to come. | Took the truck out the back and let them chase me. All night. They never found our door again. |
| Question 5, second paragraph | Nine days of walking, and there it was | Nine days from home, and there it was |
| Question 6, opening | Twenty years. You have lost homes, people, and most of what you owned. | Twenty years behind the same door. You have lost people, and most of what you owned. |

Then one new page follows after question 6: the vote, the locks, and the green patch.

**Rules this draft follows**

- Every one of the 18 skills can be reached.
- No skill can go above 4 at the start.
- No answer is clearly the right one, and none of them name a skill.
- **The answers are voices.** Each question mixes tones: funny, dark, tough, and clever. The tone does not follow the skill, so players choose who they are and not what they get.
- **Nothing important comes from nowhere.** The map in question 5 is drawn by the old woman in question 3.

---

## Where the demo stands

**Built**

- The five questions and the item question are cards of their own between the intro cards, each with its own picture.
- The finished screen: sex, face (10 women, 10 men), name, age, the live card front and back, the story text, and the points.
- A **Back** button on every card after the first. Answers already given stay marked.
- **Change my answers** goes back to the questions with the earlier answers marked. The face, name, and age are kept.
- The character starts beside the first location with the item in its slot.
- The four test characters also follow the 10 point rule.

**Rules chosen while building**

- Sex decides which faces and suggested names are shown. Neither sex nor age changes any stats.
- Each face has an age range, and the age slider only goes as far as that face allows. The tags for every face are in [faces.md](faces.md).
- Brother's club has weapon modifier +3: 24 damage instead of 20. The hiking pack holds 1 extra ration.

**Not built yet**

- The bonuses on father's wrench and mother's first aid tin. The demo has no repair work or healing for them to improve.
- Reading the person's story again during play. Age and sex are not shown on the card either.

---

## Open questions

Each has a **lean**: the current suggestion, not a decision.

### B-Q3. Should the shelter questions depend on earlier answers?

**Lean:** not in the first version. Every player gets the same five. More questions to draw from would make a second game feel new.

### B-Q4. Where do portraits come from?

**Lean:** a fixed set of 20–30 in one style, shot for the wide portrait window in [character.md](cards/character.md). Every face must be easy to tell apart from the others. The demo has 20. Making them during play would be slow and would cost money for every player.

### B-Q5. Does the game remember the answers later?

**Lean:** yes, and this matters most for B2. Someone can remember the player from the riots, or come from the faction at the gate. Even a few of these make the answers feel real.

### B-Q6. How do other people get their 10 points?

**Lean:** each gets a hidden set of answers to the same questions. Their past can then be told in the same way as the player's. What level they arrive at is Q28 in [skills.md](skills.md).

### B-Q7. What happens when this character dies?

Losing the leader loses the game in the current working rule, in [character.md](cards/character.md).

**Lean:** keep that for now. When anyone dies, show a short farewell with their portrait, their story, and what they did in the camp.
