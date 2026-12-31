# Beyond the End — Design Spec (working)

Short working summary. **Expanded design lives in [`design/`](design/)** — start at [`design/overview.md`](design/overview.md).  
`Old/` is archived ChatGPT brainstorming (~2 years old) — **reference only, not canon**.

---

## 1. One-liner & pillars

**One-liner:** Rebuild after the collapse by placing the right cards next to each other.

**Pillars (non-negotiable for v1 thinking):**

1. **Adjacency is the game** — The table *is* the colony. Who sits next to whom is the main puzzle: sources, output seats, storage, and characters around a producer, not just “play a card for an effect.”
2. **Realtime decisions** — The clock runs; people work, fight, and explore over time. Pause is available. Pace stays calm.
3. **Colony rebuild** — Start small; expand the playable area and capability over time.
4. **Cards as systems** — Characters, locations, and Items on the mat; equipped gear can nest in a character; Field and Pasture hold nested production cards; bulk goods as stacks and storage — [`design/logistics.md`](design/logistics.md).
5. **Strategic colony play** — Scarce named characters and layout. Pace stays calm; click speed is not the skill.
6. **Scavenge world** — Cards are scarce finds. No traditional build menu; blueprints must be engineered — [`design/blueprints.md`](design/blueprints.md).

---

## 2. Player fantasy & win / lose

**You are** a survivor-leader after a civilization-ending asteroid impact. Humanity is mostly gone; factions and ruins remain. You grow an outpost into something that can endure — or claim a larger fate.

**Direction (not a full story bible):**

- Story surfaces through cards (intro sequence + unlocks tied to play). The ten intro cards stay as written.
- This card game is chapter one of a shared IP — [design/ip.md](design/ip.md). Later titles are out of scope here.
- Long game: keep building, expanding, optimizing; engineering and unlocks; tribe toward ~20–40. Scavenge world: cards stay scarce.
- Multiple endings as **peer** goal shapes (force, diplomatic, tech, exploration, endure/rebuild, and departure on the boat). The boat finish does not stand out; one or two quiet easter eggs are enough. Details later.
- Lose when the colony cannot continue (leader downed, critical resources collapsed, or an agreed fail state for a scenario). First-scenario rules stay in §10.

---

## 3. Core loop (clock running)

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

**Player priorities while time runs:**

1. Read the board (adjacency, threats, stocks, timers).
2. Place new cards into legal cells (when available).
3. Assign people: work a seat, or **order** attack / explore / special.
4. **Wounds apply as they land** and immediately cut staffing.
5. Staffed Locations keep producing while their workers stay fit and free.
6. World pressure (raids, hunger, fridge power) advances on the same clock.

**Combat stance:** On the same board (no separate battle screen). Outcome mixes player orders, card strength, and light randomness. Strikes use a cooldown.

**Why jobs matter:** A worker hurt or pulled to the wall gives **reduced (or zero) staffing** for as long as they are down or gone — and because producers need workers (and shared staff can bridge two buildings), that can **throttle or fully block a chain** until they recover or someone else is placed. Raids are not just HP damage; they are production sabotage.

**Pause:** stops the clock so the board can be read and assignments changed. Resume continues from the same state.

---

## 4. Play space

