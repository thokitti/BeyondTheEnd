# Gameplay

Parent: [overview.md](overview.md)

How a session plays: board, clock, combat, production, win/lose.  
Card specifics live under [cards/](cards/).

---

## Player fantasy

Survivor-leader after an asteroid collapse. Grow an outpost through card placement and adjacency. **Named characters** are scarce — relationship with each inhabitant matters (RimWorld-shaped). Story via cards over time. This is a **scavenge world**: useful cards stay few — [blueprints.md](blueprints.md).

**Introduction:** ten narrative [story cards](cards/story.md) (2034 Discovery → ~2063 New Dawn) before the board — not part of adjacency play. Keep that sequence as written.

**Long game (direction, not MVP):** keep building, expanding, optimizing; engineering and unlocks; tribe toward **~20–40**. Multiple peer endings — [ip.md](ip.md). The boat / departure finish is one of those, not the featured path.

---

## What is a card?

| On the mat / nested | Not a board card |
|---------------------|------------------|
| [Characters](cards/character.md) — people you place | **Local** flows (e.g. Raw Power) — neighbors only |
| [Locations](cards/location.md) — sites, buildings, **storage**; Field and Pasture hold nested production cards | HUD **totals** of bulk goods (optional read) |
| [Items](cards/item.md) — gear and consumables. An Item can sit on the mat, in hand, or in a stack; equipped kit nests in a character slot. [Consumables](cards/item.md#consumables) are the spent-by-use Item branch | |
| Crop and animal cards **inside** Field or Pasture, up to 9 — [cards/location.md](cards/location.md#nested) | |
| Events / threats as designed | |
| [Blueprints](blueprints.md) — plans in hand until engineered | |
| **Bulk goods** — Meat, Wood, Plank, Iron ore, Iron bar, Fabric, Cells, … stack cap starts at 3, up to 6; storage holds more. **Food** is the resource group. Food-group cards also carry feed value and a rot timer | |
| Cart / pickup — transporter when a person stands beside it | |

**Rule of thumb:** place / fight / choose-which / stack-or-store → card. Local flow → neighbor link. Assembly lines = **adjacent card chains**. Detail: [production.md](production.md), [logistics.md](logistics.md).

---

## Play space

- **Grid.** Workers / staffing / explore / melee: **4** orthogonal seats. Resource in/out: **8** seats including diagonals — [logistics.md](logistics.md).
- Active area starts small; expands with colony growth.
- Felt-mat presentation — see [gui.md](gui.md).
- Same board for economy and combat (no separate battle screen).

### Board verbs

| Act | Spatial rule | Time cost |
|-----|----------------|-----------|
| **Produce / craft / work** a known Location | Worker on a **4**-seat, free to work | Consume / output on **8** resource seats as the work cycle completes |
| **Explore** an unknown Event or Location | Adjacent; stay until the timer finishes | Timed job; leaving **resets** the timer; that person does not produce while exploring |
| **Engineer** a blueprint | Adjacent to the work (lean) | Occupies the person for a duration; farm can idle |
| **Melee** | Adjacent to the target, order strike | Fight; person leaves work while fighting |
| **Ranged** | Over **multiple fields**, order strike | Fight; exact reach open |

Crafting and production are the same spatial act: stand next to the building, produce the result. Ranged is the combat exception to adjacency.

A person holds **one job** at a time: work, fight, explore, or engineer a plan. Moving them is the assignment.

Self-actions such as eating, healing, and reloading put their timer ring on the **character**. Production puts its ring on the neighboring Location. Those two rings can run at the same time.

Explore stays **on the grid**. The destination is a Location or Event card. A character stands adjacent until the timer hits zero, then the reward lands.

---

## Clock

Play is **realtime**. The mat keeps running while you place, open cards, and give orders. Detail: [clock.md](clock.md).

- **Calm pace.** Strategy is layout and scarce people. Click speed is not the skill.
- **Space** toggles **pause**. Pause stops the clock so you can read the board, open a card, or change assignments. Resume continues from the same state. Cards move freely while paused.
- Play and pause are the only clock speeds. Raids and alerts leave the clock running.
- The HUD shows play / pause and a colony clock: **Day 1 Hour 1**, on a **24-hour** day. **1 real minute = 1 colony hour** — [clock.md](clock.md#colony-clock). Day / night comes later.
- Production, recovery, explore, blueprint labor, carts, and world pressure use **durations**. Exact times are tuned in playtest.
- Producing and harvesting Locations start at a **1 minute** work cycle — [cards/location.md](cards/location.md#work-time). Running jobs show the shared radial overlay on the card picture — [clock.md](clock.md#timed-job-overlay). A stalled work cycle keeps remaining time.

Working picture while the clock runs:

```mermaid
flowchart LR
  clock[Clock running] --> jobs[People on jobs]
  jobs --> produce[Staffed Locations produce]
  jobs --> fight[Ordered fights resolve]
  jobs --> explore[Explore and labor advance]
  produce --> world[World pressure]
  fight --> world
  explore --> world
  world --> clock
```

1. Read board (adjacency, threats, stocks, hand, timers).
2. Place / draw / reassign people.
3. Order attacks, explore, or specials.
4. Wounds apply **as they happen** and immediately cut staffing.
5. Staffed Locations keep producing while their workers stay fit and free.
6. World pressure (raids, hunger, fridge power) advances on the same clock.

A worker hurt or pulled to the wall stops or slows the chain **now**. Raids are production sabotage, not a separate battle phase.

---

## Hunger

Each character has a **hunger bar**. Hunger is per person.

- The bar drains while the realtime clock runs. Pause stops the drain.
- A meal refills that person’s bar by the eaten food card’s **feed value**.
- Food-group cards also have a **rot timer**. Rot runs on the same clock. Pause stops it — [cards/item.md](cards/item.md#10-food).
- Colony **Food** stays stock, storage, and the Food-0 lose. Personal **Rations** stay the kit slot — [cards/character.md](cards/character.md#33-hunger), [cards/character.md](cards/character.md#43-rations).
- Hunger drain rate, meal source (Rations, colony Food, or both), and low / empty effects stay open for playtest. Feed values and rot lengths live with the food cards.

World pressure already lists hunger on this clock. The bar is how that pressure shows on each inhabitant.

---

## Hand / staging (working)

A **small hand** (or staging tray) holds cards **not yet committed** to the mat. Not a big CCG grip — working cap **~3–5** (tune).

| Zone | Holds |
|------|--------|
| **Mat** | Active adjacency — characters, Locations, stacks, carts, threats |
| **Hand** | Not yet placed / engineered / equipped |
| **Storage** | Bulk cards inside Granary / locker / fridge |
| **HUD** | Optional totals |
| **Known schematics** *(when blueprints exist)* | Engineered recipes — not hand clutter |

**Typical hand contents:** unfinished blueprint; Item not yet equipped; finished Location not yet placed; newly found character or animal not yet dropped into a Pasture.

### Arrival rules (working lean)

| Find | Where it goes |
|------|----------------|
| **Character** (explore / recruit) | → **Hand** (or “incoming” slot), then place when ready — capacity / Food check before they hit the grid |
| **Blueprint** | → Hand until **engineered**; after finish, spare card may be **sold** |
| **Item** | → Hand or straight into character slot (open) |
| **Crop / animal** | → Hand, then into a Field or Pasture with a free nested slot — [cards/location.md](cards/location.md#nested) |
| **Finished Location** | → Hand or place when a cell is ready |
| Forced story beat | May land **on board** immediately (“they stumble into camp”) |

**Open:** exact hand cap; separate Schematics tray vs hand.

Finds come from explore / scavenge / events. There is no traditional build menu — [blueprints.md](blueprints.md).

---

## Production (adjacency recipes)

Typical producer needs neighbors:

| Need | Neighbor role |
|------|----------------|
| Input stacks | On resource seats set to **In** or **Both** |
| Character | Staffing on a **4** worker seat (shared hinge OK) |
| Output seat / storage | Chosen of the seats set to **Out** or **Both**; current stack cap, or cart into storage |

People are the scarce staffing resource — not anonymous worker tokens.

- **Workers on a mine, output seat full** → nowhere for goods to go.
- **One character between two buildings** → can staff both; fragile if hurt/downed.
- Staffing cap per building: start at **2** (tune later). Four worker seats exist; cap is not automatically 4.
- Full output stack (current cap) or full storage: production **locks**, then resumes immediately when an output position is available.
- Inputs consume at cycle start. A mid-cycle input pull does not affect the current cycle.
- Missing / downed character: crawl or zero; **wounded ≈ half staffing**.
- **Fight / explore** vs **keep working** — same person; raids force hard choices. Pulling someone off a seat stalls that chain for as long as they are gone.

Detail: [logistics.md](logistics.md), [cards/location.md](cards/location.md), [cards/character.md](cards/character.md). Field and Pasture also need their nested cards; Pasture needs adjacent animal food — [cards/location.md](cards/location.md#nested).

### Local vs bulk (summary)

| | Local | Bulk goods |
|---|--------|------------|
| Moves | Adjacency only | Stacks, carts, storage |
| MVP examples | Raw Power | Meat, Wood, Plank, Iron ore, Iron bar, Fabric, Power Cells. Food is the resource group |

No Local relay hop for MVP. Full goods rules: [production.md](production.md). Seats, stacks, storage, carts: [logistics.md](logistics.md).

**Place buildings:** engineer a blueprint, spend bulk goods as asked → put the Location on the grid. Not a catalog build menu — [blueprints.md](blueprints.md).

---

## Combat

- **Commit (player):** order a character to attack; choose target on the board. After a strike, that fighter waits a **cooldown** before the next hit. Cooldown length is open.
- **Resolve (auto):** light randomness on Melee/Ranged/Defence + gear — no aiming minigame.
- **Weapon used:** from loadout by range — adjacent/close → **melee slot**; farther, over multiple fields → **ranged slot** ([cards/character.md](cards/character.md#47-melee)). Ranged shots spend one matching round from an ammo **pack**. The gun holds up to its **Capacity** in loaded shots and starts empty. If a character has a ranged weapon and matching ammo, the character starts a reload when the character ring is free, over the gun’s **Reload** time. The reload ring sits on the character, so neighboring production can keep running — [cards/item.md](cards/item.md#ranged), [cards/item.md](cards/item.md#tables-ranged), [cards/item.md](cards/item.md#12-ammunition). Exact ranged reach still open; lean limited fields, not automatically the whole mat.
- Defence passive when hit; wounds/downs apply **as they land** and immediately cut production.
- Combat numbers are whole numbers. After the formula, any fraction rounds up — [cards/item.md](cards/item.md#combat-rounding).
- Recovery (MVP): wounded recovers after a **short rest duration** if still on board and not downed. Exact time open.
- Healing cards restore HP by **heal value** after **apply time**. They do not rot. Apply time runs on the realtime clock; pause stops it — [cards/item.md](cards/item.md#11-healing).
- Whether defenders auto-engage adjacent hostiles, or wait for a player order, stays **open**. Lean: adjacent threat can pull a free guard into the fight so a raid is readable without click-spam.

**Params vs vitals:** fight uses Melee, Ranged, Defence. Work skills are under revision; **Engineering** is locked as a skill. **HP**, **damage**, and **hunger** sit outside that set — HP = wound pool; hunger = per-person bar; damage mainly from equipped weapon Item × matching param × quality factor — [cards/item.md](cards/item.md#melee), [production.md](production.md#quality-formulas), [cards/character.md](cards/character.md#33-hunger).

Characters are **sibling cards on the board** — never retinue inside the leader. Loadout: nine kit slots — Medkit, Helmet, Rations, Tool, Armor, Backpack, Melee, Ranged, Ammo. See [cards/character.md](cards/character.md), [cards/item.md](cards/item.md).

---

## Win / lose (first scenario, working)

- **Lose:** **leader** character downed, or Food at 0 for a **grace duration** (exact time open).
- **Win:** survive a duration **T** and/or complete a landmark (e.g. Workshop online) — exact T open.

First playable stays on this short rule. Later runs can last much longer: engineering, unlocks, neighbors, and several peer endings. Detail: [ip.md](ip.md). Workshop online is a chapter beat, not the whole IP finish.

---

## Open / tune

- Survive duration **T** and win structure (survive vs landmark vs both).
- Food-0 fail grace length (leaning long enough that one raid is not an instant game over).
- Staffing cap 2 vs 3.
- Wounded = 50% vs −1 staffing step.
- Combat variance numbers; strike cooldown.
- Auto-defend vs order-only fight.
- Clock later: Continue, day / night, skills and wounds, cart haul overlay — [clock.md](clock.md#later).
- Production cycle length starts at **1 minute**; later per-card tune. Explore / labor / recovery durations stay open.
- Hunger drain rate; whether a meal spends Rations, colony Food, or both; low / empty hunger effects.
- Consumable catalogs and parameters — [cards/item.md](cards/item.md#open).
- Field / Pasture catalogs, animal food identity, and offspring chance — [cards/location.md](cards/location.md#open).
- How new characters arrive.
- Work-skill names beside Engineering.
- Quality formula tables.
- Endgame population **~20–40** / expeditions — see [production.md](production.md#later-parked--do-not-block-mvp) and [ip.md](ip.md).
- Farming framework: [cards/location.md](cards/location.md#nested).
- Long-game ending projects (force, diplomatic, tech, exploration, endure, departure) — after the first loop plays.
- Ranged reach in fields; engineer as timed labor; starter known plans vs pure finds.

---

## Related

- Resources & materials: [production.md](production.md)
- Stacks, seats, storage, carts: [logistics.md](logistics.md)
- Blueprints, engineering, scarcity: [blueprints.md](blueprints.md)
- Clock, pause, colony time, timed-job overlay: [clock.md](clock.md)
- UI for stocks and feedback: [gui.md](gui.md)
- Card types: [overview.md](overview.md#card-types-mvp)
- IP, trilogy, peer endings: [ip.md](ip.md)
