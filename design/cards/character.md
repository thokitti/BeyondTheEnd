# Card type: Character

Parent: [overview.md](../overview.md) · Gameplay: [gameplay.md](../gameplay.md)  
Structure: [_structure.md](_structure.md)

---

## Intro

Named people on the mat — RimWorld-shaped. **Scarce.** The player should know each inhabitant; faceless worker/soldier stacks are out.

**Character** is the card type. **Colonist** was an older name for every person; that term is retired.

Characters are the **staffing currency** for production: a Location runs when a living character is **adjacent** (and recipes otherwise satisfied). Place them on the farm → food. Move them to the wall → the farm idles. Wound them → chain suffers. Lose them → a hole in the colony and the story.

**Same card type for everyone.** “Hero / leader” is a **tag** (or the starting character), not a separate species. Other characters are **sibling cards on the board** — never tucked into the leader as retinue.

**Cards in cards:** open a character to see gear slots; [Item](item.md) cards live **inside** that person. **Field** and **Pasture** also open and hold up to **9** nested production cards — [farming.md](farming.md). Other people stay flat on the mat.

Frame: shared mat master, Character olive body, portrait window, name on top. Status mark (Leader / wanderer / …) can sit on that band later. Quality uses the same five steps as every other play card — [production.md](../production.md#progression--quality), [gui.md](../gui.md#card-chrome-shared).

---

## Catalog

1. Core  
  1.1 Character  
  1.2 Leader (tag)  
2. Parameters *(every character)*  
  2.1 Conflict (3)  
  2.2 Work skills *(names under revision)*  
3. Vitals & combat output *(not parameters)*  
  3.1 HP  
  3.2 Damage  
  3.3 Hunger  
4. Loadout slots *(open character)*  
  4.1 Medkit  
  4.2 Helmet  
  4.3 Rations  
  4.4 Tool  
  4.5 Armor  
  4.6 Backpack  
  4.7 Melee  
  4.8 Ranged  
  4.9 Ammo  

---

## 1. Core

### 1.1 Character

- **Id:** `character.person` (concrete ids per named character later, e.g. `character.maya`). Older `colonist.*` ids are the same type.
- **Role:** Staff adjacent Locations, explore, engineer blueprints, and/or fight; carry Items in personal slots.
- **Rules:**
  - **Placement = job.** On a Location’s **worker seat** (4 orthogonal) → can staff it. Adjacent to an unknown Event / Location → can explore. Next to a Cart / Pickup → can drive it. Elsewhere → guard, idle, or other board roles.
  - **Order to fight, explore, or use a special**; **stay on a worker seat, free to work**, to produce while the clock runs.
  - **One job at a time:** work, fight, explore, or engineer a plan. Moving them is the assignment.
  - **Explore:** stand adjacent until the timer finishes. Leaving the seat **resets** the timer — [gameplay.md](../gameplay.md#board-verbs).
  - **Ranged** can reach over multiple fields; **melee** is adjacent — [gameplay.md](../gameplay.md#board-verbs).
  - Shared staffing: one character between two buildings may staff both; fragile if wounded/downed.
  - Wounded ≈ half staffing; downed = 0 for production while down.
  - Recovery (MVP): wounded recovers after a **short rest duration** if still on board and not downed — see [gameplay.md](../gameplay.md).
  - Healing cards can restore HP. Each card has **heal value** and **apply time**, and does not rot — [consumables.md](consumables.md#2-healing).
- **Status:** Canon.

### 1.2 Leader (tag)

- **Id:** tag on a character (working: starting character is leader)
- **Role:** Player identity / lose anchor; influences **capacity** (how much board you can run); may buff neighbors via adjacency / leadership.
- **Rules:** Losing the **leader** is a **lose** condition (working). Other characters are precious but not automatic game-over unless scenario says so.
- **Status:** Working — exact capacity formula TBD.

---

## 2. Parameters

Stable ratings on every character — **not** HP/damage. Small ranges (tune later). Soft bonuses for Locations first; hard gates only if a recipe truly needs a specialist.

UI: compact on chrome or open-character panel — [gui.md](../gui.md).

### 2.1 Conflict (3)

| Param | Linked to |
|-------|-----------|
| **Melee** | Close fight; melee weapons |
| **Ranged** | Shoot; firearms / thrown |
| **Defence** | Mitigate hits (with armor gear) |

### 2.2 Work skills *(under revision)*

Farming / Crafting / Labor all read as manual labor. The work set is being reworked. **Names are not locked.**

Working lean: **Farming**, **Labor**, and **Engineering**.

| Skill | Linked to |
|-------|-----------|
| **Engineering** | Finish blueprints; technical work. This is both a **verb** and a **skill**. |
| **Farming** | Field, Pasture, and food sites *(name still open)* |
| **Labor** | Mine, haul, cart / storage, general staffing *(name still open)* |

**Research** is out. Capacity stays on the **leader** tag.

---

## 3. Vitals & combat output

Outside the named parameters.

### 3.1 HP

- Current / max pool. Wounded / downed thresholds drive staffing and lose checks.
- Not a “build” param like Melee; it changes in play.
- Optional later: max HP nudged by traits or gear — not required for MVP.
- Healing cards restore HP by **heal value** after **apply time** — [consumables.md](consumables.md#2-healing). Rest recovery stays the current wounded rule until a later call joins the two.

### 3.2 Damage

- How hard an attack hits — **resolved in combat**, not a fixed character param.
- **Primary driver: equipped [Item](item.md)** in the matching weapon slot. Unarmed / improvised = weak baseline.
- Conflict params **modify** effectiveness (ranged weapon × **Ranged**; melee weapon × **Melee**). Defence + wear reduce incoming damage — they are not the damage stat.
- Quality formulas sit on the shared ladder — [production.md](../production.md#quality-formulas).

### 3.3 Hunger

- Each character has a **hunger bar**. Hunger is personal: one bar per person.
- Vital, like HP. It changes in play. It is not a build param.
- The bar drains while the realtime clock runs. **Pause** stops the drain — [gameplay.md](../gameplay.md#hunger).
- A meal refills that person’s bar by the eaten food card’s **feed value**. Food cards also rot on a timer — [consumables.md](consumables.md#1-food). Colony Food-0 remains a lose.
- Carried **Rations** stay the personal food slot — [item.md](item.md#3-rations). Whether a meal spends Rations, colony Food, or both is open.
- Drain rate, refill amount, and what a low or empty bar does stay open for playtest.

---

## 4. Loadout slots

Open the character → nine nested [Item](item.md) slots, 3×3. Empty slots are normal (scarcity). Closed mat may show a small loadout cue only. Slot rules live with the matching Item subcategory.

| | | |
|--|--|--|
| **Medkit** | **Helmet** | **Rations** |
| **Tool** | **Armor** | **Backpack** |
| **Melee** | **Ranged** | **Ammo** |

### 4.1 Medkit

Personal medical kit. Working heal / stabilize job — [item.md](item.md#1-medkit).

### 4.2 Helmet

Head protection, separate from Armor — [item.md](item.md#2-helmet).

### 4.3 Rations

Personal food on the person. Colony Food stays bulk. Hunger itself is the per-person bar — [item.md](item.md#3-rations), [§3.3 Hunger](#33-hunger).

### 4.4 Tool

One work tool. Soft-links to work skills when staffing matching Locations — [item.md](item.md#4-tool).

### 4.5 Armor

Body protection. Feeds **Defence** and survival flavor — [item.md](item.md#5-armor).

### 4.6 Backpack

Personal trip capacity: kit carried, and haul brought home — [item.md](item.md#6-backpack).

### 4.7 Melee

Adjacent / close fight — [item.md](item.md#7-melee).

Combat picks the weapon slot from **range/context** when the character is ordered to strike — no dual-wield menu. Missing the needed weapon → weak improvised or cannot attack that way (tune later).

### 4.8 Ranged

Farther targets over multiple fields — [item.md](item.md#8-ranged).

### 4.9 Ammo

Holds ammunition for the equipped ranged weapon. Each cartridge card is spent by the gun in use — [item.md](item.md#9-ammo), [ammunition.md](ammunition.md).

---

## Notes

### Open

- Final work-skill names beside Engineering.
- Numeric ranges for params; soft bonus formulas per Location.
- How many characters at start; new arrivals → **hand then place** (working lean) — [gameplay.md](../gameplay.md#hand--staging-working).
- Exact damage formula (Item value × param × quality); ranged reach in fields (lean: multiple fields, not automatically the whole mat).
- Hunger drain rate.
- Whether a meal spends personal Rations, colony Food, or both.
- What a low or empty hunger bar does to staffing, HP, and the Food-0 lose.
- Healing apply: self vs another character; whether apply occupies the person; rest recovery beside healing cards.
- Medkit, Helmet, Backpack, and Ammo numbers — [item.md](item.md#open).
- Which other Locations take nested cards, and which Item slots they use. Field and Pasture nesting lives in [farming.md](farming.md).

### Related

- [item.md](item.md) · [consumables.md](consumables.md) · [location.md](location.md) · [farming.md](farming.md) · [gameplay.md](../gameplay.md) · [technology.md](../technology.md) · [blueprints.md](../blueprints.md) · [gui.md](../gui.md)  
- Legacy redirects: [colonist.md](colonist.md) · [hero.md](hero.md) · [unit.md](unit.md)
