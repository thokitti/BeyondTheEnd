# Beyond the End — Design Overview

Hub for the game design spec. **This folder is canon for design.**  
[`Old/`](../Old/) is archived ChatGPT brainstorming — reference only.  
[`SPEC.md`](../SPEC.md) is a short working summary; prefer these docs when they diverge, then sync.

**One-liner:** Rebuild after the collapse by placing the right cards next to each other.

---

## Pillars

1. **Adjacency is the game** — sources, offtakers, and colonists around producers.
2. **Turn-based** — activate once per card per round; production at round end if idle.
3. **Colony rebuild** — start small; grow the playable board.
4. **Cards as systems** — people and places on the mat; gear inside colonists; **Resources** in the HUD.
5. **Strategic, not twitchy** — scarce named colonists and layout, not APM or faceless armies.

**Playtest:** text-only cards for now; art is planned, not required — see [gui.md](gui.md#playtest-art-policy).

---

## Document map

| Doc | What it covers |
|-----|----------------|
| [overview.md](overview.md) | This hub — pillars, index, cross-cutting status |
| [gameplay.md](gameplay.md) | Loop, board, combat, production, win/lose |
| [production.md](production.md) | Resources (Food/Metal/Fabric/Cells), tiers, build buildings, later-parked ideas |
| [gui.md](gui.md) | Menus, HUD, stockpile UI, presentation |
| [cards/colonist.md](cards/colonist.md) | Colonists (named people; leader tag) |
| [cards/location.md](cards/location.md) | Locations (buildings + external/scavenge sites) |
| [cards/item.md](cards/item.md) | Items / gear (cards inside colonists) |
| [cards/hero.md](cards/hero.md) | Redirect → Colonist |
| [cards/unit.md](cards/unit.md) | Redirect → Colonist |
| [cards/event.md](cards/event.md) | Events / actions (in-run) |
| [cards/story.md](cards/story.md) | Story / intro lore (not the play mat) |
| [cards/_structure.md](cards/_structure.md) | Shared layout: intro → catalog `1` / `1.1` → write-ups |

**Tech / prototype:** see [`SPEC.md`](../SPEC.md) § Tech stack and [`demo/`](../demo/).  
**Art / secrets:** local only — [`art/`](../art/README.md), [`secrets/`](../secrets/README.md) (gitignored credentials + raw generations).

---

## Card types (MVP)

| Type | Doc | One-line role |
|------|-----|---------------|
| Colonist | [cards/colonist.md](cards/colonist.md) | Named people; staff by adjacency; fight when activated; leader tag = lose/capacity |
| Location | [cards/location.md](cards/location.md) | Mat cells with recipes — buildings (bulk) + external/scavenge sites |
| Item | [cards/item.md](cards/item.md) | Gear as cards **inside** a colonist (open to swap) |
| Event / Action | [cards/event.md](cards/event.md) | Pressure, opportunity, one-shots |
| Story | [cards/story.md](cards/story.md) | Intro + lore beats; **not** board adjacency |

**Intro:** ten story cards (Discovery → New Dawn) live in [cards/story.md](cards/story.md).

Deferred (not MVP systems): deep faction kits, procedural legendaries, in-run story-set fusion.

---

## Cross-cutting rules (pointers)

- **Round order:** place → activate → **fight** → **production** → world — detail in [gameplay.md](gameplay.md).
- **Resources / Local / Items:** [production.md](production.md) · HUD in [gui.md](gui.md).
- **People vs goods vs gear:** [gameplay.md](gameplay.md#what-is-a-card).
- **Build buildings** as Location cards — [production.md](production.md#build-buildings-cards).
- **Hand / staging:** finds land in hand before mat (working) — [gameplay.md](gameplay.md#hand--staging-working).
- **Combat:** commit = activate; resolve = auto; 1 melee + 1 ranged by range — [gameplay.md](gameplay.md#combat).
- **Per-card actions:** Attack (activate) · Defense (passive) · Production (if not activated) — per type docs.

---

## Open / tune later

Tracked in detail under [gameplay.md](gameplay.md#open--tune): survive-N, food-fail rounds, staffing caps, combat variance, six colonist params + HP/damage from gear.

---

## Out of scope (v1)

Full faction bible, PVP, analytics backends, conveyor logistics, story-set fusion systems, engine switch unless Three.js fails.

---

*Design folder started — expand type docs as decisions land.*
