# Gameplay

Parent: [overview.md](overview.md)

How a session plays: board, rounds, combat, production, win/lose.  
Card specifics live under [cards/](cards/).

---

## Player fantasy

Survivor-leader after an asteroid collapse. Grow an outpost through card placement and adjacency. Story via cards over time; multiple ending *shapes* (survival, military, economy, lost ark, etc.) — not a full bible here.

**Introduction:** ten narrative [story cards](cards/story.md) (2034 Discovery → ~2063 New Dawn) before the board — not part of adjacency play.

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

1. Read board (adjacency, threats, stocks).
2. Place / draw (small deck for MVP).
3. Activate cards (max once each) — attack or special.
4. **Fight resolves before production.**
5. Idle eligible cards produce (if recipes satisfied; workers still fit after combat).
6. World / enemy residual step → next round.

---

## Production (adjacency recipes)

Typical producer needs neighbors:

| Need | Neighbor role |
|------|----------------|
| Source | Supplies input |
| Worker | Unit staffing (shared across adjacent buildings OK) |
| Offtaker | Accepts / packs output |

- **Four workers on a mine, no offtaker** → nowhere for goods to go.
- **One unit between two buildings** → can staff both; fragile if hurt/downed.
- Worker cap per building: start at **2** (tune later).
- Missing source/offtaker (or full offtaker): **hard stop** on stockpile output.
- Missing / downed worker: crawl or zero; **wounded ≈ half staffing**.

Detail and examples also in [cards/building.md](cards/building.md) and [cards/unit.md](cards/unit.md).

### Local vs Stockpile

| | Local | Stockpile |
|---|--------|-----------|
| Moves | Adjacency only | Stored / spent via HUD |
| MVP examples | Raw Power | Food, Scrap, Power Cells |

No Local relay hop for MVP (direct neighbors only).

---

## Combat

- On-board card vs card; light randomness on top of attack/defense.
- Activate to attack; defense passive when hit.
- Wounds/downs apply **before** production — raids sabotage chains.
- Recovery (MVP): wounded recovers at **start of next round** if still on board and not downed.

Soldiers are **not** attached as hero inventory — separate board cards; heroes buff via adjacency / leadership. See [cards/unit.md](cards/unit.md), [cards/hero.md](cards/hero.md).

---

## Win / lose (first scenario, working)

- **Lose:** hero downed, or Food at 0 for **2** consecutive round ends.
- **Win:** survive **N** rounds and/or complete a landmark (e.g. Workshop online) — exact N open.

---

## Open / tune

- Survive **N** and win structure (survive vs landmark vs both).
- Food-0 fail: 1 vs 2 rounds (leaning 2).
- Worker cap 2 vs 3.
- Wounded = 50% vs −1 staffing step.
- Combat variance numbers.
- When Parts / relays enter.

---

## Related

- UI for stocks and feedback: [gui.md](gui.md)
- Card types: [overview.md](overview.md#card-types-mvp)
