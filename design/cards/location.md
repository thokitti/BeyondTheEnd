# Card type: Location

Parent: [overview.md](../overview.md) · Gameplay: [gameplay.md](../gameplay.md)  
Structure: [_structure.md](_structure.md)

---

## Intro

Anything that **occupies a cell on the mat** and takes part in **adjacency recipes** (inputs / worker seats / output seats) — whether you assembled it from a blueprint or found / claimed it.

**Rebrand:** formerly “Building.” Constructed **buildings** are still the bulk of the catalog; they are now a **group** under Location, not the type name.

Shared rules: production while staffed / wounds cut work as they land / stacks and storage — [gameplay.md](../gameplay.md#production-adjacency-recipes), [logistics.md](../logistics.md), goods in [production.md](../production.md).

**Seats:** **4** orthogonal worker seats; **8** resource in/out seats.

Frame: shared mat master, Location brown body, name on top; recipe / seat face. Subtype icon for External vs Building can come later. Quality uses the same five steps as every other play card — [production.md](../production.md#progression--quality), [gui.md](../gui.md#card-chrome-shared).

---

## Catalog

1. External / scavenge sites  
  1.1 Rural  
  1.2 Suburbs  
  1.3 City  
  1.4 Visit a neighbor *(later)*  
  1.5 *(later: cave, scavenge town, …)*  
2. Buildings — production  
  2.1 Mine  
  2.2 Field  
  2.3 Pasture  
  2.4 Generator  
  2.5 Workshop  
  2.6 Smelter  
3. Buildings — logistics  
  3.1 Granary / Food storage  
  3.2 Ammo locker  
  3.3 Fridge / cold store  
  3.4 Cart / Pickup *(transporter; needs a driver)*  
4. Buildings — defense / shelter  
  *(no cards yet)*  

---

## 1. External / scavenge sites

Places you **encounter or claim**, not construct. Often the first Location after intro (pick 1 of 3). Multiple externals can sit on the mat over a run (“scavenge town,” “visit a neighbor,” “go down a cave”).

**Explore** an unknown site: stand adjacent until the timer finishes; leaving resets the timer. **Work** a known site: worker on a 4-seat, free to work — [gameplay.md](../gameplay.md#board-verbs). Outputs land as bulk cards on a chosen resource seat, up to the current stack cap — [logistics.md](../logistics.md). Scavenge can also yield scarce cards (Item, later blueprint) — [technology.md](../technology.md).

Shared for the three starters (working):

- Need a character on a **worker seat**; output needs a free resource seat or storage (early exception TBD).
- Pattern: **Always** (reliable every work) + **independent chance outputs** on the same OUT row. Each % is the likelihood that output spawns **that cycle** — chances do **not** sum to 100% and are not mutually exclusive.
- Prefer **Farming** (Rural), **Labor** (all), light **Crafting** on finds.
- Reward tables below are still the early sketch. Play cards use the shared quality scale — [production.md](../production.md#progression--quality).
- Face: if it’s not on OUT, it doesn’t drop here — no separate Never list on the card.
- Face layout (runtime): up to **3 icons** (**1 IN + 2 OUT** typical); see [gui.md](../gui.md#card-chrome-shared).
- **Exhaustion (open):** taper later so they don’t replace buildings forever.
- Soft skill: matching character skill may bump Always by +1 (tune later).

### 1.1 Rural

- **Id:** `location.external.rural`
- **Theme:** Orchards, game, timber. Eat well, poor tech.
- **Prefer:** Farming, Labor.
- **Always:** **+2 Food**
- **Chances (independent):**

| Chance | Result |
|--------|--------|
| 15% | **+1 Fabric** |
| 15% | **Random Item** (`?`) |

- **Status:** Working — post-intro choice.

### 1.2 Suburbs

- **Id:** `location.external.suburbs`
- **Theme:** Houses, sheds, garage. Flexible start.
- **Prefer:** Labor, light Crafting.
- **Always:** **+1 Food** and **+1 Fabric**
- **Chances (independent):**

| Chance | Result |
|--------|--------|
| 15% | **+1 Food** |
| 15% | **+1 Metal** |
| 15% | **Random Item** (`?`) |

- **Status:** Working — post-intro choice.

### 1.3 City

- **Id:** `location.external.city`
- **Theme:** Wrecks and shops. Metal rich, hungry.
- **Prefer:** Labor, Crafting.
- **Always:** **+2 Metal**
- **Chances (independent):**

| Chance | Result |
|--------|--------|
| 15% | **+1 Metal** |
| 15% | **+1 Food** |
| 10% | **+1 Power Cell** |
| 10% | **Random Item** (`?`) |

- **Status:** Working — post-intro choice.

**Pick in one line:** Rural = Food (+Fabric spice); Suburbs = Food+Fabric (+Metal spice); City = Metal / kit, accept food pressure.

### 1.4 Visit a neighbor *(later)*

- **Id:** `location.external.neighbor` (or event-spawned — open)
- **Role:** Persistent (or recurring) other enclave. **Relationship** friendly ↔ hostile gates trade, help, and whether the visit is opportunity or fight.
- **Trade (intent):** sell Resources, spare Items, spare animals; sell **duplicate blueprints** after the colony has **engineered** them. Blueprints are finished knowledge; cows/items are instance goods — see [production.md](../production.md#blueprints-learn-vs-sell).
- **Status:** Parked — not required for starter three.

---

## 2. Buildings — production

**Engineered** Location cards: finish a blueprint, spend bulk goods, place on the mat ([technology.md](../technology.md), [production.md](../production.md#build-buildings-cards)). Need worker seats, resource seats, and storage rules as designed — [logistics.md](../logistics.md). **Field** and **Pasture** hold nested production cards, up to **9** inside — [farming.md](farming.md). Other Locations may take nested cards later.

### 2.1 Mine

- **Id:** `location.building.mine`
- **Role:** Stable **Metal** source.
- **Status:** Stub — recipe numbers TBD.

### 2.2 Field

- **Id:** `location.building.field`
- **Role:** Crop production. Open the Field and plant up to **9** crop cards. Those crops set the resources it grows — [farming.md](farming.md#11-field).
- **Replaces:** the old abstracted **Farm** stub (`location.building.farm`).
- **Status:** Working framework.

### 2.3 Pasture

- **Id:** `location.building.pasture`
- **Role:** Livestock production. Open the Pasture and keep up to **9** animal cards. Needs **animal food adjacent**. Two or more of the same kind have a low chance to produce offspring — [farming.md](farming.md#12-pasture).
- **Status:** Working framework.

### 2.4 Generator

- **Id:** `location.building.generator`
- **Role:** Emits **Local** Raw Power to adjacent consumers.
- **Status:** Stub.

### 2.5 Workshop

- **Id:** `location.building.workshop`
- **Role:** Spend **Metal** and/or **Fabric** → **Items** (quality-capped); possible win landmark.
- **Status:** Stub.

### 2.6 Smelter

- **Id:** `location.building.smelter`
- **Role:** Camp melt. Concentrate scrap metal into bars (**Metal ×2 → Metal ×1** working). Fiction: scraps in, poured metal out. Output is Metal cards on a resource seat.
- **Face (demo):** real IN chip (not empty); Always OUT ×1. **More recipes later** (other melts / combinations) — active recipe + live staffing overlays TBD.
- **Prefer:** Crafting, Labor.
- **Status:** Demo card in Cards gallery; plate `plate-smelter-krea-style-v1.png`.

---

## 3. Buildings — logistics

Open like a character: closed = fill cue; open = cards inside. Detail: [logistics.md](../logistics.md).

### 3.1 Granary / Food storage

- **Id:** `location.building.granary`
- **Role:** Hold Food cards. Working cap **20**. Food parameters live on the consumable card — [consumables.md](consumables.md#1-food). How granary storage affects a food card’s rot timer stays open.
- **Status:** Working.

### 3.2 Ammo locker

- **Id:** `location.building.ammo-locker`
- **Role:** Hold ammunition cartridge cards off the open mat — [ammunition.md](ammunition.md).
- **Status:** Working — catalog later.

### 3.3 Fridge / cold store

- **Id:** `location.building.fridge`
- **Role:** Hold Food (maybe meds). Working cap **20**. Spends a **Power Cell** every now and then; unpowered → capacity drop and/or spoil. Food rot timers are the spoil clock; how fridge power changes that timer stays open.
- **Status:** Working.

### 3.4 Cart / Pickup

- **Id:** `location.vehicle.cart` *(working id)*
- **Role:** Transporter when a character stands on a worker seat beside it. Can take a store order (output → Granary).
- **Status:** Working.

---

## 4. Buildings — defense / shelter

*(No cards listed yet.)*

---

## Notes

### Open

- Exact MVP lists and recipe tables.
- Exhaustion / taper for external scavenge so they don’t replace buildings forever.
- Post-intro: force pick among 1.1–1.3 before board (see [gui.md](../gui.md) flow later).
- Neighbor: keep as Location vs Event that spawns a Location; how standing is tracked and shown.
- Early output exception for starter externals.
- Storage caps; fridge power interval.
- Field and Pasture catalogs, yields, and animal-food identity — [farming.md](farming.md#open).

### Related

- [production.md](../production.md) · [farming.md](farming.md) · [logistics.md](../logistics.md) · [technology.md](../technology.md) · [blueprints.md](../blueprints.md) · [character.md](character.md) · [gui.md](../gui.md) · [event.md](event.md) · [story.md](story.md)
