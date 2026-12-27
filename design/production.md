# Production, resources & materials

Parent: [overview.md](overview.md) · Loop rules: [gameplay.md](gameplay.md)

How goods move, what is a Resource vs an Item, quality, and early chains.  
Archive: `Old/production-chain-design/`, `Old/production-chain-breakdown/` — reference only.

**Steering line:** People and buildings on the mat; bulk as stackable cards and storage; gear in people. Farming uses **Field** and **Pasture**, each with up to **9** nested production cards — [cards/farming.md](cards/farming.md). Blueprints: [technology.md](technology.md). Stacks, seats, carts: [logistics.md](logistics.md).

---

## Design intent

- Adjacency chains = the assembly line (not Factorio belts).
- Named [characters](cards/character.md) are scarce staffing.
- **Bulk goods** = stackable cards (stack cap starts at **3**, up to **6**) and typed storage. HUD may show totals. **Items** = gear cards. **Local** = neighbor-only flows.
- Progression: day-one apples and bats, not ICBMs; deeper board setup → better quality. The camp stays a **mix** of crude and recovered work.
- Constructed **buildings are Location cards**. They enter play by finishing scarce blueprints, not a build menu — [technology.md](technology.md).
- **Scavenge world:** unique cards stay few. Scale-up adds diverse benches and storage, not eight smithies — [logistics.md](logistics.md).

---

## Naming

| Term | Meaning |
|------|---------|
| **Bulk goods** | Stackable cards — Metal, Fabric, Power Cells, later coal / fuel. Food cards stack and store too, and each food also carries its own feed and rot parameters. Ammunition is a consumable cartridge card |
| **Local** | Flows only between adjacent cards — e.g. Raw Power (not a HUD counter) |
| **Items** | Named gear cards inside characters; some Locations later — [item.md](cards/item.md). Consumables are the spent-by-use branch — [consumables.md](cards/consumables.md) |
| **Nested farm cards** | Crop and animal cards inside Field or Pasture. They set production. Cap **9** per building — [farming.md](cards/farming.md) |
| **Scrap** | Retired as a Resource name — split into **Metal** + **Fabric** |
| **Stockpile** | Totals of bulk goods; cards live in stacks and storage |

---

## Three forms of stuff

| Form | What | Where |
|------|------|--------|
| **Local** | Ephemeral, layout-forced | Between neighbors |
| **Bulk goods** | Amount matters; identical cards stack. Food also differs by card parameters | Resource seats, storage, HUD totals |
| **Items** | Identity + choice | Inside character loadout; some Locations later |

**Decision rule**

| Question | Form |
|----------|------|
| Must sit next to X? | **Local** |
| Only the amount matters? | **Bulk card** (stack / store) |
| Choose which one / equip it? | **Item** |

Sites (Rural, Mine, …) are [Locations](cards/location.md); their output becomes bulk cards or Items.

---

## Canon Resource list

### Local

| Name | Role |
|------|------|
| **Raw Power** | Generator → adjacent consumer; pack → Power Cells |

No relay hops for now (direct neighbors only).

### Bulk goods (stack / store)

