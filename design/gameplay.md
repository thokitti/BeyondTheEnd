# Gameplay

Parent: [overview.md](overview.md)

How a session plays: board, rounds, combat, production, win/lose.  
Card specifics live under [cards/](cards/).

---

## Player fantasy

Survivor-leader after an asteroid collapse. Grow an outpost through card placement and adjacency. **Named colonists** are scarce — relationship with each inhabitant matters (RimWorld-shaped). Story via cards over time. This is a **scavenge world**: useful cards stay few — [technology.md](technology.md).

**Introduction:** ten narrative [story cards](cards/story.md) (2034 Discovery → ~2063 New Dawn) before the board — not part of adjacency play. Keep that sequence as written.

**Long game (direction, not MVP):** keep building, expanding, optimizing; research and unlocks; tribe toward **~20–40**. Multiple peer endings — [ip.md](ip.md). The boat / departure finish is one of those, not the featured path.

---

## What is a card?

| On the mat / nested | Not a board card |
|---------------------|------------------|
| [Colonists](cards/colonist.md) — people you place | **Local** flows (e.g. Raw Power) — neighbors only |
| [Locations](cards/location.md) — sites, buildings, **storage** | HUD **totals** of bulk goods (optional read) |
| [Items](cards/item.md) — gear **inside** a colonist | |
| Events / threats as designed | |
| [Blueprints](technology.md) — plans in hand until researched / assembled | |
| **Bulk goods** — Food, Metal, Fabric, Cells, … stack max 5; storage holds more | |
| Cart / pickup — transporter when a person stands beside it | |

**Rule of thumb:** place / fight / choose-which / stack-or-store → card. Local flow → neighbor link. Assembly lines = **adjacent card chains**. Detail: [production.md](production.md), [logistics.md](logistics.md).

---

## Play space

- **Grid.** Workers / staffing / explore / melee: **4** orthogonal seats. Resource in/out: **8** seats including diagonals — [logistics.md](logistics.md).
- Active area starts small; expands with colony growth.
- Felt-mat presentation — see [gui.md](gui.md).
- Same board for economy and combat (no separate battle screen).

### Board verbs

| Act | Spatial rule | Round cost |
|-----|----------------|------------|
| **Produce / craft / work** a known Location | Worker on a **4**-seat, leave idle | Consume / output on **8** resource seats at round end |
| **Explore** an unknown Event or Location | Adjacent, activate | Reveal / resolve; no produce that round |
| **Research / assemble** a blueprint | Adjacent to the work (lean) | Occupies the person; activate vs idle still open |
| **Melee** | Adjacent to the target, activate | Fight |
| **Ranged** | Over **multiple fields**, activate | Fight; exact reach open |

Crafting and production are the same spatial act: stand next to the building, produce the result. Ranged is the combat exception to adjacency.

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
3. Activate cards (max once each) — attack, explore, or special.
4. **Fight resolves before production.**
5. Idle eligible cards produce (if recipes satisfied; colonists still fit after combat).
6. World / enemy residual step → next round.

---

## Hand / staging (working)

A **small hand** (or staging tray) holds cards **not yet committed** to the mat. Not a big CCG grip — working cap **~3–5** (tune).

| Zone | Holds |
|------|--------|
| **Mat** | Active adjacency — colonists, Locations, stacks, carts, threats |
| **Hand** | Not yet placed / learned / equipped |
| **Storage** | Bulk cards inside Granary / locker / fridge |
| **HUD** | Optional totals |
| **Known schematics** *(when blueprints exist)* | Learned recipes — not hand clutter |

**Typical hand contents:** unlearned blueprint; Item not yet equipped; finished Location not yet placed; newly found colonist or animal not yet dropped onto the grid.

### Arrival rules (working lean)

| Find | Where it goes |
|------|----------------|
| **Colonist** (explore / recruit) | → **Hand** (or “incoming” slot), then place when ready — capacity / Food check before they hit the grid |
| **Blueprint** | → Hand until **research** and/or **assemble**; after learn, spare card may be **sold** |
| **Item** | → Hand or straight into colonist slot (open) |
| **Finished Location** | → Hand or place when a cell is ready |
| Forced story beat | May land **on board** immediately (“they stumble into camp”) |

