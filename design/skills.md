# Skills, experience & level up

Parent: [overview.md](overview.md) · Characters: [cards/character.md](cards/character.md) · Work: [effort_upgrade.md](effort_upgrade.md)  
Items: [cards/item.md](cards/item.md) · Scavenge: [cards/location.md](cards/location.md)

What a character's skills do, how a person grows, and how skill meets item level and loot.

**Status:** Discussion. Part 1 holds what is decided. Part 2 holds what is open, each with a working lean. A lean is a suggestion until it moves to Part 1. When Part 2 is settled, this file is the basis for implementation.

---

# Part 1: Decisions

## Decided here

| # | Decision | Why |
|---|----------|-----|
| **D1** | **Better results over speed.** As a general rule, skill improves what comes out more than how fast it comes out. Skill may still affect speed. | Speed multiplies through every chain, so a large speed bonus is hard to balance. |
| **D2** | **Random loot is part of the game.** Scavenging and exploring feed it, and skill can too. | Finds should be exciting. |
| **D3** | **One skill list: six groups, 18 skills.** See [The skill list](#skill-list). | Every skill should have a card on the mat that uses it. |
| **D4** | **Power and old-world tech are a big part of the game.** | This is what earns Electronics its place. |
| **D5** | **Tier and quality are different words.** A **tier** is a level band. **Quality** is about the individual item and how much it can degrade. | The docs and demo use the quality names for level bands, which mixes the two up. |
| **D6** | **Quality is parked.** It is not part of this topic. See [Parked](#parked). | Skills, loot, and leveling can work without it. |
| **D7** | **Score = group + skill.** Both grow, and neither has a cap. | One number to use everywhere. Rising costs do the limiting (D11). |
| **D8** | **Skill gives a small speed bonus.** The number is open: [Q3](#q3). | Follows D1. |
| **D9** | **Skilled people make and find higher-level items.** Crafting: people and goods set the level, and skill gives a chance of extra levels. Loot: the site sets a level range, and skill pushes the roll toward the top. Rarity adds the special finds. | This is the main way skill improves results. |
| **D10** | **Doing things gives XP.** The same work feeds three tracks at once: the skill used, that skill's group, and the character level. See [Growth](#growth). | Where you place a person is also their training. |
| **D11** | **Every track is independent.** Each has its own progress and its own next goal, and each new level costs more than the last. There are no points to hand out. | Works with a large camp, and people become what you use them for. |
| **D12** | **Level unlocks item use.** A person can equip items of their own level or lower. This is a hard limit. | Damage rises steeply with level, so this keeps combat under control. The two numbers are easy to compare. |
| **D13** | **Each mechanic has its own plain rule for using the score.** No shared curve and no fading returns. | One mechanic can be tuned without shifting the others. |
| **D14** | **A run lasts at least 20 hours, hopefully 100 or more.** The endgame camp has 20+ characters. | Sets the scale for XP and for how much the player has to manage. |
| **D15** | **A built item's level is the average of the people and the materials**, half and half. The extra levels from skill (D9) come on top. | Good people need good materials, so better sites stay important. |
| **D16** | **Location level tells the player what to expect.** Everything from a location is close to its level: goods, loot, and enemies, including a raid that comes from there. | One visible number shows both the reward and the danger. |
| **D17** | **New locations are found through play**, by finding maps among other ways. Each one has its own level. | This is how the camp moves up through the levels. |
| **D18** | **Placing a location invites its enemies.** The player gets what it offers, and raids can come from it. | The player chooses how much danger to take on. |
| **D19** | **Found locations run dry and disappear**, including the Mine and Forest. Buildings the player made, such as the Smelter, stay. | Clears old low-level places off the mat, and helps against card inflation. |
| **D20** | **Maps lead upward.** A found map leads to a location at or slightly above the level of the place where it was found. | Each place leads to the next step, and this is how the game develops. |
| **D21** | **The game's main drive controls the flow of new locations.** This is a quest engine or something like it, and it is a topic of its own. See [Parked](#quest-engine). | The flow decides the pace of the whole game, so it should not be left to a simple drop rule. |
| **D22** | **A group level costs more than a skill level.** The first test uses **3×**. The number gets adjusted to the flow of the game: [Q29](#q29). | About two skill levels bring one group level. |
| **D23** | **Health grows from surviving wounds. Traveling to a destination grows both Movement and Scavenging.** Their groups grow along with them, as always (D10). | Nobody works at these skills on a seat, so they need their own sources. |
| **D24** | **A building's level limits the materials it can handle** *(working)*. A level 10 Smelter takes materials up to level 10. It does not count toward the item's level (D15). | Same idea as the gear limit, and a reason to build better ones. |
| **D25** | **Leadership makes neighbors learn faster** *(working)*. It helps everyone standing next to that person, and it grows from the work those neighbors do. Anyone can have it, not only the character with the Leader tag. | Makes placement matter, trains replacements, and raises learning instead of speed. |
| **D26** | **A traveling character stays on the mat, locked in place and faded.** They cannot be moved or given another job until the trip is done. | The player sees who is away, and the trip has a real cost. |

<a id="growth"></a>

### Growth

Example: a person works in the Mine.

| Track | What grows | What it gives |
|-------|------------|---------------|
| Skill | Labor | Better at Labor actions |
| Group | Brawns | Better at Labor, Melee, and Health actions |
| Character level | Level | Unlocks higher-level items. Also counts toward the level of what they build, averaged with the materials (D15) |

Several Labor levels bring one Brawns level with them. That Brawns level counts toward every skill in the group.

### Tiers

| Tier | Levels |
|------|--------|
| 1 | 1–12 |
| 2 | 13–24 |
| 3 | 25–36 |
| 4 | 37–48 |
| 5 | 49–60 |

The card frame shows the tier.

<a id="skill-list"></a>

### The skill list

| Brawns | Reflexes | Survival | Crafting | Brains | Social |
|--------|----------|----------|----------|--------|--------|
| Labor | Movement | Farming | Smithing | Engineering | Leadership |
| Melee | Driving | Animals | Repair | Medicine | Diplomacy |
| Health | Shooting | Scavenging | Tailoring | Electronics | Trading |

What the new and changed skills do:

| Skill | Replaces | Covers |
|-------|----------|--------|
| **Labor** | Mining | Mine, chopping in the Forest, Sawmill |
| **Scavenging** | Foraging | Searching ruins, wild finds, finding chests |
| **Medicine** | Research | Medkits, wounds, recovery |
| **Electronics** | Science | Power, Power Cells, tech locks |
| **Leadership** | Charisma | Neighbors learn faster (D25) |
| **Movement** | *(same name)* | Dodging in combat |
| **Farming** | *(same name)* | Also covers cooking until there is a kitchen |

**Engineering** keeps its job: finishing blueprints. In short, Engineering builds, Medicine heals, and Electronics revives.

## Already set in other docs

These rules stand unless an open question below changes them.

- Characters, Locations, and Items use a **1–60** level ladder.
- Live card frames follow level in 12-step bands, now called tiers — [cards/item.md](cards/item.md).
- **Rarity** is how often a weapon or its blueprint appears. A rare one can sit slightly above others at its level — [cards/item.md](cards/item.md#rarity).
- A job is a pile of **effort**. The base Location cycle is **1 person-minute** with no skill — [effort_upgrade.md](effort_upgrade.md).
- Blueprint output level comes from the people who worked it. The Smelter plan averages people and spent goods, half and half — [blueprints.md](blueprints.md).
- In combat, skill decides whether a strike connects or how cleanly it lands. Level sets damage, and skill stays off the damage formula — [cards/item.md](cards/item.md).
- Skill rolls take the hunger penalty once they exist — [hunger.md](hunger.md).
- The character face has an XP ring — [cards/character.md](cards/character.md).

## Where the demo stands

The first growth version is built. All numbers to tune sit in one place: `GROWTH` in [`demo/src/growth.ts`](../demo/src/growth.ts).

**Working now**

| Part | How it works |
|------|--------------|
| **XP from work** | Work on a Location or a blueprint feeds the skill, its group, and the character level (D10, D11) |
| **Skill per job** | Rural, Suburbs, City: Scavenging. Forest, Mine, Sawmill: Labor. Smelter: Smithing. Blueprints: Engineering |
| **Cost** | 3.4 minutes × level for skills and character level. Groups cost 3× that. Leftover XP carries over |
| **Speed** | +0.5% per point of score, on every job above |
| **Gear limit** | An item above the person's level is refused, and a tooltip says why (D12) |
| **Leadership** | Neighbors on the 4 orthogonal cells learn +1% faster per point. Only the best leader counts (D25) |
| **Health** | When Brawns or Health goes up, max HP rises at once |
| **Display** | The front ring fills with XP. The back has a bar behind every skill and group name that fills from left to right. While a skill is growing, a soft sheen drifts along its bar and its group's bar. A short label pops up on each level up |
| **Testing** | The **XP** debug button switches between 1×, 10×, and 100×. It does not change work speed |

**Rules chosen while building**

- XP follows the time worked and hunger. The speed bonus from skill does not add XP, so good workers do not pull further and further ahead.
- A person between two sites works for both, but their XP is split between them.
- A leader earns Leadership from **25%** of the work each neighbor does. That also counts toward Social and their level, so it comes on top of their own work.
- An engineer on a running blueprint stays with it, even beside a running Location.

**Not built yet**

- Item level from skill (D9), and goods that take the level of their location (D16)
- Travel, and growth for Health and Movement (D23, D26)
- Building limits (D24), checks, chests, raids, and locations that run dry
- Electronics, Medicine, Repair, and the other skills without a job: they show on the card and do nothing yet
- Saving. The demo does not save the board, so growth is lost when the board closes

---

# Part 2: Open questions

Answered questions move to Part 1. The rest keep their numbers, so gaps are expected.

## Skills

<a id="q1"></a>

### Q1. What is left to settle on the skill list?

The list itself is decided in [D3](#skill-list). These details remain:

- **Defence** is a parameter in the docs but not in the 18. Lean: armor and Movement cover it, and Defence goes.
- **Front skills** in the demo data (Melee, Ranged, Defence, Nature, Industry, Engineering) are a second list. Lean: remove them.
- **Leadership** has an effect (D25), with details left in [Q31](#q31).
- **Smelter and Workshop** need a matching skill. Lean: Smithing for the Smelter, and the recipe decides for the Workshop.
- **Diplomacy and Trading** wait for events and trade.

<a id="q3"></a>

### Q3. How much speed does a skill point give?

An earlier answer set a maximum of +20%, when scores stopped at 10. Scores no longer have a cap.

**Lean, and in the demo now:** **+0.5% per point**, before hunger and wounds. A score of 9 gives +4.5%, 40 gives +20%, and 94 gives +47%.

## Item level

### Q5. How many levels can skill add?

Early levels are steep: level 1 has 10 DPS, level 2 has 30, and level 4 has 100.

**Lean, crafting:** **+1 level per 10 points of score**, with no roll. A score of 9 adds nothing yet, and 40 adds 4. The result never passes level 60.

**Lean, loot:** the site's range starts very narrow and widens in later tiers.

A crafter can make an item above their own level. They cannot equip it yet (D12), but a higher-level person can.

The ±5 level drop example in [cards/item.md](cards/item.md#drops) is too wide for early sites. Open: whether skill can push an item into the next tier.

### Q6. What does skill do for bulk goods?

**Lean:** only the small speed bonus from D8. This would replace the idea in [cards/location.md](cards/location.md) that a matching skill may add +1 to the Always output, because extra output has the same balance problem as speed.

The level of ore and wood matters, because it is half of what gets built (D15). Still to settle:

- **Raw goods** come out close to the location's level (D16).
- **Refined goods**, such as Iron bar and Plank. Lean: the average level of what went in.
- **Mixed stacks.** Lean: different levels can share a stack, and each card keeps its own level.

### Q7. What does skill do for food, buildings, and healing?

**Lean:** the same as D9: the result has a higher level. What level gives each of them is still to be set. Any building bonus to speed needs its own cap.

### Q8. Who counts when several people work one job?

**Lean:** the best score sets the extra levels, and each helper adds +1 to that score. Everyone still adds effort. Open: whether someone who joined late or left early counts.

## Skill checks

### Q9. When does the game roll a check?

**Lean:** only at uncertain moments: exploring, events, diplomacy, trading, and perhaps treating wounds. Routine work never fails.

### Q10. What is the check formula?

**Lean:** chance = 50% + 5% × (score − difficulty), limited to **5–95%**. Difficulty rises with the site: about 8 early and 45 late.

### Q11. Does the player see the exact chance?

**Lean:** yes, as a percentage before committing a person.

### Q12. What happens on a failure?

**Lean:** a cost instead of a blank: a worse find, a wound, lost time, or a higher price.

### Q13. How does skill decide a hit in combat?

A hit chance, a crit chance, or both. **Lean:** a high base hit chance that Melee or Shooting raises and the target's Movement lowers, plus a small crit chance. Combat stays light on randomness.

## Loot and chests

### Q14. Do we add sealed chests?

Rural, Suburbs, and City already have a 10–15% **Random Item (?)** output.

**Lean:** that `?` becomes a sealed chest card. The loot amount stays the same, and the opening becomes an event.

1. **Find.** A scavenge or an explore turns up a chest.
2. **Decide.** It takes up space on the mat until someone opens it.
3. **Open.** A person spends effort on it.
4. **Reveal.** The card flips and shows its level, tier, and rarity.

### Q15. How does skill affect scavenging?

**Lean:** Scavenging raises the find chances and leaves search speed alone. Doing both would multiply the two bonuses. This would make scavenging an exception to D8. Until find chances are built, the demo gives scavenging the same speed bonus as other work.

The Traveling Backpack also adds scavenge take, so the two bonuses need one shared limit.

### Q16. Who can open a chest?

**Lean:** anyone. Repair improves the level roll on mechanical locks, and Electronics on tech locks. **Forcing** it is quicker and gives the lowest level in the range.

### Q17. What decides the contents?

**Lean:** the site sets the chest type and level, such as a farm trunk, a police locker, or a military crate. The opener's skill shifts the level roll inside the site's range. Open: whether a chest can hold blueprints, and whether contents are fixed when found or when opened.

### Q18. Is there a bad-luck guard?

**Lean:** yes, such as at least one top-of-range or rare item in every five chests.

## Locations and danger

### Q34. How close is "close to its level"?

**Needs playtesting.** Starting value for the first test: within **10%**, and at least 1 level either way.

| Location | Goods, loot, and enemies |
|----------|--------------------------|
| 5 | 4–6 |
| 10 | 9–11 |
| 20 | 18–22 |
| 40 | 36–44 |

Open: whether bulk goods should match the location exactly, so that stacks stay simple.

### Q40. How long does a location last, and can the player see it?

**Lean:** each location holds a set number of work cycles, and the card shows how many are left. The number needs playtesting. Open: what happens to nearby stacks and workers when it disappears.

### Q41. Can raids come from anywhere else?

**Lean:** yes, now and then as an event. Those raiders show their level when they appear.

## Experience

### Q19. How much XP does each action give?

**Lean:** work gives XP for the effort put in. Fights, treatments, checks, and opened chests give a large amount each, because they are over quickly. A failed check still gives some. Eating, reloading, and resting give none.

### Q20. How is XP shared?

**Lean:** each person earns XP for their own effort. A slow or hungry worker earns less, because they did less.

### Q21. What is the XP curve?

**Lean, and in the demo now:** going from level L to L + 1 costs about **3.4 × L** minutes of work. For a person who is busy the whole time:

| Play time | Level | Tier |
|-----------|-------|------|
| 3 h | about 10 | 1 |
| 4–5 h | 13 | 2 |
| 20 h | about 27 | 3 |
| 38 h | 37 | 4 |
| 67 h | 49 | 5 |
| 100 h | 59–60 | 5 |

Skills use the same cost per level.

### Q22. Can XP or levels be lost?

**Lean:** no. Wounds and death are enough of a cost.

<a id="q29"></a>

### Q29. What is the right group cost?

The first test uses 3× (D22). For comparison:

| Group cost | Skill levels per group level, early | Late |
|------------|-------------------------------------|------|
| 2× | about 2 | about 1.4 |
| 3× | about 2.4 | about 1.7 |
| 4× | about 3 | about 2 |

At 3×, after 100 hours, not counting starting values:

| Person | Skill | Group | Score |
|--------|-------|-------|-------|
| Does only one thing | 60 | 34 | about 94 |
| Splits time between three groups | 34 | 20 | about 54 in each |
| Does everything equally | 14 | 14 | about 28 in each |

### Q30. What are the details of travel?

The look and the lock are decided in D26. Still open:

- **Safety.** Lean: a traveler cannot be attacked, and cannot help defend.
- **Calling them back.** Lean: not possible, so sending someone is a real choice.
- **Starting a trip.** Lean: place the person next to the destination and give the order, as exploring works today.
- **Length.** Longer trips give more Movement and Scavenging.
- **Hunger.** Lean: it keeps rising, and they eat from their own Rations.

<a id="q31"></a>

### Q31. What are the details of Leadership?

The effect is decided in D25. Still open:

- **Strength.** In the demo: +1% XP per point of Leadership score.
- **Several leaders beside the same person.** In the demo: only the best one counts.
- **How fast Leadership grows.** In the demo: 25% of each neighbor's work. Two workers side by side lead each other, so crowded sites level faster than the table in Q21. Needs playtesting.
- **Capacity.** Whether Leadership also raises how much board the leader can run.

## Level

Health, armor, hits, and dodging belong to the combat discussion: [Parked](#combat).

### Q23. Does level also give health?

Weapon DPS grows from 10 at level 1 to 18,300 at level 60. Health depends only on Brawns and Health.

**Lean:** yes, on the same curve as weapon damage, with Brawns and Health adding a smaller bonus. A fight between equals then lasts about as long at any level.

### Q32. How does armor work against fast weapons?

Armor is subtracted from every hit, so full armor of the same level nearly stops fast weapons:

| Weapon | Time | Damage that gets through |
|--------|------|--------------------------|
| Cudgel | 2.0 s | 78% |
| Hand Axe | 1.0 s | 55% |
| Broadsword | 0.5 s | 10% |
| Daggerfang Knife | 0.25 s | 0% |

**Lean:** scale armor by the weapon's Time, so every weapon loses the same 45%. This belongs to the combat discussion and must be settled before combat is built.

### Q33. How does the player judge a fight?

Level is the quick read. It can mislead, because a farmer can reach a high level without fighting.

**Lean:** show a forecast when ordering an attack: Easy, Even, Risky, or Deadly. It uses level, gear, and skill together.

### Q27. What does the player see at level up?

**Lean:** the ring on the front fills and flashes, and the clock keeps running. The back of the card shows a progress bar behind each skill and group. Items that just became usable get a short highlight.

### Q28. What level and skills do new people arrive with?

**Lean:** a level close to the camp's average, with one clear strength and one clear weakness. At level 1, everyone has 1 in every skill and group plus 10 skill points — [character_builder.md](character_builder.md).

---

<a id="parked"></a>

## Parked: quality, wear, and card inflation

Not part of this topic. Kept here so the reasons are not lost.

- **Repair needs a purpose.** Repair only matters if equipment degrades, and quality would say how much it can degrade.
- **Card inflation.** Too many cards could pile up on the mat. Equipment that wears out would clear some of them away.

Quality may turn out not to be needed. Until this is picked up:

- **Repair** has only mechanical locks to work on (Q16).
- **Loot** should not add more cards than today. That is why Q14 replaces the `?` output instead of adding to it.

---

<a id="combat"></a>

## Parked: combat formulas

The weapon damage curve was a quick first version and may change. Several other formulas have to follow it, so they should be settled together:

- **The damage curve itself.** The first levels are very steep: level 1 to 2 triples DPS.
- **Health** from level: Q23. Leaning yes, not final.
- **Armor**, and fast weapons against it: Q32.
- **Hits and dodging**, with Melee, Shooting, and Movement: Q13.
- **The fight forecast:** Q33.

The gear limit (D12) holds whatever the curve becomes.

---

<a id="quest-engine"></a>

## Parked: main drive / quest engine

Not thought through yet. It needs its own discussion and probably its own document. The rules in this file leave it these jobs:

- Decide when the player finds the next map, and what level it is (D17, D20).
- Make sure the camp is never left without a source of basic goods when a location runs dry (D19).
- Keep the pace near the target length of a run (D14).

---

## Sync after decisions

These docs need updates once the questions are settled:

- [cards/character.md](cards/character.md): tiers, level up details. The skill list, growth, and gear limit are synced
- [cards/item.md](cards/item.md): tier wording, level rolls, drops, combat skill
- [production.md](production.md): tier wording, old quality formulas, starter caps
- [cards/event.md](cards/event.md): raid levels
- [cards/location.md](cards/location.md): location level, skill bonus, `?` output, chests
- [effort_upgrade.md](effort_upgrade.md): synced
- [blueprints.md](blueprints.md): what Engineering skill changes
- [gameplay.md](gameplay.md), [gui.md](gui.md), and [`SPEC.md`](../SPEC.md): summaries and presentation