| Name | Role |
|------|------|
| **Food** | Fills character hunger bars; colony lose pressure at Food 0; each food card has a **feed value** and a **rot timer** — [consumables.md](cards/consumables.md#1-food) |
| **Metal** | Structure, weapons, craft sink |
| **Fabric** | Wear, soft goods, cloth/leather sink |
| **Power Cells** | Packed portable power; fridge and machines spend these |

Later bulk, not locked: coal, fuel, Parts, Chemicals. Ammunition is a consumable Item cartridge — [cards/ammunition.md](cards/ammunition.md). Rare unique salvage stays an Item / blueprint card.

**Dual-use:** eat Food now, or feed a Cook step that can change feed value, rot time, and quality; spend Metal/Fabric on buildings vs Items.

### Items

Quality-marked cards. Kit gear uses nine subcategories: Goggles, Helmet, Rations, Tool, Armor, Backpack, Melee, Ranged, Ammo. Consumables are food, healing, and ammunition — [item.md](cards/item.md), [consumables.md](cards/consumables.md), [ammunition.md](cards/ammunition.md), loadout in [character.md](cards/character.md).

---

## Consumables

Food, healing, and ammunition cards are **Item consumables**. Food and healing live in [cards/consumables.md](cards/consumables.md). Ammunition lives in [cards/ammunition.md](cards/ammunition.md).

Production still owns how those cards are made and moved: Rural / Field → food, later Cook, storage, and the Food chain below. Farming buildings and nested crop / animal cards live in [cards/farming.md](cards/farming.md).

---

## Progression & quality

Quality is the shared measure on every play card. It says how well the thing is made and how well it holds together: scavenged and taped-together at the bottom, carefully kept work at the top.

| Quality | Feel |
|---------|------|
| **Crude quality** | Taped together. Works today, fails soon. |
| **Plain quality** | Usable kit. An outpost can get by on it. |
| **Good quality** | Proper make. Sound tools, food, and colony gear. |
| **Superior quality** | Well kept or skillfully rebuilt. |
| **Pristine quality** | The best surviving or restored work. |

- Every play card uses this same five-step scale: Character, Location, Item, Event, Blueprint, and bulk goods.
- Story cards stay narrative and are not marked unless we decide otherwise.
- The card structure stays the same at every quality. The quality mark and the numbers change.
- **Rarity** comes later and is a separate layer.
- **Named items** are a later plan. Legendary is not a quality step.
- Blueprints still decide what the colony can make. Quality says how good the finished card is.
- Starter finds stay at **Crude** or **Plain** quality. Gates come from Location type and buildings online, not flat loot tables.
- Quality reads from the shared frame: wear, corner metal (none / steel / bronze / silver / gold), and a quality paper under the punched frame, with more tech as the step rises. The mark has to read even when cards are stacked. Detail: [gui.md](gui.md#card-chrome-shared).

Scavenge pattern: **Always** (reliable) + **independent chance outputs** on OUT (each % is per-cycle spawn chance, not a 100% exclusive table). Detail: [location.md](cards/location.md).

### Quality formulas

One ladder only: **Crude → Pristine**. There is no second tier or character-level track. Numbers hang off this ladder so a start-of-run weapon and a top-of-run weapon can be compared the way an RPG compares a low rank to a high rank.

Working rank on the same ladder:

| Quality | Rank |
|---------|------|
| Crude | 1 |
| Plain | 2 |
| Good | 3 |
| Superior | 4 |
| Pristine | 5 |

Working curve (tune later):

```
qualityFactor(rank) = 1 + (rank - 1) * step
```

`step` is a global tune knob. Example with `step = 0.25`:

| Quality | Rank | Factor |
|---------|------|--------|
| Crude | 1 | 1.00 |
| Plain | 2 | 1.25 |
| Good | 3 | 1.50 |
| Superior | 4 | 1.75 |
| Pristine | 5 | 2.00 |

Attach the same factor to:

- weapon **damage**
- armor / wear **armor**
- building **efficiency**

Item identity still sets the base (pipe vs rifle). Quality scales that base. Character params multiply combat results as already designed. If a later pass needs a wider numeric spread, stretch `step` or add ranks **on this same ladder** — do not add a second independent scale.

Exact damage / armor / efficiency tables stay open for playtest.

---

## Build buildings (cards)

**External** Locations = claim/pick / explore (Rural, Suburbs, City…).  
**Buildings** = finish a blueprint, spend bulk goods, place a Location card on the grid (Field, Pasture, Mine, Granary, Workshop, Generator, …).

No traditional build menu. Unlocks come from recovered plans + people engineering them — [technology.md](technology.md). Leader capacity still limits how much board you can run. Exact costs TBD.

Early useful order (working, once plans exist): **Granary / Storage** → **Field** and/or **Mine** → **Pasture** when animals and feed exist → **Workshop** / **Cook** → **Generator**.

---

## Chains (core)

Recipe triangle — [gameplay.md](gameplay.md#production-adjacency-recipes) · seats and stacks — [logistics.md](logistics.md):

1. Source · 2. Character on a worker seat · 3. Output seat / storage / next step

| Chain | Sketch |
|-------|--------|
| Food | Rural / Field crops → food cards (Cook later can raise feed, rot time, and quality). Pasture animals can also yield Food |
| Metal | City / Mine → Metal → Workshop Items or buildings |
| Fabric | Suburbs / Field fiber / Pasture wool → Fabric → wear |
| Farming | Field crops and Pasture animals set production from the cards nested inside, up to 9 — [cards/farming.md](cards/farming.md) |
| Power | Generator → Raw Power (Local) → pack → Power Cells |
| Gear | Find or Workshop (Metal and/or Fabric) → Item → equip character |

Extractors lean **single output**. Field and Pasture follow the nested cards inside them, so a mixed plot or mixed herd can give a mixed yield. Flexible crafters can gain selectable modes **later**.

---

## Farming

Farming is **Field** and **Pasture**. Both open like a person and take **cards in cards**, up to **9**. Nested cards set production. Detail: [cards/farming.md](cards/farming.md).

- **Field:** crop cards inside. Different crops grow different resources.
- **Pasture:** animal cards inside. Needs **animal food adjacent**. Two or more of the same kind have a low chance to produce offspring.
- Scavenge stays the early source. Rural still forages Food. Suburbs still give Fabric. Field and Pasture make those chains stable.

---

## Later (parked — do not block MVP)

Ideas we like; not required for first playable loop. Hand/staging rules that support these live in [gameplay.md](gameplay.md#hand--staging-working).

### Blueprints: finish vs sell

Canon path: [technology.md](technology.md).

- Finding a blueprint → usually **hand** → **engineer**  
- Knowledge is **permanent**; you do not forget tracers because you traded the paper  
- **Spare** blueprint card after finish → can **sell** to neighbors / wanderers  
- Instance spares (extra cow, spare Item) → sell or keep; they are not finished knowledge
- Engineered recipes can live on Workshops once the colony knows them

### Neighbors & trade

- Neighbors can be **friendly or hostile** — a **relationship / standing** matters  
- Trade: Resources, spare Items, spare animals; optional sell of duplicate blueprints  
- Wanderers = lighter one-shot trade / recruit / threat  
- Visit-neighbor as Location and/or Event — see [location.md](cards/location.md), [event.md](cards/event.md)  
- Per run, the neighbor set may be **lightly randomized** (small count, mixed attitudes). Force and Diplomatic endings later need these enclaves — [ip.md](ip.md)

### Other parked

- Ammunition recipes e.g. Metal (+ Chem) via Workshop / Armory — cartridge cards live in [cards/ammunition.md](cards/ammunition.md)  
- **Parts**, Chemicals, richer roster unlocked by buildings  
- **Vehicles** + expedition Locations as adjacency hubs; cart / pickup as transporter — [logistics.md](logistics.md)
- Endgame tribe **~20–40** people, expedition spares, multi-ending landmarks — [ip.md](ip.md)  
- Engineering / unlocks: [technology.md](technology.md) · catalog [blueprints.md](blueprints.md)
- Cook/Bakery food line: recipes that change feed value, rot timer, and quality  

---

## What we are not doing (near term)

- Uncapped piles; stack cap starts at **3** and can rise to **6** — [logistics.md](logistics.md#stacks)  
- Factorio belts, relays, continuous tick factories  
- Eight copies of the same smithy as the growth path  
- Shipping every nested idea before the core loop plays  

---

## Open / tune

- Exact build costs and storage caps
- Consumable catalogs and parameters — [cards/consumables.md](cards/consumables.md#open)
- Field / Pasture catalogs, animal food identity, and offspring chance — [cards/farming.md](cards/farming.md#open)
- Quality mark on the card, readable in a stack  
- Early storage: must Granary exist vs starter site drops stacks on a seat  
- Logistics opens: [logistics.md](logistics.md#open)
- Ammunition craft timing; Parts / Chem entry point — [cards/ammunition.md](cards/ammunition.md)  
- Board-then-equip vs spawn-in-slot for crafted Items  
- Blueprint engineering details — [technology.md](technology.md#open)  
- Quality formula `step` and the damage / armor / efficiency tables  
- Neighbor standing meter vs discrete friendly/hostile tags  
- Whether selling a blueprint gives the buyer knowledge only as flavor or a real rival buff  

---

## Related

- [gameplay.md](gameplay.md) · [logistics.md](logistics.md) · [technology.md](technology.md) · [blueprints.md](blueprints.md) · [gui.md](gui.md) · [ip.md](ip.md) · [cards/location.md](cards/location.md) · [cards/farming.md](cards/farming.md) · [cards/item.md](cards/item.md) · [cards/consumables.md](cards/consumables.md) · [cards/ammunition.md](cards/ammunition.md) · [cards/character.md](cards/character.md) · [cards/event.md](cards/event.md)
