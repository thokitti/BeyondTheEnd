# Ground

Parent: [overview.md](overview.md) · How the land looks: [terrain.md](terrain.md) · Plans: [blueprints.md](blueprints.md) · Story: [quest_road.md](quest_road.md#prologue-the-night)

Ground that people build, and what it does for the cards lying on it. [terrain.md](terrain.md) covers how the land looks. This document covers the **rules**.

**Status:** Design, nothing is built. [The direction](#the-direction) is agreed. Rules and numbers after it are working leans, and [Open](#open) lists what needs an answer.

1. [The direction](#the-direction)
2. [Wood floor](#wood-floor)
3. [Placing it](#placing-it)
4. [Building it](#building-it)
5. [Bonuses](#bonuses)
6. [The look](#the-look)
7. [Later](#later)
8. [What the demo has today](#what-the-demo-has-today)
9. [Open](#open)

---

## The direction

- **The shelter is a wood floor of 3×3 spaces.** It is the answer to "where do we sleep?" in the prologue.
- **A quest gives the blueprint, and the blueprint makes the floor.**
- **It is ground, not a card.** Cards lie on top of it. A tent was considered, but a roof would hide the cards.
- **Being inside helps.** The first ideas are that people heal faster and food keeps longer.

**Why it is good for play:** everything else works by standing *beside* something. The floor works by being *on* it. Nine spaces are few, and people, food, and the wounded all want in.

---

## Wood floor

| | Working value |
|---|---|
| **Blueprint id** | `blueprint.wood-floor` |
| **Size** | 3×3 spaces |
| **Goods** | Wood ×5 |
| **Effort** | 5 person-minutes |
| **Uses** | 1 |
| **Where it is made** | On the mat, no Workshop needed |
| **Comes from** | The first quest |

Goods and effort are the same as for [Clear Land](blueprints.md#31-clear-land). A new game starts at 09:00 with dusk around Hour 11, which is 11 real minutes in. One person can finish the floor before the first dark, if the wood comes in quickly.

---

## Placing it

- **The blueprint card marks the middle.** The floor covers its space and the eight around it.
- **A dashed outline shows the 3×3** while the card is in hand and while it lies on the ground, the same as Clear Land does for new land.
- **The whole 3×3 must fit inside the camp.** If it does not, the outline turns red and no work starts.
- **Cards may already lie there.** The floor goes under them, and nobody has to move.
- **Floors may touch, but not overlap.**
- **Paths and external places:** outside places belong at the edge of the camp, so a floor in the middle leaves them room.
- **A finished floor cannot be moved.** A new one has to be built. This makes the first choice of place matter.

---

## Building it

It works like every other blueprint:

1. Put the card on the mat.
2. Wood beside it is used, up to the need.
3. People beside it do the work. More people finish it faster.
4. The planks appear one by one as the work goes on.
5. When it is done the paper is gone and the floor counts from that moment.

Lifting or moving the paper keeps the goods and work already put in, as for all blueprints.

---

## Bonuses

**A card is inside when its space is part of the floor.** In a stack, all cards count. There is no bonus for standing beside the floor.

**Rule of thumb: make the outside worse, not the inside better.** Two of today's numbers are so kind that a bonus on top would not be noticed.

| | On the floor | On bare ground | Today, everywhere |
|---|---|---|---|
| **Rest heals** | 20% of full health each colony hour | 5% | 20% |
| **Food on the ground lasts** | 14 colony days | 3 colony days | Forever, see below |

One colony hour is one real minute, so a badly hurt person needs about 5 minutes on the floor and 20 outside. Three days is 72 real minutes.

- **Food in Rations** follows the person who carries it: kept longer while that person is on the floor.
- **Food does not rot on the ground today.** Only food in someone's Rations does. That has to change before the floor can help with it.
- **Healing cards** work the same everywhere.
- **Buildings** may stand on the floor but get nothing from it. They only take up room.
- **Enemies** can walk onto it, and get nothing from it.

### Sleep

**Not decided.** Night has no effect on play today. The light version to consider:

- People who are free sleep by themselves at night.
- On the floor they wake up fresh. On bare ground they work slower the next day.
- No new bar to watch. A small mark on the person is enough.

It would give the first evening real tension: who gets the nine spaces?

---

## The look

- **Worn planks seen from above,** darker and duller than the cards, like all ground — rules in [terrain.md](terrain.md#rules).
- **Easy to read at a glance.** Clear edge against the dirt, slightly uneven planks, gaps with dirt showing through.
- **No lines between spaces.** They show only while a card is in hand.
- **Signs of a home at the edges,** never under a card's text: a corner post, a folded tarp, a lantern that glows at night.
- **Worn by use,** like the ground around buildings.
- The old `slab` painting in `art/approved/terrain/` is a leftover from the first try, and can be used to test size and edge before new art is made.

---

## Later

Ideas only:

| Ground | Could do |
|--------|----------|
| **Walls and roof edge** on a floor | Better sleep, safer in a raid |
| **Stove** on a floor | Warm in winter |
| **Concrete floor** | Workshop: work goes faster |
| **Cold cellar** | Food keeps longest |

If ground gets several kinds, each should do **one** clear thing, so a player can see what a place is for.

---

## What the demo has today

For whoever builds this. Read the files before changing them, since several people work in them.

| Part | Where | Note |
|------|-------|------|
| Clear Land, the nearest example | `demo/src/blueprintData.ts` (`CLEAR_LAND_BLUEPRINT`, `output: { kind: "land" }`) | A floor needs its own output kind |
| Finishing a plan | `demo/src/engineering.ts` (`world.clearLand`) | Add the floor beside it |
| Hooked up in | `demo/src/board.ts` (`clearLand:` in the engineering world) | |
| Land, edges, dashed strip | `demo/src/liveTerrain.ts` (`growLand`, `canPlaceAt`, `START_LAND`) | The camp starts at 11 × 7 spaces |
| Rest | `demo/src/combat.ts` (`restPerHour: 0.2`), used by `tickRest` in `board.ts` | One number for everyone |
| Rot | `demo/src/hunger.ts` (`FOOD_DEGRADE_HOURS`), used by `tickHunger` in `board.ts` | Only loops over Rations |
| Tooltip for rest | `demo/src/cards/cardIconTips.ts` | Should say whether the person is inside |
| First quest | `demo/src/questData.ts` (`SHELTER_QUEST`) | Gives Calder and Clear Land. Its story speaks of a finished shelter, so it must be reworked |

**Finished when:** the floor can be placed, built, and seen; a card can be told to be inside or outside; rest and rot follow the table above; and the tooltips explain it.

---

## Open

1. **Is sleep a need?** See [Sleep](#sleep). It decides how important the floor is.
2. **Does the slower healing make fights too hard?** It changes the time between raids — [combat.md](combat.md).
3. **Can there be several floors,** and does the next one cost more? Lean: yes, and the same cost.
4. **Does the floor limit how many people can live here?** Earlier lean: a shelter makes room for new people. With nine spaces, the space itself may be enough of a limit.
5. **Can a floor be damaged in a raid?** Lean: not in the first version.
6. **Should Wood Floor replace Clear Land as the first land plan?** Lean: yes, and Clear Land comes soon after.

---

## Related

- The land, its wear, and light: [terrain.md](terrain.md)
- Hunger and food: [hunger.md](hunger.md) · Rest and wounds: [combat.md](combat.md)
- Seats around cards: [logistics.md](logistics.md)