**Open:** exact hand cap; separate Schematics tray vs hand.

Finds come from explore / scavenge / events. There is no traditional build menu — [technology.md](technology.md).

---

## Production (adjacency recipes)

Typical producer needs neighbors:

| Need | Neighbor role |
|------|----------------|
| Input stacks | On the **8** resource seats |
| Colonist | Staffing on a **4** worker seat (shared hinge OK) |
| Output seat / storage | Chosen of the 8 seats; stack max 5, or cart into storage |

People are the scarce staffing resource — not anonymous worker tokens.

- **Workers on a mine, output seat full** → nowhere for goods to go.
- **One colonist between two buildings** → can staff both; fragile if hurt/downed.
- Staffing cap per building: start at **2** (tune later). Four worker seats exist; cap is not automatically 4.
- Full output stack (5) or full storage: **hard stop**.
- Missing / downed colonist: crawl or zero; **wounded ≈ half staffing**.
- **Activate to fight** vs **idle to produce** — same person; raids force hard choices.

Detail: [logistics.md](logistics.md), [cards/location.md](cards/location.md), [cards/colonist.md](cards/colonist.md).

### Local vs bulk (summary)

| | Local | Bulk goods |
|---|--------|------------|
| Moves | Adjacency only | Stacks, carts, storage |
| MVP examples | Raw Power | Food, Metal, Fabric, Power Cells |

No Local relay hop for MVP. Full goods rules: [production.md](production.md). Seats, stacks, storage, carts: [logistics.md](logistics.md).

**Place buildings:** finish a blueprint (research / assemble), spend bulk goods as asked → put the Location on the grid. Not a catalog build menu — [technology.md](technology.md).

---

## Combat

- **Commit (player):** activate a colonist to attack (max once per card per round); choose target on the board.
- **Resolve (auto):** light randomness on Melee/Ranged/Defence + gear — no aiming minigame.
- **Weapon used:** from loadout by range — adjacent/close → **melee slot**; farther, over multiple fields → **ranged slot** ([cards/colonist.md](cards/colonist.md#41-weapons-2)). Exact ranged reach still open; lean limited fields, not automatically the whole mat.
- Defence passive when hit; wounds/downs apply **before** production — raids sabotage chains.
- Recovery (MVP): wounded recovers at **start of next round** if still on board and not downed.

**Params vs vitals:** six parameters (Melee, Ranged, Defence / Farming, Crafting, Labor). **HP** and **damage** outside that set — HP = wound pool; damage mainly from equipped weapon Item × matching param.

Colonists are **sibling cards on the board** — never retinue inside the leader. Loadout: 1 melee + 1 ranged + 2 tools + 4 wear. See [cards/colonist.md](cards/colonist.md), [cards/item.md](cards/item.md).

---

## Win / lose (first scenario, working)

- **Lose:** **leader** colonist downed, or Food at 0 for **2** consecutive round ends.
- **Win:** survive **N** rounds and/or complete a landmark (e.g. Workshop online) — exact N open.

First playable stays on this short rule. Later runs can last much longer: research, unlocks, neighbors, and several peer endings. Detail: [ip.md](ip.md). Workshop online is a chapter beat, not the whole IP finish.

---

## Open / tune

- Survive **N** and win structure (survive vs landmark vs both).
- Food-0 fail: 1 vs 2 rounds (leaning 2).
- Staffing cap 2 vs 3.
- Wounded = 50% vs −1 staffing step.
- Combat variance numbers.
- Food upkeep per colonist; how new colonists arrive.
- Endgame population **~20–40** / expeditions / nested Location cards — see [production.md](production.md#later-parked--do-not-block-mvp) and [ip.md](ip.md).
- Long-game ending projects (force, diplomatic, tech, exploration, endure, departure) — after the first loop plays.
- Ranged reach in fields; research/assemble activate vs idle; starter known plans vs pure finds.

---

## Related

- Resources & materials: [production.md](production.md)
- Stacks, seats, storage, carts: [logistics.md](logistics.md)
- Blueprints, research, scarcity: [technology.md](technology.md)
- UI for stocks and feedback: [gui.md](gui.md)
- Card types: [overview.md](overview.md#card-types-mvp)
- IP, trilogy, peer endings: [ip.md](ip.md)
