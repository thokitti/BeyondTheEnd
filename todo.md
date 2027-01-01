# Todo

Parent: [design/overview.md](design/overview.md) · Ready to test: [review.md](review.md)

Things to fix or build. When one is done, move it to [Done](#done), and add it to [review.md](review.md) if a person should test it.

---

## To fix

### T1. Healing is too fast

- **Now:** everyone gets back 20% of full health each colony hour (one real minute), anywhere. A better place to rest would not be noticed.
- **Fix:** slower healing on bare ground. Suggested: 5% each colony hour, and today's 20% on a [wood floor](design/ground.md#bonuses).
- **Order:** build it together with the floor. Alone, it only makes the game harder.
- **Check:** whether fights get too hard when people stay hurt longer.
- **Where:** `restPerHour` in `demo/src/combat.ts`, `tickRest` in `demo/src/board.ts`, and the tooltip in `demo/src/cards/cardIconTips.ts`. Docs: [combat.md](design/combat.md), [gameplay.md](design/gameplay.md).

### T2. Food on the ground never rots

- **Now:** only food in someone's Rations rots, over 14 colony days. Food lying on the mat lasts forever.
- **Fix:** food on the mat rots too, also in stacks. Suggested: 3 colony days on bare ground, 14 on a [wood floor](design/ground.md#bonuses).
- **Order:** rotting on the mat can be built first. The difference between ground and floor needs the floor.
- **Check:** that the time left shows on the card, that pause stops it, and that a stack loses one card at a time.
- **Where:** `tickHunger` in `demo/src/board.ts`, `FOOD_DEGRADE_HOURS` in `demo/src/hunger.ts`. Docs: [hunger.md](design/hunger.md).

### T3. Intro questions must fit the vault

- **Now:** three texts say the player left home years ago. In the story they lived in the vault until the game starts.
- **Fix:** the changes in [character_builder.md](design/character_builder.md#planned-text-changes), and the new page after question 6.
- **Where:** `demo/src/characterStory.ts`.

### T4. The first quest tells the wrong story

- **Now:** Build a Shelter ends with a finished shelter, Calder, and Clear Land.
- **Fix:** it should give the **Wood Floor** blueprint, and the player is alone until chapter 1. Calder can be the first companion there.
- **Order:** together with T5.
- **Where:** `demo/src/questData.ts`. Docs: [quest_road.md](design/quest_road.md#prologue-the-night).

---

## To build

### T5. Wood floor

Ground of 3×3 spaces from a blueprint. Everything is in [ground.md](design/ground.md). Goes together with T1, T2, and T4.

### T6. Farming, step by step

Everything is in [farming.md](design/farming.md#build-order). Each step can be played on its own.

1. Field and Potatoes
2. Grain, Mill, Bakery, Bread
3. Pasture, Chicken, Goat, Hay
4. The other animals and crops

---

## To check

### T7. Code places in the docs

The save/load and performance work moves code around. When it is done, check the file and function names in this list and in [ground.md](design/ground.md#what-the-demo-has-today). Saves also need room for built ground, planted fields, animals, and quests.

---

## Done

Nothing yet.
