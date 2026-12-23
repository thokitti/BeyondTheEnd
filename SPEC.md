# Beyond the End — Design Spec (working)

Short working summary. **Expanded design lives in [`design/`](design/)** — start at [`design/overview.md`](design/overview.md).  
`Old/` is archived ChatGPT brainstorming (~2 years old) — **reference only, not canon**.

---

## 1. One-liner & pillars

**One-liner:** Rebuild after the collapse by placing the right cards next to each other.

**Pillars (non-negotiable for v1 thinking):**

1. **Adjacency is the game** — The table *is* the colony. Who sits next to whom is the main puzzle: sources, output seats, storage, and colonists around a producer, not just “play a card for an effect.”
2. **Turn-based decisions** — One activation per card per round; production resolves at round end if the card was not activated. (Older “real-time but calm” notes are superseded.)
3. **Colony rebuild** — Start small; expand the playable area and capability over time.
4. **Cards as systems** — Colonists and locations on the mat; gear inside colonists; bulk goods as stacks and storage — [`design/logistics.md`](design/logistics.md).
5. **Strategic, not twitchy** — Scarce named colonists and layout, not clocks, APM, or faceless armies.
6. **Scavenge world** — Cards are scarce finds. No traditional build menu; blueprints must be researched or assembled — [`design/technology.md`](design/technology.md).

---

## 2. Player fantasy & win / lose

**You are** a survivor-leader after a civilization-ending asteroid impact. Humanity is mostly gone; factions and ruins remain. You grow an outpost into something that can endure — or claim a larger fate.

**Direction (not a full story bible):**

- Story surfaces through cards (intro sequence + unlocks tied to play). The ten intro cards stay as written.
- This card game is chapter one of a shared IP — [design/ip.md](design/ip.md). Later titles are out of scope here.
- Long game: keep building, expanding, optimizing; research and unlocks; tribe toward ~20–40. Scavenge world: cards stay scarce.
- Multiple endings as **peer** goal shapes (force, diplomatic, tech, exploration, endure/rebuild, and departure on the boat). The boat finish does not stand out; one or two quiet easter eggs are enough. Details later.
- Lose when the colony cannot continue (leader downed, critical resources collapsed, or an agreed fail state for a scenario). First-scenario rules stay in §10.

---

## 3. Core loop (one round)

```mermaid
flowchart TD
  startRound[StartRound] --> evaluate[Evaluate board and threats]
  evaluate --> placeOrDraw[Place cards and/or draw explore]
  placeOrDraw --> activate[Activate cards once each optional]
  activate --> resolveCombat[Resolve attacks and defenses]
  resolveCombat --> endRound[End of round]
  endRound --> production[Unactivated production fires]
  production --> world[World or enemy reaction]
  world --> startRound
```

**Player turn priorities each round:**

1. Read the board (adjacency, threats, resource needs).
2. Place new cards into legal cells (when available).
3. Choose which cards to **activate** (attack / special) — at most **once per card per round**.
4. **Fight resolves before production** — attacks/defenses and resulting wounds/downs are locked in first.
5. Then production runs using whoever is still able to work.
6. World/enemy step (if any remaining) → next round.

**Combat stance:** On the same board (no separate battle screen). Outcome mixes player choices, card strength, and light randomness.

**Why order matters:** A worker hurt or downed this round can give **reduced (or zero) staffing** when production resolves — and because producers need workers (and shared staff can bridge two buildings), that can **throttle or fully block a chain** until they recover or someone else is placed. Raids are not just HP damage; they are production sabotage.

---

## 4. Play space

