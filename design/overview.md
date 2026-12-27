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
4. **Cards as systems** — people and places on the mat; gear inside characters and some Locations; bulk goods as stackable cards and storage — [logistics.md](logistics.md).
5. **Strategic colony play** — scarce named characters and layout. Pace stays calm; click speed is not the skill.
6. **Scavenge world** — cards are scarce finds. No traditional build menu; blueprints must be engineered — [technology.md](technology.md).

**Playtest:** text-only cards for now; art is planned, not required — see [gui.md](gui.md#playtest-art-policy).

---

## Document map

| Doc | What it covers |
|-----|----------------|
| [overview.md](overview.md) | This hub — pillars, index, cross-cutting status |
| [gameplay.md](gameplay.md) | Loop, board, combat, production, win/lose |
| [production.md](production.md) | Goods, quality, chains, finished Locations, later-parked ideas |
| [weapons.md](weapons.md) | Weapon levels, DPS baseline, flavor, condition, rarity, drops |
| [logistics.md](logistics.md) | Stack cap 3→6, 4 worker / 8 resource seats, storage, carts |
| [technology.md](technology.md) | Scarcity, blueprints, engineering, unlocks |
| [blueprints.md](blueprints.md) | Blueprint card catalog |
| [gui.md](gui.md) | Menus, HUD, stockpile UI, presentation |
| [ip.md](ip.md) | Shared IP, frigate, trilogy, long-game endings — intro cards stay as written |
| [cards/character.md](cards/character.md) | Characters (named people; Leader is a tag) |
| [cards/colonist.md](cards/colonist.md) | Redirect → Character |
| [cards/location.md](cards/location.md) | Locations (buildings + external/scavenge sites) |
| [cards/farming.md](cards/farming.md) | Field and Pasture: cards in cards, up to 9, crops, animals, breeding |
| [cards/item.md](cards/item.md) | Items / gear (cards inside characters; some Locations later) |
| [cards/consumables.md](cards/consumables.md) | Item-tree consumables: food, healing, and the ammunition branch |
| [cards/ammunition.md](cards/ammunition.md) | Consumable ammunition: one card per cartridge |
| [cards/hero.md](cards/hero.md) | Redirect → Character |
| [cards/unit.md](cards/unit.md) | Redirect → Character |
| [cards/event.md](cards/event.md) | Events / actions (in-run) |
| [cards/story.md](cards/story.md) | Story / intro lore (not the play mat) |
| [cards/_structure.md](cards/_structure.md) | Shared layout: intro → catalog `1` / `1.1` → write-ups |

**Tech / prototype:** see [`SPEC.md`](../SPEC.md) § Tech stack and [`demo/`](../demo/).  
**Art / secrets:** local only — [`art/`](../art/README.md), [`secrets/`](../secrets/README.md) (gitignored credentials + raw generations).

---

## Card types (MVP)

Shared mat chrome: **name on top**, so a stack still reads. Mat types share one master frame. Type currently reads from **painted body color**. Every play card has one **quality**: Crude, Plain, Good, Superior, or Pristine. Detail: [production.md](production.md#progression--quality), [gui.md](gui.md#card-chrome-shared).

| Type | Doc | One-line role | Frame stands out by |
|------|-----|---------------|---------------------|
| **Character** | [cards/character.md](cards/character.md) | Named person on the mat. **Leader** is a tag. Staff by adjacency; fight when ordered. Each person has a hunger bar. | Olive body on the shared frame; portrait window; status mark later |
| **Location** | [cards/location.md](cards/location.md) | Mat cells with recipes — buildings, storage, external/scavenge sites. Field and Pasture hold up to 9 nested production cards. | Brown body; recipe / seat face; reads as a place |
| **Item** | [cards/item.md](cards/item.md) | Portable gear in one of nine kit subcategories, plus consumables including ammunition. Lives in the matching Character slot when equipped; can sit in a haul stack | Yellow body; object plate; hold / stack / equip |
| **Event / Action** | [cards/event.md](cards/event.md) | Pressure, opportunity, one-shots | Rust-red body; reads as a beat sitting on the board |
| **Blueprint** *(working)* | [blueprints.md](blueprints.md) | Scarce plans; engineer into Locations, recipes, enhancements, colony rules, story | Blue body; plan face; looks unfinished until people finish it |
| **Story** | [cards/story.md](cards/story.md) | Intro + lore beats; **not** board adjacency | Narrative card: A3 layout; not a mat frame |

**Bulk goods** (Food, Metal, Fabric, Power Cells) are already mat cards. Whether they stay their own type or fold into **Item** is still open. Either way they need a stack-readable name band. Food cards also carry **feed value** and a **rot timer**, so different foods can exist — [cards/consumables.md](cards/consumables.md#1-food).

**Intro:** ten story cards (Discovery → New Dawn) live in [cards/story.md](cards/story.md). Leave that sequence as written.

**IP / long game:** shared fiction, frigate, trilogy, and peer endings — [ip.md](ip.md). First playable still uses the short win/lose in [gameplay.md](gameplay.md).

Deferred (not MVP systems): deep faction kits, named items, rarity, procedural legendaries, in-run story-set fusion.

---

## Cross-cutting rules (pointers)

- **Time:** clock runs; production, fight, explore, hunger, and world pressure all advance together — detail in [gameplay.md](gameplay.md).
- **Goods / stacks / storage / Items:** [production.md](production.md) · [logistics.md](logistics.md) · HUD totals in [gui.md](gui.md).
- **Seats:** 4 orthogonal worker seats; 8 resource in/out seats — [logistics.md](logistics.md).
- **People vs goods vs gear:** [gameplay.md](gameplay.md#what-is-a-card).
- **Board verbs:** produce / craft while staffed; explore adjacent until the timer finishes (leave = reset); engineer a blueprint; melee adjacent; ranged over multiple fields — [gameplay.md](gameplay.md#board-verbs).
- **Buildings** enter as engineered blueprint Locations, not a build menu — [technology.md](technology.md).
- **Hand / staging:** finds land in hand before mat (working) — [gameplay.md](gameplay.md#hand--staging-working).
- **Combat:** order a strike; resolve = auto; cooldown between hits; 1 melee + 1 ranged by range — [gameplay.md](gameplay.md#combat).
- **Per-card actions:** Attack / explore / special (order) · Defense (passive) · Production (while staffed and free to work) — per type docs.

---

## Open / tune later

Tracked in detail under [gameplay.md](gameplay.md#open--tune): survive duration, food-fail grace, hunger drain, food feed and rot, healing apply time, staffing caps, combat variance, clock / pause / speed, work-skill names, quality formulas, HP/damage from gear.

---

## Out of scope (v1)

Full faction bible, PVP, analytics backends, Factorio-style belts / conveyor sim, story-set fusion systems, engine switch unless Three.js fails. Carts and storage cards are in — [logistics.md](logistics.md).

---

*Design folder started — expand type docs as decisions land.*
