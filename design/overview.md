# Beyond the End — Design Overview

Hub for the game design spec. **This folder is canon for design.**  
[`Old/`](../Old/) is archived ChatGPT brainstorming — reference only.  
[`SPEC.md`](../SPEC.md) is a short working summary; prefer these docs when they diverge, then sync.

**One-liner:** Rebuild after the collapse by placing the right cards next to each other.

---

## Pillars

1. **Adjacency is the game** — sources, output seats, storage, and characters around producers.
2. **Realtime** — the clock runs; people work, fight, and explore over time. Pause is available. Pace stays calm.
3. **Colony rebuild** — start small; grow the playable board.
4. **Cards as systems** — people, places, and Items on the mat; equipped gear can nest in a character; Field and Pasture hold nested production cards; bulk goods stack and store — [logistics.md](logistics.md).
5. **Strategic colony play** — scarce named characters and layout. Pace stays calm; click speed is not the skill.
6. **Scavenge world** — cards are scarce finds. No traditional build menu; blueprints must be engineered — [blueprints.md](blueprints.md).

**Playtest:** text-only cards for now; art is planned, not required — see [gui.md](gui.md#playtest-art-policy).

---

## Document map

| Doc | What it covers |
|-----|----------------|
| [overview.md](overview.md) | This hub — pillars, index, cross-cutting status |
| [gameplay.md](gameplay.md) | Loop, board, combat, production, win/lose |
| [player_drive.md](player_drive.md) | What keeps the player going: quest cards, blueprints and locations as free growth. Discussion, with ten open questions |
| [quest_road.md](quest_road.md) | From the first night to an ending: milestones, routes, choices, chapters, factions, endings. Spoils the secret ending |
| [quest_map.md](quest_map.md) | Diagrams of every quest and how they connect, and the quest list. Spoils the secret ending |
| [review.md](../review.md) | What is ready for a person to test, and the answers that are needed |
| [todo.md](../todo.md) | Things to fix or build |
| [combat.md](combat.md) | Fights on the mat, the Power curve, guns and reach, enemies and raids, going down, turning to ash, tests, review list |
| [clock.md](clock.md) | Realtime clock, Space pause, colony day/hour, timed-job overlay |
| [hunger.md](hunger.md) | Personal hunger, edible items, food value, degradation, Rations, character-face hunger icon |
| [skills.md](skills.md) | Skills, checks, tiers, loot chests, experience, level up. Decisions first, then open questions |
| [character_builder.md](character_builder.md) | Making your own character at the start: questions during the intro, the item they carried, portrait, name |
| [faces.md](faces.md) | The cast: every face and enemy picture, with the tags the game searches |
| [production.md](production.md) | Goods, resource card inventory, quality, chains, finished Locations, later-parked ideas |
| [farming.md](farming.md) | Crops, seeds, animals, Mill, Bakery, and what food is worth. Not built yet |
| [logistics.md](logistics.md) | Stack cap 3→6, 4 worker / 8 resource seats, storage, carts |
| [blueprints.md](blueprints.md) | Scarcity, blueprints, engineering, unlocks, catalog |
| [terrain.md](terrain.md) | The land under the cards: calm start, ground worn by work, day and night |
| [ground.md](ground.md) | Ground that people build: the wood floor, placing it, bonuses for cards on it. Not built yet |
| [gui.md](gui.md) | Menus, HUD, stockpile UI, presentation |
| [frames.md](frames.md) | Play-card frame creation: one-card workflow, size and resolution targets, face space budget, art/rules split, quality climb, type color, XP housing, static plaque, backside, production cutouts |
| [ip.md](ip.md) | Shared IP, frigate, trilogy, and a short list of the endings — intro cards stay as written |
| [cards/character.md](cards/character.md) | Characters (named people; Leader is a tag) |
| [cards/location.md](cards/location.md) | Location inventories by type: External, Production, Nested farm cards, Logistics, Defense |
| [cards/item.md](cards/item.md) | Item inventories by type: melee, ranged, Food, healing, ammunition, bulk. Weapon levels, Power curve, combat rounding, flavor, condition, rarity, drops |
| [cards/item-create.md](cards/item-create.md) | Checklist for adding an Item: design, Sogni art, frame, demo card |
| [cards/event.md](cards/event.md) | Events / actions (in-run) |
| [cards/story.md](cards/story.md) | Story / intro lore (not the play mat) |
| [cards/_structure.md](cards/_structure.md) | Shared layout: intro → TOC → tables → category write-ups |

Inventory docs such as [cards/location.md](cards/location.md), [production.md](production.md#inventory), and [cards/item.md](cards/item.md) keep **tables of cards**, with the card name linked to its **specific segment**. Item types keep separate tables so each type can use its own columns. After the tables, each category has its intro and instructions, then a small segment for each card. Weapon balance lives on [cards/item.md](cards/item.md#melee).

**Tech / prototype:** see [`SPEC.md`](../SPEC.md) § Tech stack and [`demo/`](../demo/).  
**Art / secrets:** local only — [`art/`](../art/README.md), [`secrets/`](../secrets/README.md) (gitignored credentials + raw generations).

---

## Card types (MVP)

Shared mat chrome: **name on top**, so a stack still reads. Mat types share one master frame. Type currently reads from **painted body color**. Every play card has one **quality**: Crude, Plain, Good, Superior, or Pristine. Detail: [production.md](production.md#progression--quality), [gui.md](gui.md#card-chrome-shared).

| Type | Doc | One-line role | Frame stands out by |
|------|-----|---------------|---------------------|
| **Character** | [cards/character.md](cards/character.md) | Named person on the mat. **Leader** is a tag. Staff by adjacency; fight when ordered or attacked. Each person has a hunger bar. | Olive body on the shared frame; portrait window; status mark later |
| **Location** | [cards/location.md](cards/location.md) | Mat cells with recipes — buildings, storage, external/scavenge sites. Field and Pasture hold up to 9 nested production cards. | Brown body; recipe / seat face; reads as a place |
| **Item** | [cards/item.md](cards/item.md) | Portable gear in one of nine kit subcategories, plus consumables including ammunition. Can sit on the mat, in hand, or in a haul stack; nests in the matching Character slot when equipped | Yellow body; object plate; hold / stack / equip |
| **Event / Action** | [cards/event.md](cards/event.md) | Pressure, opportunity, one-shots | Rust-red body; reads as a beat sitting on the board |
| **Blueprint** *(working)* | [blueprints.md](blueprints.md) | Scarce plans; engineer into a new Item or Location card. Uses follow tier. Easy plans work on the board; some need a Workshop | Whitepaper sheet; quality corners; looks unfinished until people finish it |
| **Story** | [cards/story.md](cards/story.md) | Intro + lore beats; **not** board adjacency | Narrative card: A3 layout; not a mat frame |

**Bulk goods** (Meat, Wood, Plank, Iron ore, Iron bar, Fabric, Power Cells) are already mat cards. **Food** is the resource group for edible cards such as Meat. Whether bulk goods stay their own type or fold into **Item** is still open. Either way they need a stack-readable name band. Food-group cards also carry **feed value** and a **rot timer** — [cards/item.md](cards/item.md#10-food), [production.md](production.md#inventory).

**Intro:** ten story cards (Discovery → New Dawn) live in [cards/story.md](cards/story.md). Leave that sequence as written.

**IP / long game:** shared fiction, frigate, and trilogy — [ip.md](ip.md). Story, factions, and endings — [quest_road.md](quest_road.md). First playable still uses the short win/lose in [gameplay.md](gameplay.md).

Deferred (not MVP systems): deep faction kits, broad named-item catalogs, rarity, procedural legendaries, in-run story-set fusion. Named weapons live in [cards/item.md](cards/item.md#inventory).

---

## Cross-cutting rules (pointers)

- **Time:** clock runs; production, fight, explore, hunger, and world pressure all advance together — detail in [clock.md](clock.md) and [gameplay.md](gameplay.md#clock).
- **Goods / stacks / storage / Items:** [production.md](production.md) · [logistics.md](logistics.md) · HUD totals in [gui.md](gui.md).
- **Seats:** 4 orthogonal worker seats; 8 resource in/out seats — [logistics.md](logistics.md).
- **People vs goods vs gear:** [gameplay.md](gameplay.md#what-is-a-card).
- **Board verbs:** produce / craft while staffed; explore adjacent until the timer finishes (leave = reset); engineer a blueprint; melee adjacent; ranged over multiple fields — [gameplay.md](gameplay.md#board-verbs).
- **Buildings** enter as engineered blueprint Locations, not a build menu — [blueprints.md](blueprints.md).
- **Hand / staging:** finds land in hand before mat (working) — [gameplay.md](gameplay.md#hand--staging-working).
- **Combat:** people fight by themselves when idle or attacked; the player orders, reinforces, pulls out, and rescues; 1 melee + 1 ranged by range — [combat.md](combat.md).
- **Per-card actions:** Attack / explore / special (order) · Defense (passive) · Production (while staffed and free to work) — per type docs.

---

## Open / tune later

Tracked in detail under [gameplay.md](gameplay.md#open--tune) and [clock.md](clock.md#later): survive duration, food-fail grace, hunger drain, food feed and rot, healing apply time, staffing caps, combat variance, day / night later, work-skill names, quality formulas, HP/damage from gear.

---

## Out of scope (v1)

Full faction bible, PVP, analytics backends, Factorio-style belts / conveyor sim, story-set fusion systems, engine switch unless Three.js fails. Carts and storage cards are in — [logistics.md](logistics.md).

---

*Design folder started — expand type docs as decisions land.*