- **Grid** where cards occupy cells; the active area starts small and can expand (colony growth).
- **Adjacency is the trick:** buildings and roles only fully work when the right neighbors are present. Defenses and bonuses can also depend on neighbors.
- **Seats:** **4** orthogonal worker seats; **8** resource in/out seats. Bulk stacks max **5**. Detail: [`design/logistics.md`](design/logistics.md).
- **Board verbs:** produce / craft = adjacent + idle; explore = adjacent + activate; melee = adjacent; ranged = over multiple fields. Detail: [`design/gameplay.md`](design/gameplay.md#board-verbs).
- **Leader capacity:** The leader colonist (or leadership) limits how many cards can be meaningfully active / how large the outpost can run — exact numbers TBD.
- Play area presentation intent: minimal “felt mat” with a clear border for the active zone (see Presentation).

Not in this doc: cell sizes, balance tables, full expansion costs.

---

## 5. Card taxonomy (MVP)

Only types needed to express the loop later. Everything else is cut or deferred.

| Type | Role on the board | Frame stands out by |
|------|-------------------|---------------------|
| **Character** | Named person. **Colonist** is a status. Staff by adjacency; fight when activated. **Leader** tag = identity / capacity / lose anchor. Loadout: 1 melee + 1 ranged + 2 tools + 4 wear. | Olive body on the shared frame; portrait window |
| **Location** | Sites, buildings, storage; producers that need the right neighbors to run; can be defended. Storage opens and holds cards. | Brown body; recipe face |
| **Item** | Portable gear. Equipped inside a Character. Damage from weapons; commit = activate, resolve = auto by range. | Teal / cobalt body; object plate |
| **Event / Action** | One-shot or timed effects; pressure and opportunities. Explore adjacent to resolve. | Rust-red body; temporary beat |
| **Blueprint** *(working)* | Scarce plans. Research / assemble into Locations, recipes, enhancements, or story — [`design/technology.md`](design/technology.md). | Khaki body; plan face |
| **Story** | Intro + lore. Not board adjacency. | Narrative A3 card; not a mat frame |

Shared mat chrome: **name on top**; one master frame; type currently from painted body color. Every play card has one quality: Crude, Plain, Good, Superior, or Pristine. Quality reads from wear, corner metal, and paper. Papers sit under punched frames. Bulk goods are mat cards; type vs Item still open. Full table: [`design/overview.md`](design/overview.md#card-types-mvp). Frame inherit: [`design/gui.md`](design/gui.md#frame-inherit).

Canon: [`design/cards/colonist.md`](design/cards/colonist.md), [`design/production.md`](design/production.md).

**Per-card actions (working rules):**

- **Attack** — Activate to strike an enemy card on the board. Melee adjacent; ranged over multiple fields.
- **Explore** — Activate adjacent to an unknown Event or Location.
- **Defense** — Always available; triggers when the card is attacked.
- **Production** — Fires automatically at round end **if** the card was not activated that round. Stand next to the building to craft / produce.

**Deferred card ideas (not MVP):** Terrain/location deck as a full system, hidden double-sided reveals as a core loop, deep faction identity kits, collectible story-set fusion (3-card story unlocks), upgrade layers that rewrite card art.

---

## 6. Turn / combat stance (locked for now)

**Turn-based** is the working default — matching the explicit lean in the Cultist Simulator design chat (`I'm thinking turnbased`) and the round activation/production rules above.

Older summary docs that say “real-time strategy / real-time combat” are treated as outdated unless we reopen this question deliberately.

Hybrid (paused real-time) stays on the Open questions list only as a *possible revisit*, not the current design.

---

## 7. Resources & production (MVP)

Canon detail: [`design/production.md`](design/production.md).

### Three forms: Local / Bulk / Item

| Category | How it moves | Where you see it | Canon examples |
|----------|--------------|------------------|--------------|
| **Local** | Adjacency only | Links between neighbors | Raw Power |
| **Bulk goods** | Stacks, carts, storage | Mat seats + optional HUD totals | Food, Metal, Fabric, Power Cells |
| **Item** | Equipped on a colonist | Loadout slots | Weapons, tools, wear |

**Design intent:** Local forces layout; bulk cards stack to 5 and store in Granary / locker / fridge; Items are chosen objects. Buildings are Location cards you assemble. Chains = adjacency, not belts. Nested pastures = later — see [`design/production.md`](design/production.md), [`design/logistics.md`](design/logistics.md).

### Adjacency recipe (the core production idea)

A production building can require neighbors to function (or to function at full rate). Typical triangle:

| Need | What sits adjacent | Example |
|------|--------------------|---------|
| **Source** | Card that supplies input | Mine, scrap pile, farm, wreck |
| **Colonist** | Person staffing the building | Colonist adjacent to the producer |
| **Output seat** | Chosen of 8 resource seats; stack max 5 | Storage, cart pickup, next bench |

**Why the output seat exists — the “four workers on a mine” problem:**  
You can staff a Mine hard — but without a free output seat, storage, or cart, production has nowhere to land. Extra workers without a dump don’t help. That forces spatial tradeoffs: seats spent on workers are seats not spent on crates, a cart, or the next building.

**Shared staffing:**  
If a character sits adjacent to **two** production buildings, they can provide worker production to **both**. One well-placed person bridging two buildings is a deliberate power move — and a single-point vulnerability if they are hurt or downed.

**Wounded / downed workers (after fight, before production):**

- **Hurt** → may contribute only partial staffing that round (reduced rate).
- **Downed** (or removed) → counts as **no worker** for adjacent recipes that round.
- If they were the only bridge or the only staff on a critical node, the **entire chain can stall** (e.g. mine still has input + output seats, but nobody able to work → no Metal → workshop starves next).

Working implications (still light on numbers):

- More workers on seats can raise throughput **up to a cap**, but only while input stacks + output space allow it — and only counting workers still fit to work after combat.
- Full output seat / storage → no new bulk that round (Local may still flow to an adjacent consumer).
- Missing / downed worker → idle or crawl; missing source → nothing to process.
- Soft vs hard failure when a recipe piece is missing remains TBD; wounded = partial is the leaning default.

The board is a **spatial production graph**: rearrange to open or choke chains; killing a bridging worker or filling the only output seat hurts more than “lose 3 Metal.”

**Example chains:**
- Mine + workers + cart/Granary → **Metal** stacks / storage.
- Generator adjacent to Workshop → **raw power** (local only); pack → **Power Cells**.
- Metal + worker + Workshop → Items / later Parts.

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

**Implications:** Prototype and early playable target the browser. Desktop packaging (e.g. Electron/Tauri) is optional later — not required to validate adjacency. Game rules (board, recipes, turns) should stay engine-agnostic enough that a future rewrite is painful for rendering/UI, not for core logic.

**Tech demo:** [`demo/`](demo/) — Vite + TypeScript + Three.js. Current slice: 3D felt-mat + one card dummy with mouse pick up / free-place drop (no grid or game rules yet).

---

## 10. Open questions → working answers

Revisited against the locked design. Defaults below are **working decisions** for the first playable; revisit only on purpose.

### Resolved (working)

| Question | Working answer |
|----------|----------------|
| **Win / lose (first scenario)** | **Lose:** **leader** colonist downed, or Food at 0 at end of round for **2** consecutive rounds. **Win:** survive **N** rounds *or* complete one target recipe/building (e.g. “Workshop online”). Exact N tuned in playtest. |
| **Colonist parameters** | **Six:** Melee, Ranged, Defence ∥ Farming, Crafting, Labor. **HP** and **damage** outside that set — damage mainly from equipped Items, scaled by Melee/Ranged. Leader adds **capacity** (not a seventh param). |
| **Exploration / new cards** | Spatial lean: stand adjacent to an Event or Location and activate. Finds are scarce. A small deck / draft pile can still stub MVP. No shop. |
| **Combat randomness** | **Light** — deterministic base (attack vs defense), small variance or crit chance so skill/layout still dominate. Not a dice-fest. |
| **Adjacency shape** | **Workers / staffing / explore / melee:** 4 orthogonal. **Resource in/out:** 8 seats including diagonals. |
| **Output full** | If the chosen output seat is at stack **5**, production **does not add** that round. No silent overflow. |
| **Worker scaling** | Each fit adjacent worker adds staffing up to a **per-building cap** (start at **2**). Shared worker counts toward **each** adjacent building’s cap. |
| **Missing recipe piece** | **Hard stop** if inputs missing or output seat / storage full. **Crawl or zero** if no fit worker. **Hurt worker** = partial staffing (see below). |
| **Hurt / recovery** | **Wounded ≈ half staffing.** **Downed = 0.** Recovery: **start of next round** if still on board and not downed (no extra action for MVP). |
| **Naming** | Keep **Local**. Bulk goods are stackable cards; HUD may show totals. |
| **MVP goods list** | **Local:** Raw Power. **Bulk:** Food, Metal, Fabric, Power Cells. Add Parts only if a second chain needs it. |
| **Local hop / relays** | **Direct neighbors only** for MVP. No cable/relay chaining yet. |
| **Terrain / location cards** | **Not MVP** — deferred. |
| **Hybrid / real-time** | **Closed.** Stay turn-based. |
| **First shareable build** | **Browser only.** No Electron/Tauri until the loop is proven. |
| **Platform** | Browser first; desktop wrap optional later. Old “PC/Unity first” notes superseded by §9. |

### Still open (need playtest or a later call)

- Exact **N** for survive-win, and whether win is survive **or** landmark building (or both as alternate goals).
- Whether **Food-0 lose** should be 1 round or 2 (leaning 2 so one raid isn’t an instant game over).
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
| Turn-based lean + round activation rules | `Old/cultist-simulator-overview/` |
| Card types / production / weapons / story | other folders under `Old/` as needed |

---

*Last updated: stacks, 4/8 seats, storage, carts (`design/logistics.md`); intro cards unchanged.*
