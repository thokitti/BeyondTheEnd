# Gameplay

Parent: [overview.md](overview.md)

How a session plays: board, rounds, combat, production, win/lose.  
Card specifics live under [cards/](cards/).

---

## Player fantasy

Survivor-leader after an asteroid collapse. Grow an outpost through card placement and adjacency. **Named colonists** are scarce — relationship with each inhabitant matters (RimWorld-shaped). Story via cards over time; multiple ending *shapes* (survival, military, economy, lost ark, etc.) — not a full bible here.

**Introduction:** ten narrative [story cards](cards/story.md) (2034 Discovery → ~2063 New Dawn) before the board — not part of adjacency play.

---

## What is a card?

| On the mat / nested | Not a board card |
|---------------------|------------------|
| [Colonists](cards/colonist.md) — people you place | **Resources** (Food, Metal, Fabric, Power Cells) — HUD |
| [Locations](cards/location.md) — sites & **built** buildings | **Local** flows (e.g. Raw Power) — neighbors only |
| [Items](cards/item.md) — gear **inside** a colonist | |
| Events / threats as designed | |

**Rule of thumb:** place / fight / choose-which → card. Amount-only → Resource. Assembly lines = **adjacent card chains**. Detail: [production.md](production.md).

---

## Play space

- **Grid** (orthogonal adjacency only for recipes/staffing).
- Active area starts small; expands with colony growth.
- Felt-mat presentation — see [gui.md](gui.md).
- Same board for economy and combat (no separate battle screen).

---

## Core loop (one round)

```mermaid
flowchart TD
  startRound[StartRound] --> evaluate[Evaluate board and threats]
  evaluate --> placeOrDraw[Place and or draw]
  placeOrDraw --> activate[Activate cards once each]
  activate --> resolveCombat[Resolve fight]
  resolveCombat --> production[Production if idle]
  production --> world[World step]
  world --> startRound
```

1. Read board (adjacency, threats, stocks, hand).
2. Place / draw (from hand and/or small deck).
3. Activate cards (max once each) — attack or special.
4. **Fight resolves before production.**
5. Idle eligible cards produce (if recipes satisfied; colonists still fit after combat).
6. World / enemy residual step → next round.

---

## Hand / staging (working)

A **small hand** (or staging tray) holds cards **not yet committed** to the mat. Not a big CCG grip — working cap **~3–5** (tune).

| Zone | Holds |
|------|--------|
| **Mat** | Active adjacency — colonists, Locations, threats |
| **Hand** | Not yet placed / learned / equipped |
| **HUD** | Resources |
| **Known schematics** *(when blueprints exist)* | Learned recipes — not hand clutter |

**Typical hand contents:** unlearned blueprint; Item not yet equipped; building paid but not placed; newly found colonist or animal not yet dropped onto the grid.

### Arrival rules (working lean)

| Find | Where it goes |
|------|----------------|
| **Colonist** (explore / recruit) | → **Hand** (or “incoming” slot), then place when ready — capacity / Food check before they hit the grid |
| **Blueprint** | → Hand until **learn** and/or install; after learn, spare card may be **sold** |
| **Item** | → Hand or straight into colonist slot (open) |
| Forced story beat | May land **on board** immediately (“they stumble into camp”) |

**Open:** exact hand cap; separate Schematics tray vs hand; whether built buildings ever sit in hand or only place-from-menu.

---

## Production (adjacency recipes)

Typical producer needs neighbors:

| Need | Neighbor role |
|------|----------------|
| Source | Supplies input |
| Colonist | Staffing (shared across adjacent buildings OK) |
| Offtaker | Accepts / packs output |

People are the scarce staffing resource — not anonymous worker tokens.

- **Four colonists on a mine, no offtaker** → nowhere for goods to go.
- **One colonist between two buildings** → can staff both; fragile if hurt/downed.
- Staffing cap per building: start at **2** (tune later).
- Missing source/offtaker (or full offtaker): **hard stop** on stockpile output.
- Missing / downed colonist: crawl or zero; **wounded ≈ half staffing**.
- **Activate to fight** vs **idle to produce** — same person; raids force hard choices.

Detail and examples: [cards/location.md](cards/location.md), [cards/colonist.md](cards/colonist.md).

### Local vs Stockpile (summary)

| | Local | Stockpile |
|---|--------|-----------|
| Moves | Adjacency only | Stored / spent via HUD |
| MVP examples | Raw Power | Food, Metal, Fabric, Power Cells |

No Local relay hop for MVP. Full materials rules: [production.md](production.md).

**Place buildings:** spend Resources → put a building Location on the grid (not only scavenge sites).

---

## Combat

- **Commit (player):** activate a colonist to attack (max once per card per round); choose target on the board.
- **Resolve (auto):** light randomness on Melee/Ranged/Defence + gear — no aiming minigame.
- **Weapon used:** from loadout by range — adjacent/close → **melee slot**; farther → **ranged slot** ([cards/colonist.md](cards/colonist.md#41-weapons-2)).
- Defence passive when hit; wounds/downs apply **before** production — raids sabotage chains.
- Recovery (MVP): wounded recovers at **start of next round** if still on board and not downed.

**Params vs vitals:** six parameters (Melee, Ranged, Defence / Farming, Crafting, Labor). **HP** and **damage** outside that set — HP = wound pool; damage mainly from equipped weapon Item × matching param.

Colonists are **sibling cards on the board** — never retinue inside the leader. Loadout: 1 melee + 1 ranged + 2 tools + 4 wear. See [cards/colonist.md](cards/colonist.md), [cards/item.md](cards/item.md).

---

## Win / lose (first scenario, working)

- **Lose:** **leader** colonist downed, or Food at 0 for **2** consecutive round ends.
- **Win:** survive **N** rounds and/or complete a landmark (e.g. Workshop online) — exact N open.

---

## Open / tune

- Survive **N** and win structure (survive vs landmark vs both).
- Food-0 fail: 1 vs 2 rounds (leaning 2).
- Staffing cap 2 vs 3.
- Wounded = 50% vs −1 staffing step.
- Combat variance numbers.
- Food upkeep per colonist; how new colonists arrive.
- Endgame population / expeditions / nested Location cards — see [production.md](production.md#later-parked--do-not-block-mvp).

---

## Related

- Resources & materials: [production.md](production.md)
- UI for stocks and feedback: [gui.md](gui.md)
- Card types: [overview.md](overview.md#card-types-mvp)
