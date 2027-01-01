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

---

## Done

Nothing yet.
