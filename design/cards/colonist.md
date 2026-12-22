# Card type: Colonist

Parent: [overview.md](../overview.md) · Gameplay: [gameplay.md](../gameplay.md)  
Structure: [_structure.md](_structure.md)

---

## Intro

Named people on the mat — RimWorld-shaped. **Scarce.** The player should know each inhabitant; faceless worker/soldier stacks are out.

Colonists are the **staffing currency** for production: a Location runs when a living colonist is **adjacent** (and recipes otherwise satisfied). Place them on the farm → food. Move them to the wall → the farm idles. Wound them → chain suffers. Lose them → a hole in the colony and the story.

**Same card type for everyone.** “Hero / leader” is a **tag** (or the starting colonist), not a separate species. Other colonists are **sibling cards on the board** — never tucked into the leader as retinue.

**Cards in cards:** open a colonist to see gear slots; [Item](item.md) cards live **inside** that person. Locations and other people stay flat on the mat.

Frame: shared mat master, Character olive body, portrait window, name on top. Status mark (Colonist / Leader / …) can sit on that band later. Quality uses the same five steps as every other play card — [production.md](../production.md#progression--quality), [gui.md](../gui.md#card-chrome-shared).

---

## Catalog

1. Core  
  1.1 Colonist  
  1.2 Leader (tag)  
2. Parameters *(every colonist)*  
  2.1 Conflict (3)  
  2.2 Production (3)  
3. Vitals & combat output *(not parameters)*  
  3.1 HP  
  3.2 Damage  
4. Loadout slots *(open colonist)*  
  4.1 Weapons  
  4.2 Tools  
  4.3 Wear  

---

## 1. Core

### 1.1 Colonist

- **Id:** `colonist.person` (concrete ids per named character later, e.g. `colonist.maya`)
- **Role:** Staff adjacent Locations, explore, research / assemble, and/or fight; carry Items in personal slots.
- **Rules:**
  - **Placement = job.** On a Location’s **worker seat** (4 orthogonal) → can staff it. Adjacent to an unknown Event / Location → can explore. Next to a Cart / Pickup → can drive it. Elsewhere → guard, idle, or other board roles.
  - **Activate to fight, explore, or use a special**; **leave idle** to count for production at round end.
  - **Ranged** can reach over multiple fields; **melee** is adjacent — [gameplay.md](../gameplay.md#board-verbs).
  - Shared staffing: one colonist between two buildings may staff both; fragile if wounded/downed.
  - Wounded ≈ half staffing; downed = 0 for production that round.
  - Recovery (MVP): wounded recovers at **start of next round** if still on board and not downed — see [gameplay.md](../gameplay.md).
- **Status:** Canon.

### 1.2 Leader (tag)

- **Id:** tag on a colonist (working: starting colonist is leader)
- **Role:** Player identity / lose anchor; influences **capacity** (how much board you can run); may buff neighbors via adjacency / leadership.
- **Rules:** Losing the **leader** is a **lose** condition (working). Other colonists are precious but not automatic game-over unless scenario says so.
- **Status:** Working — exact capacity formula TBD.

---

## 2. Parameters

Six stable ratings on every colonist — **not** HP/damage. Small ranges (tune later). Soft bonuses for Locations first; hard gates only if a recipe truly needs a specialist.

UI: compact on chrome or open-colonist panel — [gui.md](../gui.md).

### 2.1 Conflict (3)

| Param | Linked to |
|-------|-----------|
| **Melee** | Close fight; melee weapons |
| **Ranged** | Shoot; firearms / thrown |
| **Defence** | Mitigate hits (with armor gear) |

### 2.2 Production (3)

| Param | Linked to |
|-------|-----------|
| **Farming** | Farm / food sites |
| **Crafting** | Workshop / gear making |
| **Labor** | Mine, haul, cart / storage grunt, general staffing |

Old Combat / Survival / Leadership / Engineering set is **superseded** by these six. Capacity stays on the **leader** tag, not a seventh param.

---

## 3. Vitals & combat output

Outside the six parameters.

### 3.1 HP

- Current / max pool. Wounded / downed thresholds drive staffing and lose checks.
- Not a “build” param like Melee; it changes in play.
- Optional later: max HP nudged by traits or gear — not required for MVP.

### 3.2 Damage

- How hard an attack hits — **resolved in combat**, not a fixed colonist param.
- **Primary driver: equipped [Item](item.md)** in the matching weapon slot. Unarmed / improvised = weak baseline.
- Conflict params **modify** effectiveness (ranged weapon × **Ranged**; melee weapon × **Melee**). Defence + wear reduce incoming damage — they are not the damage stat.

---

## 4. Loadout slots

Open the colonist → nested [Item](item.md) cards. Empty slots are normal (scarcity). Closed mat may show a small loadout cue only.

### 4.1 Weapons (2)

| Slot | Use |
|------|-----|
| **Melee** | Adjacent / close fight |
| **Ranged** | Farther targets over multiple fields |

Combat picks the slot from **range/context** when the colonist is activated — no dual-wield menu. Missing the needed weapon → weak improvised or cannot attack that way (tune later).

### 4.2 Tools (2)

Work gear (scythe, wrench, crowbar-as-tool, etc.). Soft-links to **Farming / Crafting / Labor** when staffing matching Locations. If an Item is both tool and weapon, assign **one** primary slot family (or dual-tag rules later).

### 4.3 Wear (4)

Cloth / armor / outfit slots (working layout: e.g. head, body, hands, feet — exact labels TBD). Feeds **Defence** and survival flavor; most colonists start with few pieces filled.

---

## Notes

### Open

- Numeric ranges for the six params; soft bonus formulas per Location.
- How many colonists at start; new arrivals → **hand then place** (working lean) — [gameplay.md](../gameplay.md#hand--staging-working).
- Exact damage formula (Item value × param); ranged reach in fields (lean: multiple fields, not automatically the whole mat).
- Wear slot names; food upkeep per colonist (likely yes).

### Related

- [item.md](item.md) · [location.md](location.md) · [gameplay.md](../gameplay.md) · [technology.md](../technology.md) · [gui.md](../gui.md)  
- Legacy redirects: [hero.md](hero.md) · [unit.md](unit.md)
