# Production, resources & materials

Parent: [overview.md](overview.md) · Loop rules: [gameplay.md](gameplay.md)

How goods move, what is a Resource vs an Item, quality, and early chains.  
Archive: `Old/production-chain-design/`, `Old/production-chain-breakdown/` — reference only.

**Steering line:** People, buildings, and Items on the mat; bulk as stackable cards and storage; equipped gear can nest in a person. Farming uses **Field** and **Pasture**, each with up to **9** nested production cards — [cards/location.md](cards/location.md#nested). Blueprints: [blueprints.md](blueprints.md). Stacks, seats, carts: [logistics.md](logistics.md).

---

## Design intent

- Adjacency chains = the assembly line (not Factorio belts).
- Named [characters](cards/character.md) are scarce staffing.
- **Bulk goods** = stackable cards (stack cap starts at **3**, up to **6**) and typed storage. HUD may show totals. **Items** = gear cards. **Local** = neighbor-only flows.
- Progression: day-one apples and bats, not ICBMs; deeper board setup → better quality. The camp stays a **mix** of crude and recovered work.
- Constructed **buildings are Location cards**. They enter play by finishing scarce blueprints, not a build menu — [blueprints.md](blueprints.md).
- **Scavenge world:** unique cards stay few. Scale-up adds diverse benches and storage, not eight smithies — [logistics.md](logistics.md).

---

## Naming

| Term | Meaning |
|------|---------|
| **Bulk goods** | Stackable cards — Meat, Wood, Plank, Iron ore, Iron bar, Fabric, Power Cells, later coal / fuel. **Food** is the resource group for edible cards such as Meat. Those cards carry feed and rot parameters. Ammunition is a consumable pack card |
| **Local** | Flows only between adjacent cards — e.g. Raw Power (not a HUD counter) |
| **Items** | Named gear and consumable cards. They can sit on the mat, in hand, or in a stack. Equipped kit nests in a character slot — [item.md](cards/item.md). Consumables are the spent-by-use branch — [item.md](cards/item.md#consumables) |
| **Nested farm cards** | Crop and animal cards inside Field or Pasture. They set production. Cap **9** per building — [location.md](cards/location.md#nested) |
| **Scrap** | Retired as a Resource name — split into **Iron bar** + **Fabric** |
| **Stockpile** | Totals of bulk goods; cards live in stacks and storage |

---

## Three forms of stuff

| Form | What | Where |
|------|------|--------|
| **Local** | Ephemeral, layout-forced | Between neighbors |
| **Bulk goods** | Amount matters; identical cards stack. Food also differs by card parameters | Resource seats, storage, HUD totals |
| **Items** | Identity + choice | Mat, hand, haul stack, or equipped character slot; some Locations later |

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

<a id="inventory"></a>
<a id="bulk-goods-stack--store"></a>

### Bulk goods (stack / store)

**Food** is the resource group for edible cards. Colony lose pressure still reads as Food 0. Cards in that group have a **feed value** and a **rot timer** — [item.md](cards/item.md#10-food).

One row is one bulk **card**. Click the card name to jump to that segment.

| # | Card | Group | Level | Availability | Frequency | Job | Source | Status |
|---|------|-------|-------|--------------|-----------|-----|--------|--------|
| 1 | [Meat](cards/item.md#101-meat) | Food | 1–60 | TBD | TBD | Raw food; feed value and rot | Hunt on Rural or Forest; Pasture livestock | Working |
| 2 | [Wood](cards/item.md#wood) | Timber | 1–60 | TBD | TBD | Sawmill input; build, craft, later fuel | [Forest](cards/location.md#forest) chop lumber | Working |
| 3 | [Iron ore](cards/item.md#iron-ore) | Ore | 1–60 | TBD | TBD | Smelter input | [Mine](cards/location.md#mine) mining | Working |
| 4 | [Iron bar](cards/item.md#iron-bar) | Refined | 1–60 | TBD | TBD | Structure, weapons, craft | City salvage, or Smelter from Iron ore | Working |
| 5 | [Fabric](cards/item.md#fabric) | Soft goods | 1–60 | TBD | TBD | Wear, cloth, leather sink | Suburbs; later Field fiber and Pasture wool | Working |
| 6 | [Power Cells](cards/item.md#power-cells) | Power | 1–60 | TBD | TBD | Packed portable power | Pack from Raw Power | Working |
| 7 | [Plank](cards/item.md#plank) | Timber | 1–60 | TBD | TBD | Sawmill output | [Sawmill](cards/location.md#sawmill) from Wood | Working |

Later bulk, not locked: coal, fuel, Parts, Chemicals. Ammunition is a consumable Item pack — [cards/item.md](cards/item.md#12-ammunition). Rare unique salvage stays an Item / blueprint card.

**Dual-use:** eat a Food-group card such as Meat now, or feed a Cook step that can change feed value, rot time, and quality; spend Wood / Iron bar / Fabric on buildings vs Items. Iron ore waits for the Smelter. Wood waits for the Sawmill.

<a id="meat"></a>

#### Meat

Food-group card. Hunt or Pasture livestock yields Meat. Edible, with feed value and a rot timer. Cook later can raise feed, rot time, and quality. Detail: [item.md](cards/item.md#101-meat).

**Status:** Working.

<a id="wood"></a>

#### Wood

Timber card. Forest chop lumber yields Wood. Sawmill input. Build, craft, and later fuel sink. Working Forest yield: **Wood ×1**.

**Status:** Working. Build costs TBD.

<a id="iron-ore"></a>

#### Iron ore

Raw ore card from Mine mining. Working Mine yield: **Iron ore ×2**. Smelter turns Iron ore into Iron bar. Working recipe: **Iron ore ×5 → Iron bar ×1**.

**Status:** Working.

<a id="iron-bar"></a>
<a id="metal"></a>

#### Iron bar

Refined or scavenged bar card. Structure, weapons, and craft sink. City salvage still yields Iron bar. Smelter makes Iron bar from Iron ore.

**Status:** Working.

<a id="plank"></a>

#### Plank

Sawn timber card. Sawmill turns Wood into Plank. Working recipe: **Wood ×1 → Plank ×1**.

**Status:** Working.

<a id="fabric"></a>

#### Fabric

Soft-goods card. Wear, cloth, and leather sink. Suburbs yield Fabric. Field fiber and Pasture wool can join later.

**Status:** Working.

<a id="power-cells"></a>

#### Power Cells

Packed portable power card. Fridge and machines spend these. Generator Raw Power packs into Power Cells.

**Status:** Working.

### Items

Quality-marked cards. Kit gear uses nine subcategories: Medkit, Helmet, Rations, Tool, Armor, Backpack, Melee, Ranged, Ammo. Consumables are Food-group cards, healing, and ammunition — [item.md](cards/item.md#consumables), loadout in [character.md](cards/character.md).

---

## Consumables

Food-group cards, healing, and ammunition cards are **Item consumables**. Food-group cards and healing live in [cards/item.md](cards/item.md#consumables). Ammunition lives in [cards/item.md](cards/item.md#12-ammunition).

Production still owns how those cards are made and moved: Rural / Field → Food-group goods, hunt / Pasture → Meat, later Cook, storage, and the Food chain below. Farming buildings and nested crop / animal cards live in [cards/location.md](cards/location.md#nested).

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
- **Named items** start with Broadsword, Hand Axe, and Cudgel. Broader named catalogs come later. Legendary is not a quality step.
- Blueprints still decide what the colony can make. Quality says how good the finished card is.
- Starter finds stay at **Crude** or **Plain** quality. Gates come from Location type and buildings online, not flat loot tables.
- Quality reads from the shared frame: wear, corner metal (none / steel / bronze / silver / gold), and a quality paper under the punched frame, with more tech as the step rises. The mark has to read even when cards are stacked. Detail: [gui.md](gui.md#card-chrome-shared).

Scavenge pattern: **Always** (reliable) + **independent chance outputs** on OUT (each % is per-cycle spawn chance, not a 100% exclusive table). Detail: [location.md](cards/location.md). Recipes: [cards/location.md](cards/location.md#external).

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

Item identity still sets the base (pipe vs rifle). Quality scales that base. Character params multiply combat results as already designed. If a later pass needs a wider numeric spread, stretch `step` or add ranks **on this same ladder** — do not add a second independent scale. Combat results stay whole numbers; a fraction rounds up — [cards/item.md](cards/item.md#combat-rounding).

Exact damage / armor / efficiency tables stay open for playtest.

---

## Build buildings (cards)

**External** Locations = claim/pick / explore (Rural, Suburbs, City, Forest, Mine…).  
**Buildings** = finish a blueprint, spend bulk goods, place a Location card on the grid (Field, Pasture, Granary, Workshop, Generator, …).

No traditional build menu. Unlocks come from recovered plans + people engineering them — [blueprints.md](blueprints.md). Leader capacity still limits how much board you can run. Smelter plan: **Iron bar ×10** and **Wood ×5** — [blueprints.md](blueprints.md#21-smelter). Other build costs TBD.

Early useful order (working, once plans exist): **Granary / Storage** → **Field** → **Pasture** when animals and feed exist → **Workshop** / **Cook** → **Generator**. Mine is an external harvest site, claimed or encountered.

---

## Chains (core)

Recipe triangle — [gameplay.md](gameplay.md#production-adjacency-recipes) · seats and stacks — [logistics.md](logistics.md):

1. Source · 2. Character on a worker seat · 3. Output seat / storage / next step

| Chain | Sketch |
|-------|--------|
| Food | Rural / Field crops → Food-group cards (Cook later can raise feed, rot time, and quality). Meat from hunt or Pasture can also feed hunger |
| Meat | Rural / Forest hunt or Pasture livestock → Meat → eat, store, or Cook |
| Wood | Forest chop lumber → Wood → Sawmill → Plank; also buildings, craft, later fuel |
| Plank | Wood through the Sawmill |
| Iron ore | Mine mining → Iron ore → Smelter → Iron bar |
| Iron bar | City salvage, or Iron ore through the Smelter → Workshop Items or buildings |
| Fabric | Suburbs / Field fiber / Pasture wool → Fabric → wear |
| Farming | Field crops and Pasture animals set production from the cards nested inside, up to 9 — [cards/location.md](cards/location.md#nested) |
| Power | Generator → Raw Power (Local) → pack → Power Cells |
| Gear | Find or Workshop (Iron bar and/or Fabric) → Item → equip character |

Extractors lean **single output**. Field and Pasture follow the nested cards inside them, so a mixed plot or mixed herd can give a mixed yield. Flexible crafters can gain selectable modes **later**.

---

## Farming

Crops, seeds, animals, Mill, Bakery, and food values: [farming.md](farming.md).

Farming is **Field** and **Pasture**. Both open like a person and take **cards in cards**, up to **9**. Nested cards set production. Detail: [cards/location.md](cards/location.md#nested).

- **Field:** crop cards inside. Different crops grow different resources.
- **Pasture:** animal cards inside. Needs **animal food adjacent**. Two or more of the same kind have a low chance to produce offspring.
- Scavenge stays the early source. Rural still forages Food. Forest chops lumber for Wood. Suburbs still give Fabric. Field and Pasture make those chains stable. Pasture livestock can yield Meat. Forest and Mine also have occasional scavenge.

---

## Later (parked — do not block MVP)

Ideas we like; not required for first playable loop. Hand/staging rules that support these live in [gameplay.md](gameplay.md#hand--staging-working).

### Blueprints: finish vs sell

Canon path: [blueprints.md](blueprints.md).

- Finding a blueprint → usually **hand** → **engineer**  
- Working reuse: uses = tier, linear. Each finish spends 1 use and makes a new card — [blueprints.md](blueprints.md)  
- Easy plans work on the board. Some plans need a Workshop  
- Output level = average level of the characters who worked the job  
- **Spare** uses or a spent paper may still be sellable later  
- Instance spares (extra cow, spare Item) → sell or keep

### Neighbors & trade

- Neighbors can be **friendly or hostile** — a **relationship / standing** matters  
- Trade: Resources, spare Items, spare animals; optional sell of duplicate blueprints  
- Wanderers = lighter one-shot trade / recruit / threat  
- Visit-neighbor as Location and/or Event — see [location.md](cards/location.md), [event.md](cards/event.md)  
- Per run, the neighbor set may be **lightly randomized** (small count, mixed attitudes). Force and Diplomatic endings later need these enclaves — [ip.md](ip.md)

### Other parked

- Ammunition recipes e.g. Iron bar (+ Chem) via Workshop / Armory — pack cards live in [cards/item.md](cards/item.md#12-ammunition)  
- **Parts**, Chemicals, richer roster unlocked by buildings  
- **Vehicles** + expedition Locations as adjacency hubs; cart / pickup as transporter — [logistics.md](logistics.md)
- Endgame tribe **~20–40** people, expedition spares, multi-ending landmarks — [ip.md](ip.md)  
- Blueprints, engineering, unlocks: [blueprints.md](blueprints.md)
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
- Meat feed and rot numbers; whether Meat counts toward the Food-0 lose
- Wood and Plank build / craft costs; further Smelter tune beyond the working Iron ore ×5 → Iron bar ×1
- Consumable catalogs and parameters — [cards/item.md](cards/item.md#open)
- Field / Pasture catalogs, animal food identity, and offspring chance — [cards/location.md](cards/location.md#open)
- Quality mark on the card, readable in a stack  
- Early storage: must Granary exist vs starter site drops stacks on a seat  
- Logistics opens: [logistics.md](logistics.md#open)
- Ammunition craft timing; Parts / Chem entry point — [cards/item.md](cards/item.md#12-ammunition)  
- Board-then-equip vs spawn-in-slot for crafted Items  
- Blueprint engineering details — [blueprints.md](blueprints.md#open)  
- Quality formula `step` and the damage / armor / efficiency tables  
- Neighbor standing meter vs discrete friendly/hostile tags  
- Whether selling a blueprint gives the buyer knowledge only as flavor or a real rival buff  

---

## Related

- [gameplay.md](gameplay.md) · [logistics.md](logistics.md) · [blueprints.md](blueprints.md) · [gui.md](gui.md) · [ip.md](ip.md) · [cards/location.md](cards/location.md) · [cards/item.md](cards/item.md) · [cards/character.md](cards/character.md) · [cards/event.md](cards/event.md)
