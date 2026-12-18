# Beyond the End — Design Spec (working)

Short working summary. **Expanded design lives in [`design/`](design/)** — start at [`design/overview.md`](design/overview.md).  
`Old/` is archived ChatGPT brainstorming (~2 years old) — **reference only, not canon**.

---

## 1. One-liner & pillars

**One-liner:** Rebuild after the collapse by placing the right cards next to each other.

**Pillars (non-negotiable for v1 thinking):**

1. **Adjacency is the game** — The table *is* the colony. Who sits next to whom is the main puzzle: sources, offtakers, and workers around a producer, not just “play a card for an effect.”
2. **Turn-based decisions** — One activation per card per round; production resolves at round end if the card was not activated. (Older “real-time but calm” notes are superseded.)
3. **Colony rebuild** — Start small; expand the playable area and capability over time.
4. **Cards as systems** — Heroes, buildings, workers, gear, and events are the verbs; resources live in UI, not as clutter on the board.
5. **Strategic, not twitchy** — Tension from scarcity and positioning, not from clocks or APM.

---

## 2. Player fantasy & win / lose

**You are** a survivor-leader after a civilization-ending asteroid impact. Humanity is mostly gone; factions and ruins remain. You grow an outpost into something that can endure — or claim a larger fate.

**Direction (not a full story bible):**

- Story surfaces through cards (intro sequence + unlocks tied to play).
- Multiple endings as a *goal shape* (e.g. survival, military dominance, economic strength, discovering something lost like a sealed ark) — details later.
- Lose when the colony cannot continue (hero/core destroyed, critical resources collapsed, or an agreed fail state for a scenario). Exact fail rules TBD under Open questions.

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
- **Hero capacity:** The player’s hero (or leadership) limits how many cards can be meaningfully active / how large the outpost can run — exact numbers TBD.
- Play area presentation intent: minimal “felt mat” with a clear border for the active zone (see Presentation).

Not in this doc: cell sizes, balance tables, full expansion costs, whether adjacency is orthogonal-only or includes diagonals.

---

## 5. Card taxonomy (MVP)

Only types needed to express the loop later. Everything else is cut or deferred.

| Type | Role on the board |
|------|-------------------|
| **Hero** | Player identity; grows; influences capacity / leadership. Starts in play. |
| **Building** | Colony structure; producers that need the right neighbors to run; can be defended. |
| **Unit / Worker** | Staff adjacent production (can contribute to **more than one** neighbor building); also fight or take other roles. |
| **Item** | Gear attached to a hero/unit (simple attach for MVP — no deep procedural affixes). |
| **Event / Action** | One-shot or timed effects; pressure and opportunities. |

**Per-card actions (working rules):**

- **Attack** — Activate to strike an enemy card on the board.
- **Defense** — Always available; triggers when the card is attacked.
- **Production** — Fires automatically at round end **if** the card was not activated that round.

**Deferred card ideas (not MVP):** Terrain/location deck as a full system, hidden double-sided reveals as a core loop, deep faction identity kits, collectible story-set fusion (3-card story unlocks), upgrade layers that rewrite card art.

---

## 6. Turn / combat stance (locked for now)

**Turn-based** is the working default — matching the explicit lean in the Cultist Simulator design chat (`I'm thinking turnbased`) and the round activation/production rules above.

Older summary docs that say “real-time strategy / real-time combat” are treated as outdated unless we reopen this question deliberately.

Hybrid (paused real-time) stays on the Open questions list only as a *possible revisit*, not the current design.

---

## 7. Resources & production (MVP)

### Two categories: Local vs Stockpile

Not everything is a global number in the HUD. Split products by *how they move*:

| Category | How it moves | Where you see it | Examples (names TBD) |
|----------|--------------|------------------|----------------------|
| **Local** | Only via **adjacency** — cannot be banked or shipped across the board | On the cards / links between neighbors (not a global counter) | Raw power, heat, live feed from a cable, “unpacked” ore mid-transfer |
| **Stockpile** | Can be **transported / stored**; caught in the **HUD/GUI** | Colony stock numbers | Power cells, food, scrap, parts, ammo |

**Design intent:** Local goods force layout (generator must sit next to what it feeds). Stockpile goods are the flexible currency you spend from the UI once an offtaker has converted or packed them.

**Example:** A generator produces **raw power** only into adjacent consumers. A battery press adjacent to that generator (worker + offtaker path) turns raw power into **power cells**, which then live in the GUI and can supply distant buildings or gear without adjacency.

MVP stockpile set stays small: Food, Scrap (or Materials), Power cells (or similar), maybe Parts later. Local types stay few so the board doesn’t become an invisible wire simulator.

