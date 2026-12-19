# Production, resources & materials

Parent: [overview.md](overview.md) · Loop rules: [gameplay.md](gameplay.md)

How goods move, what is a Resource vs an Item, tiers, and early chains.  
Archive: `Old/production-chain-design/`, `Old/production-chain-breakdown/` — reference only.

**Steering line:** People and buildings on the mat; bulk in the HUD; gear in people. Nested toys (animals, blueprints, …) stay in **Later** until the core loop is fun.

---

## Design intent

- Adjacency chains = the assembly line (not Factorio belts).
- Named [colonists](cards/colonist.md) are scarce staffing.
- **Resources** = HUD numbers. **Items** = gear cards. **Local** = neighbor-only flows.
- Progression: day-one apples and pipes, not ICBMs; deeper board setup → better grades/tiers.
- Constructed **buildings are Location cards** you pay for and place.

---

## Naming

| Term | Meaning |
|------|---------|
| **Resources** | Fungible Stockpile goods on the HUD — Food, Metal, Fabric, Power Cells |
| **Local** | Flows only between adjacent cards — e.g. Raw Power (not a HUD counter) |
| **Items** | Named gear cards inside colonists — [item.md](cards/item.md) |
| **Scrap** | Retired as a Resource name — split into **Metal** + **Fabric** |

---

## Three forms of stuff

| Form | What | Where |
|------|------|--------|
| **Local** | Ephemeral, layout-forced | Between neighbors |
| **Resources** (Stockpile) | Amount-only bankables | HUD |
| **Items** | Identity + choice | Inside colonist loadout |

**Decision rule**

| Question | Form |
|----------|------|
| Must sit next to X? | **Local** |
| Only the amount matters? | **Resource** |
| Choose which one / equip it? | **Item** |

Bulk Resource piles are **not** mat cards. Sites (Rural, Mine, …) are [Locations](cards/location.md); their output becomes Resources or Items.

---

## Canon Resource list

### Local

| Name | Role |
|------|------|
| **Raw Power** | Generator → adjacent consumer; pack → Power Cells |

No relay hops for now (direct neighbors only).

### Resources (HUD)

| Name | Role |
|------|------|
| **Food** | Upkeep / lose pressure; **grade** I→III (apples → better meals) without separate Bread cards |
| **Metal** | Structure, weapons, craft sink |
| **Fabric** | Wear, soft goods, cloth/leather sink |
| **Power Cells** | Packed portable power |

**Dual-use:** spend Food now or feed a Cook step for higher grade; spend Metal/Fabric on buildings vs Items.

### Items

Weapons / tools / wear — tiered cards. See [item.md](cards/item.md), loadout in [colonist.md](cards/colonist.md).

---

## Progression & tiers

| Tier | Feel | Early finds | Production payoff |
|------|------|-------------|-------------------|
| **I — Crude** | Survive today | Apples, pipe, torn cloth | Forage, basic farm |
| **II — Basic** | Outpost | Crowbar, pistol, jacket | Farm + simple Workshop |
| **III — Fine** | Real colony | Rifle, proper tools | Cook / longer chains |
| **IV — Rare** | Landmark / late | Military cache | Landmark recipes |

- **Items** always have a tier.
- **Food** has a **grade** (same Resource, better value / morale — display TBD).
- **Metal / Fabric / Cells** stay untiered; quality appears when crafted into Items.
- Starter externals: **max tier II**. Gates from Location type + buildings online, not flat loot tables.

Scavenge pattern: **Always** (reliable) + **independent chance outputs** on OUT (each % is per-cycle spawn chance, not a 100% exclusive table). Detail: [location.md](cards/location.md).

---

## Build buildings (cards)

**External** Locations = claim/pick (Rural, Suburbs, City…).  
**Buildings** = spend Resources → place a Location card on the grid (Farm, Mine, Storage, Workshop, Generator, …).

Unlocks = what’s buildable (leader capacity / prior buildings), not a separate Civ tech screen. Exact costs TBD.

Early build order (working): **Storage** → **Farm** and/or **Mine** → **Workshop** / **Cook** → **Generator**.

---

## Chains (core)

Recipe triangle — [gameplay.md](gameplay.md#production-adjacency-recipes):

1. Source · 2. Colonist staffing · 3. Offtaker (Storage / next step)

| Chain | Sketch |
|-------|--------|
| Food | Rural / Farm → Food (grade↑ later via Cook) |
| Metal | City / Mine → Metal → Workshop Items or buildings |
| Fabric | Suburbs / (later Pasture) → Fabric → wear |
| Power | Generator → Raw Power (Local) → pack → Power Cells |
| Gear | Find or Workshop (Metal and/or Fabric) → Item → equip colonist |

Extractors lean **single output**. Fixed dual only when natural (later Pasture). Flexible crafters can gain selectable modes **later**.

---

## Later (parked — do not block MVP)

Ideas we like; not required for first playable loop. Hand/staging rules that support these live in [gameplay.md](gameplay.md#hand--staging-working).

### Nested Location cards

- **Pasture** + animal cards inside (cow/sheep — **instance-bound**, one building only)
- **Field** + crop cards inside
- **Blueprints** / recipes on Workshops — **knowledge**, reusable across factories once learned

### Blueprints: learn vs sell

- Finding a blueprint → usually **hand** → **learn** (colony knows the recipe) and/or install in a building slot  
- Knowledge is **permanent**; you do not forget tracers because you traded the paper  
- **Spare** blueprint card after learn → can **sell** to neighbors / wanderers  
- Instance spares (extra cow, spare Item) → sell or keep; they are not “learned”

### Neighbors & trade

- Neighbors can be **friendly or hostile** — a **relationship / standing** matters  
- Trade: Resources, spare Items, spare animals; optional sell of duplicate blueprints  
- Wanderers = lighter one-shot trade / recruit / threat  
- Visit-neighbor as Location and/or Event — see [location.md](cards/location.md), [event.md](cards/event.md)

### Other parked

- **Ammo** as Resource; recipes e.g. Metal (+ Chem) via Workshop / Armory  
- **Parts**, Chemicals, richer roster unlocked by buildings  
- **Vehicles** + expedition Locations as adjacency hubs  
- Endgame **~20–30** colonists, expedition spares, multi-ending landmarks  
- Cook/Bakery multi-step Food grade line  

---

## What we are not doing (near term)

- Resource quantities as board / nested clutter  
- Belts, relays, continuous tick factories  
- Shipping every nested idea before the core loop plays  

---

## Open / tune

- Exact build costs and offtaker capacities  
- Food grade HUD display  
- Early offtaker: must Storage exist vs site packs to HUD  
- Ammo timing; Parts / Chem entry point  
- Board-then-equip vs spawn-in-slot for crafted Items  
- Blueprint: learn-on-find vs must install once before knowledge sticks  
- Neighbor standing meter vs discrete friendly/hostile tags  
- Whether selling a blueprint gives the buyer knowledge only as flavor or a real rival buff  

---

## Related

- [gameplay.md](gameplay.md) · [gui.md](gui.md) · [cards/location.md](cards/location.md) · [cards/item.md](cards/item.md) · [cards/colonist.md](cards/colonist.md) · [cards/event.md](cards/event.md)
