# Beyond the End — Design Overview

Hub for the game design spec. **This folder is canon for design.**  
[`Old/`](../Old/) is archived ChatGPT brainstorming — reference only.  
[`SPEC.md`](../SPEC.md) is a short working summary; prefer these docs when they diverge, then sync.

**One-liner:** Rebuild after the collapse by placing the right cards next to each other.

---

## Pillars

1. **Adjacency is the game** — sources, offtakers, and workers around producers.
2. **Turn-based** — activate once per card per round; production at round end if idle.
3. **Colony rebuild** — start small; grow the playable board.
4. **Cards as systems** — board verbs; stockpile resources in the HUD.
5. **Strategic, not twitchy** — scarcity and layout, not APM.

**Playtest:** text-only cards for now; art is planned, not required — see [gui.md](gui.md#playtest-art-policy).

---

## Document map

| Doc | What it covers |
|-----|----------------|
| [overview.md](overview.md) | This hub — pillars, index, cross-cutting status |
| [gameplay.md](gameplay.md) | Loop, board, combat, production, win/lose |
| [gui.md](gui.md) | Menus, HUD, stockpile UI, presentation |
| [cards/hero.md](cards/hero.md) | Hero / leader cards |
| [cards/building.md](cards/building.md) | Buildings & producers |
| [cards/unit.md](cards/unit.md) | Units / workers / soldiers |
| [cards/item.md](cards/item.md) | Items / gear |
| [cards/event.md](cards/event.md) | Events / actions (in-run) |
| [cards/story.md](cards/story.md) | Story / intro lore (not the play mat) |
| [cards/_structure.md](cards/_structure.md) | Shared layout: intro → catalog `1` / `1.1` → write-ups |

**Tech / prototype:** see [`SPEC.md`](../SPEC.md) § Tech stack and [`demo/`](../demo/).

---

## Card types (MVP)

| Type | Doc | One-line role |
|------|-----|---------------|
| Hero | [cards/hero.md](cards/hero.md) | Player identity; capacity / leadership; starts in play |
| Building | [cards/building.md](cards/building.md) | Structures; adjacency recipes (source / worker / offtaker) |
| Unit | [cards/unit.md](cards/unit.md) | Staff production and/or fight on the board |
| Item | [cards/item.md](cards/item.md) | Gear attached to hero/unit |
| Event / Action | [cards/event.md](cards/event.md) | Pressure, opportunity, one-shots |
| Story | [cards/story.md](cards/story.md) | Intro + lore beats; **not** board adjacency |

**Intro:** ten story cards (Discovery → New Dawn) live in [cards/story.md](cards/story.md).

Deferred (not MVP systems): terrain/location as a full system, deep faction kits, procedural legendaries, in-run story-set fusion.

---

## Cross-cutting rules (pointers)

- **Round order:** place → activate → **fight** → **production** → world — detail in [gameplay.md](gameplay.md).
- **Local vs Stockpile:** adjacency-only flows vs HUD bankables — [gameplay.md](gameplay.md) + [gui.md](gui.md).
- **Per-card actions:** Attack (activate) · Defense (passive) · Production (if not activated) — per type docs.

---

## Open / tune later

Tracked in detail under [gameplay.md](gameplay.md#open--tune): survive-N, food-fail rounds, worker caps, combat variance, hero attribute depth for first build.

---

## Out of scope (v1)

Full faction bible, PVP, analytics backends, conveyor logistics, story-set fusion systems, engine switch unless Three.js fails.

---

*Design folder started — expand type docs as decisions land.*