### Adjacency recipe (the core production idea)

A production building can require neighbors to function (or to function at full rate). Typical triangle:

| Need | What sits adjacent | Example |
|------|--------------------|---------|
| **Source** | Card that supplies input | Mine, scrap pile, farm, wreck |
| **Worker** | Unit staffing the building | Settler adjacent to the producer |
| **Offtaker** | Card that accepts or consumes output | Storage, next chain building, or a consumer |

**Why offtaker exists — the “four workers on a mine” problem:**  
You can ring a Mine with workers and dig hard — but without somewhere for ore to *go*, production has nowhere to land. Extra workers without an offtaker (or with a full one) don’t help; the bottleneck is the dump / next step. That forces spatial tradeoffs: every neighbor cell spent on a fourth worker is a cell *not* spent on storage, a cart, or the next building in the chain.

**Shared staffing:**  
If a character sits adjacent to **two** production buildings, they can provide worker production to **both**. One well-placed person bridging two buildings is a deliberate power move — and a single-point vulnerability if they are hurt or downed.

**Wounded / downed workers (after fight, before production):**

- **Hurt** → may contribute only partial staffing that round (reduced rate).
- **Downed** (or removed) → counts as **no worker** for adjacent recipes that round.
- If they were the only bridge or the only staff on a critical node, the **entire chain can stall** (e.g. mine still has source + offtaker seats, but nobody able to work → no scrap → workshop starves next).

Working implications (still light on numbers):

- More adjacent workers can raise throughput **up to a cap**, but only while source + offtaker capacity allow it — and only counting workers still fit to work after combat.
- Missing offtaker → little or no **stockpile** output (Local may still flow to an adjacent consumer; nothing new appears in the GUI without a pack/store step).
- Missing / downed worker → idle or crawl; missing source → nothing to process.
- Soft vs hard failure when a recipe piece is missing remains TBD; wounded = partial is the leaning default.

The board is a **spatial production graph**: rearrange to open or choke chains; killing a bridging worker or smashing the only offtaker hurts more than “lose 3 scrap.”

**Example chains:**
- Mine + workers + cart/storage → **Scrap** (stockpile in GUI).
- Generator adjacent to Workshop → **raw power** (local only); + battery building/offtaker → **power cells** (stockpile).
- Scrap + worker + Workshop → Parts (stockpile), etc.

Micromanagement after setup should stay about **layout and protection**, not clicking every resource tick.

Defer: Factorio-scale belts/logistics, battery micromanagement for every weapon, full weapon/procedural legendary lists. Keep adjacency recipes; do not simulate conveyor micromanagement.

---

## 8. Presentation intent

- Feel of a **tabletop / felt mat**, not a busy RTS HUD.
- **Frame color** = card type; small subtype icon; name + short rules text.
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
| **Win / lose (first scenario)** | **Lose:** hero downed, or Food at 0 at end of round for **2** consecutive rounds. **Win:** survive **N** rounds *or* complete one target recipe/building (e.g. “Workshop online”). Exact N tuned in playtest. |
| **Hero attributes** | **Drop** Combat/Survival/Leadership/Engineering for MVP. Hero = identity + **capacity** (how much board/staff you can run) + maybe one simple special later. |
| **Exploration / new cards** | **Draw from a small deck** (or fixed draft pile). No map tokens or shop for MVP. |
| **Combat randomness** | **Light** — deterministic base (attack vs defense), small variance or crit chance so skill/layout still dominate. Not a dice-fest. |
| **Adjacency shape** | **Orthogonal only** (4-neighbor). No diagonals for recipes/staffing. |
| **Offtaker full** | Production that needs that offtaker **does not add stockpile** that round (blocked/wasted). No silent global overflow. |
| **Worker scaling** | Each fit adjacent worker adds staffing up to a **per-building cap** (start at **2**). Shared worker counts toward **each** adjacent building’s cap. |
| **Missing recipe piece** | **Hard stop** if source or offtaker missing/full. **Crawl or zero** if no fit worker. **Hurt worker** = partial staffing (see below). |
| **Hurt / recovery** | **Wounded ≈ half staffing.** **Downed = 0.** Recovery: **start of next round** if still on board and not downed (no extra action for MVP). |
| **Naming** | Keep **Local** vs **Stockpile**. |
| **MVP resource list** | **Local:** Raw Power. **Stockpile:** Food, Scrap, Power Cells. Add Parts only if a second chain needs it. |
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
- Deep logistics simulation (belts, paths, continuous flow) — adjacency recipes stay; conveyor-sim does not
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

*Last updated: New game intro sequence (10 A3 story cards).*