- **Grid** where cards occupy cells; the active area starts small and can expand (colony growth).
- **Adjacency is the trick:** buildings and roles only fully work when the right neighbors are present. Defenses and bonuses can also depend on neighbors.
- **Seats:** **4** orthogonal worker seats; **8** resource in/out seats. Bulk stack cap starts at **3**, up to **6**. Detail: [`design/logistics.md`](design/logistics.md).
- **Board verbs:** produce / craft = adjacent + free to work; explore = adjacent until the timer finishes (leave = reset); engineer a blueprint; melee = adjacent; ranged = over multiple fields. Detail: [`design/gameplay.md`](design/gameplay.md#board-verbs).
- **Leader capacity:** The leader character (or leadership) limits how many cards can be meaningfully active / how large the outpost can run — exact numbers TBD.
- Play area presentation intent: minimal “felt mat” with a clear border for the active zone (see Presentation).

Not in this doc: cell sizes, balance tables, full expansion costs.

---

## 5. Card taxonomy (MVP)

Only types needed to express the loop later. Everything else is cut or deferred.

| Type | Role on the board | Frame stands out by |
|------|-------------------|---------------------|
| **Character** | Named person. **Leader** is a tag. Staff by adjacency; fight when ordered. **Leader** tag = identity / capacity / lose anchor. Each person has a **hunger bar**. Loadout: nine kit slots — Medkit, Helmet, Rations, Tool, Armor, Backpack, Melee, Ranged, Ammo. | Olive body on the shared frame; portrait window |
| **Location** | Sites, buildings, storage; producers that need the right neighbors to run; can be defended. Storage opens and holds cards. Field and Pasture hold up to 9 nested production cards — [`design/cards/location.md`](design/cards/location.md#nested). | Brown body; recipe face |
| **Item** | Portable gear and consumables. Equipped inside a Character. Consumables: food, healing, and ammunition — [`design/cards/item.md`](design/cards/item.md#consumables). Damage from weapons; commit = order strike, resolve = auto by range, then cooldown. | Yellow body; object plate |
| **Event / Action** | One-shot or timed effects; pressure and opportunities. Explore adjacent; stay until the timer finishes. | Rust-red body; temporary beat |
| **Blueprint** *(working)* | Scarce plans. Engineer into a new Item or Location card — [`design/blueprints.md`](design/blueprints.md). | Blue body; plan face |
| **Story** | Intro + lore. Not board adjacency. | Narrative A3 card; not a mat frame |

Shared mat chrome: **name on top**; one master frame; type currently from painted body color. Every play card has one quality: Crude, Plain, Good, Superior, or Pristine. Quality reads from wear, corner metal, and paper. Papers sit under punched frames. Bulk goods are mat cards; type vs Item still open. Full table: [`design/overview.md`](design/overview.md#card-types-mvp). Frame inherit: [`design/gui.md`](design/gui.md#frame-inherit).

Canon: [`design/cards/character.md`](design/cards/character.md), [`design/production.md`](design/production.md).

**Per-card actions (working rules):**

- **Attack** — Order a strike on an enemy card on the board. Melee adjacent; ranged over multiple fields. Cooldown between hits.
- **Explore** — Stand adjacent to an unknown Event or Location until the timer finishes. Leaving resets the timer.
- **Engineer** — Finish a blueprint. Occupies the person for a duration.
- **Defense** — Always available; triggers when the card is attacked.
- **Production** — Runs while a fit worker is on a seat and free to work. Stand next to the building to craft / produce.

**Deferred card ideas (not MVP):** Terrain/location deck as a full system, hidden double-sided reveals as a core loop, deep faction identity kits, collectible story-set fusion (3-card story unlocks), upgrade layers that rewrite card art.

---

## 6. Clock / combat stance (locked for now)

**Realtime** is the working default. The clock runs; people work, fight, and explore over time. **Space** toggles **pause**. Play and pause are the only clock speeds. Raids and alerts leave the clock running. Pace stays calm: layout and scarce people. Click speed is not the skill. Clock detail: [`design/clock.md`](design/clock.md).

Older “real-time but calm” notes match this direction. Earlier turn-based round notes are archived.

Auto-defend vs order-only fight stays **open** — [`design/gameplay.md`](design/gameplay.md#open--tune).

---

## 7. Resources & production (MVP)

Canon detail: [`design/production.md`](design/production.md).

### Three forms: Local / Bulk / Item

| Category | How it moves | Where you see it | Canon examples |
|----------|--------------|------------------|--------------|
| **Local** | Adjacency only | Links between neighbors | Raw Power |
| **Bulk goods** | Stacks, carts, storage | Mat seats + optional HUD totals | Meat, Wood, Plank, Iron ore, Iron bar, Fabric, Power Cells. **Food** is the resource group. Food-group cards also carry **feed value** and a **rot timer** |
| **Item** | On the mat, in hand, in a stack, or equipped in a character slot; some Locations later | Board tile, haul stack, or nine kit slots, plus consumables | Kit slots: Medkit, Helmet, Rations, Tool, Armor, Backpack, Melee, Ranged, Ammo. Consumables: Food-group cards, Healing, Ammunition |
| **Nested farm cards** | Crop and animal cards inside Field or Pasture | Open the building, up to 9 slots | Crops set Field output. Animals set Pasture output and can breed |

**Design intent:** Local forces layout; bulk cards stack from 3 up to 6 and store in Granary / locker / fridge; Items are chosen objects. Buildings are Location cards you engineer. Chains = adjacency, not belts. Farming is **Field** and **Pasture**, each with up to **9** nested production cards. Pasture needs adjacent animal food; matching animal pairs can breed — [`design/cards/location.md`](design/cards/location.md#nested), [`design/production.md`](design/production.md), [`design/logistics.md`](design/logistics.md).

### Adjacency recipe (the core production idea)

A production building can require neighbors to function (or to function at full rate). Typical triangle:

| Need | What sits adjacent | Example |
|------|--------------------|---------|
| **Source** | Card that supplies input | Mine, scrap pile, farm, wreck |
| **Character** | Person staffing the building | Character adjacent to the producer |
| **Output seat** | Chosen of 8 resource seats; current stack cap | Storage, cart pickup, next bench |

**Why the output seat exists — the “four workers on a mine” problem:**  
You can staff a Mine hard — but without a free output seat, storage, or cart, production has nowhere to land. Extra workers without a dump don’t help. That forces spatial tradeoffs: seats spent on workers are seats not spent on crates, a cart, or the next building.

**Shared staffing:**  
If a character sits adjacent to **two** production buildings, they can provide worker production to **both**. One well-placed person bridging two buildings is a deliberate power move — and a single-point vulnerability if they are hurt or downed.

**Wounded / downed workers (after fight, before production):**

- **Hurt** → may contribute only partial staffing while wounded (reduced rate).
- **Downed** (or removed) → counts as **no worker** for adjacent recipes while down.
- If they were the only bridge or the only staff on a critical node, the **entire chain can stall** (e.g. mine still has input + output seats, but nobody able to work → no Iron bar → workshop starves next).

Working implications (still light on numbers):

- More workers on seats can raise throughput **up to a cap**, but only while input stacks + output space allow it — and only counting workers still fit to work after combat.
- Full output seat / storage → no new bulk until space opens (Local may still flow to an adjacent consumer).
- Missing / downed worker → idle or crawl; missing source → nothing to process.
- Soft vs hard failure when a recipe piece is missing remains TBD; wounded = partial is the leaning default.

The board is a **spatial production graph**: rearrange to open or choke chains; killing a bridging worker or filling the only output seat hurts more than “lose 3 Iron bar.”

**Example chains:**
- Mine + workers → **Iron ore**. Smelter + Iron ore → **Iron bar** stacks / storage.
- Forest + workers → **Wood**. Sawmill + Wood → **Plank**. Hunt or Pasture → **Meat**.
- Generator adjacent to Workshop → **raw power** (local only); pack → **Power Cells**.
- Iron bar + worker + Workshop → Items / later Parts.
- Field + crop cards inside + workers → the planted resources.
- Pasture + animal cards inside + adjacent animal food + workers → animal yield; matching pairs can breed.

Micromanagement after setup should stay about **layout and protection**, not clicking every resource tick.

Defer: Factorio-scale belts/logistics, battery micromanagement for every weapon, full weapon/procedural legendary lists. Keep adjacency recipes; do not simulate conveyor micromanagement.

---

## 8. Presentation intent

- Feel of a **tabletop / felt mat**, not a busy RTS HUD.
- **Name on top.** Shared mat frame; type currently from painted body color; short rules text. Every play card shows one quality: Crude, Plain, Good, Superior, or Pristine. Quality reads from wear and corner metal.
- Art direction: post-apocalyptic, readable at card size; AI-assisted art is fine as an *intent*, not an asset pipeline commitment.
- Intro story cards are **narrative framing**, not the play board itself.

No wireframes or asset lists in this phase.

---

## 9. Tech stack

**Working choice:** **TypeScript + Three.js** (code-first, web).

| Layer | Choice | Why |
|-------|--------|-----|
| Language | TypeScript | Strong tooling; rules code stays clear |
| 3D | Three.js | Most popular code-first 3D lib — better docs/examples/AI help than niche engines |
| Not chosen | Babylon.js | More “engine-like,” smaller ecosystem — revisit only if we miss batteries Three doesn’t give |
| Not chosen (for now) | Unity / Godot | Valid ship paths later; not the current code-first web stack |

**Implications:** Prototype and early playable target the browser. Desktop packaging (e.g. Electron/Tauri) is optional later — not required to validate adjacency. Game rules (board, recipes, clock) should stay engine-agnostic enough that a future rewrite is painful for rendering/UI, not for core logic.

**Tech demo:** [`demo/`](demo/) — Vite + TypeScript + Three.js. Current slice: 3D felt-mat + one card dummy with mouse pick up / free-place drop (no grid or game rules yet).

---

## 10. Open questions → working answers

Revisited against the locked design. Defaults below are **working decisions** for the first playable; revisit only on purpose.

### Resolved (working)

| Question | Working answer |
|----------|----------------|
| **Win / lose (first scenario)** | **Lose:** **leader** character downed, or Food at 0 for a grace duration. **Win:** survive a duration **T** *or* complete one target recipe/building (e.g. “Workshop online”). Exact times tuned in playtest. |
| **Character parameters** | Six groups with three skills each, growing from use without a cap. Score = group + skill. Level limits which items a person can equip. Detail: [`design/skills.md`](design/skills.md). **HP**, **damage**, and **hunger** outside that set — hunger is a per-person bar that drains on the realtime clock; damage mainly from equipped Items, with skill deciding how reliably a hit lands. Leader adds **capacity**. |
| **Exploration / new cards** | Stand adjacent to an Event or Location until the timer finishes. Leaving resets the timer. Finds are scarce. A small deck / draft pile can still stub MVP. No shop. |
| **Combat randomness** | **Light** — deterministic base (attack vs defense), small variance or crit chance so skill/layout still dominate. Not a dice-fest. |
| **Adjacency shape** | **Workers / staffing / explore / melee:** 4 orthogonal. **Resource in/out:** 8 seats including diagonals. |
| **Output full** | If the chosen output seat is at the current stack cap (start **3**, up to **6**), production **does not add** until space opens. No silent overflow. |
| **Worker scaling** | Each fit adjacent worker adds staffing up to a **per-building cap** (start at **2**). Shared worker counts toward **each** adjacent building’s cap. |
| **Missing recipe piece** | **Hard stop** if inputs missing or output seat / storage full. **Crawl or zero** if no fit worker. **Hurt worker** = partial staffing (see below). |
| **Hurt / recovery** | **Wounded ≈ half staffing.** **Downed = 0.** Recovery: after a short rest duration if still on board and not downed (no extra action for MVP). Exact time open. Healing cards restore HP by **heal value** after **apply time**, and they do not rot. |
| **Naming** | Keep **Local**. Bulk goods are stackable cards; HUD may show totals. |
| **MVP goods list** | **Local:** Raw Power. **Food** is the resource group. **Bulk cards:** Meat, Wood, Plank, Iron ore, Iron bar, Fabric, Power Cells. Food-group cards have feed value and a rot timer. Mine mining yields Iron ore; Smelter makes Iron bar. Forest chop lumber yields Wood. Sawmill makes Plank. Forest and Mine also have occasional scavenge. |
| **Local hop / relays** | **Direct neighbors only** for MVP. No cable/relay chaining yet. |
| **Terrain / location cards** | **Not MVP** — deferred. |
| **Hybrid / real-time** | **Closed.** Realtime with pause. |
| **First shareable build** | **Browser only.** No Electron/Tauri until the loop is proven. |
| **Platform** | Browser first; desktop wrap optional later. Old “PC/Unity first” notes superseded by §9. |

### Still open (need playtest or a later call)

- Exact **N** for survive-win, and whether win is survive **or** landmark building (or both as alternate goals).
- **Food-0 lose** grace duration (leaning long enough that one raid isn’t an instant game over).
- Hunger drain rate, meal source (Rations / colony Food / both), and low / empty hunger effects.
- Consumable catalogs, healing parameters, and ammunition rules — [`design/cards/item.md`](design/cards/item.md#consumables).
- Clock later in [`design/clock.md`](design/clock.md#later): Continue, day / night, skills and wounds, cart haul overlay. Strike cooldown, auto-defend vs order-only.
- Building **worker cap** 2 vs 3 once numbers feel flat or swingy.
- Whether wounded is strictly **50%** or a discrete “−1 staffing” step.
- Crit/variance **numbers** for combat (keep light; tune later).
- When/if **Parts** or relay cables enter after the first prototype.

---

## 11. Out of scope for v1 (hard cut list)

Do not pull these into the design until the core loop is proven:

- Full faction bible and myth kits (e.g. Norse/viking-troll branch)
- Procedural legendary weapon naming / affix factories
- PVP
- Analytics / telemetry backends
- Deep logistics simulation (belts, continuous flow) — stacks, storage, and driven carts stay; conveyor-sim does not
- Full story arc collectible fusion systems
- Full playable prototype / game rules in code (tech demo pick/drop only for now)
- Switching to Unity/Godot/Babylon unless Three clearly fails us

---

## Source map (optional reading)

Useful `Old/` material when revisiting a section — still not canon:

| Topic | Archive |
|-------|---------|
| Broad old summary | `Old/game-design-summary/` |
| Concept in Norwegian | `Old/oppsummering-av-spillkonseptet/` |
| Older turn-based lean (superseded) | `Old/cultist-simulator-overview/` |
| Older real-time-but-calm notes | `Old/game-design-summary/` |
| Card types / production / weapons / story | other folders under `Old/` as needed |

---

*Last updated: weapon rules, named weapons, and consumables live in `design/cards/item.md`.*
