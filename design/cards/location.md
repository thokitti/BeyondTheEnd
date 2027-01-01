# Card type: Location

Parent: [overview.md](../overview.md) · Gameplay: [gameplay.md](../gameplay.md)  
Structure: [_structure.md](_structure.md)

---

<a id="intro"></a>

## 1. Intro

A **Location** is a play card. This document defines Location cards and lists the current roster.

A Location occupies a cell on the mat and takes part in adjacency recipes. It can be claimed, encountered, or engineered from a blueprint. Named cards sit in the tables below.

Each Location has **4** worker seats and **8** resource seats. Each Location has one **quality**: Crude, Plain, Good, Superior, or Pristine — [production.md](../production.md#progression--quality). Each Location also has a **level**. Starter sites sit at **level 1**. Live location frames follow location level on the same working bands as characters: **1–12** Crude, **13–24** Plain, **25–36** Good, **37–48** Superior, **49–60** Pristine. The Iron Man quality-ladder gallery faces keep a fixed tier so every frame can still be judged. The face shows the metal level marker in the top-right well. Producing and harvesting Locations start at a **1 minute** work cycle — [4.1 Work time](#work-time).

**Field** and **Pasture** hold nested production cards, up to **9** inside. Nested crop and animal cards live under [Nested farm cards](#nested).

Production buildings carry the same 3×3 open mark as a character, on the top-right of the art window. The closed mark stays white and static. Clicking that mark opens an inventory plane split in two. The upper band is a compact 3×3: the building sits in the middle, and the eight fields around it match the **8** resource seats. Each of those fields is a toggle shown with arrows or a none icon: **Both**, **In**, **Out**, or **None**. Default is Both. A click cycles Both, In, Out, None. In and Both seats can feed a cycle. Out and Both seats can take finished goods. None seats are ignored by that building’s consume and output. Worker seats stay on the **4** sides even when a field is none for resources. The lower band holds **3** reserved card slots for later blueprint and upgrade use. Those slots do not take cards yet. Hovering a closed production building on the mat lights the ground around it, one small warm glow centered on each goods mark. Idle marks share one pale color. Side and corner marks share one shape, turned to face their seat. Every seat’s marks sit equally close to the card edge. The person and goods mark of one side form a tight pair on a shared center line, centered on that side, and each corner mark hugs its corner. Pale marks in the gaps show the full setup: a chevron pointing away from the building for Out, one pointing at it for In, both for Both, and a faint flat bar with no glow for None. A small person marks the four worker seats. The light fades in, and neighboring cards cover the glow but not the marks. While a production building is held, its marks stay hidden, except where the aimed slot puts it next to a card that would contribute: a free worker on a side seat, or an item its recipe uses on an In or Both seat. That one icon then lights up green on the held card’s edge. The same icon lights on a production building on the mat when a held card is aimed at a seat where it would contribute, also when it would join a stack there. Blocked slots light nothing. Explore locations and blueprints show the same marks from their own rules: an explore location has a person on each side and Out on every seat, and a blueprint has a person on each side and In on every seat. A blueprint that needs no goods shows only the people. A blueprint material that is already filled no longer lights. On hover, icons in play are green: the person where someone on that seat can work there, and the In arrow where an item the card uses lies on that seat. On a Both seat only the inward arrow turns green. An Out arrow is red where finished goods cannot land now: a person or another card is in the way, the stack there is full, or the cell is off the mat. On a Both seat only the outward arrow turns red. The building’s own input on a Both seat does not count as in the way. The same light stays on while that building’s seat faceplate is open, and they follow each field toggle. Moving chevrons stay on live contribution.

Frame: by use and tier ([frames.md](../frames.md#location-frames)). External sites glow green, our own buildings glow amber. Name on top, recipe / seat face — [overview.md](../overview.md#card-types-mvp), [gui.md](../gui.md#card-chrome-shared).

---

<a id="toc"></a>

## 2. TOC

1. [Intro](#intro)
2. [TOC](#toc)
3. [Tables](#tables)
  3.1 [External](#tables-external)
  3.2 [Production](#tables-production)
  3.3 [Nested farm cards](#tables-nested)
  3.4 [Logistics](#tables-logistics)
  3.5 [Defense](#tables-defense)
  3.6 [Later](#tables-later)
4. [External](#external)
  4.1 [Work time](#work-time)
  4.2 [Starter pick](#starter-pick)
  4.3 [Rural](#rural)
  4.4 [Suburbs](#suburbs)
  4.5 [City](#city)
  4.6 [Forest](#forest)
  4.7 [Mine](#mine)
  4.8 [Visit a neighbor](#visit-a-neighbor)
5. [Production](#production)
  5.1 [Field](#field)
  5.2 [Pasture](#pasture)
  5.3 [Generator](#generator)
  5.4 [Workshop](#workshop)
  5.5 [Smelter](#smelter)
  5.6 [Sawmill](#sawmill)
  5.7 [Workbench](#workbench)
6. [Nested farm cards](#nested)
  6.1 [Crop](#crop)
  6.2 [Animal](#animal)
7. [Logistics](#logistics)
  7.1 [Granary](#granary)
  7.2 [Ammo locker](#ammo-locker)
  7.3 [Fridge](#fridge)
  7.4 [Cart / Pickup](#cart-pickup)
8. [Defense](#defense)
9. [Later](#later)
10. [Notes](#notes)
  10.1 [Open](#open)
  10.2 [Related](#related)

---

<a id="tables"></a>
<a id="inventory"></a>
<a id="catalog"></a>

## 3. Tables

One row is one **card**. Click the card name to jump to that segment. Each category keeps its own table, so the columns can match that category. Every table carries **Availability** and **Frequency**.

<a id="tables-external"></a>

### 3.1 External

| # | Card | Id | Availability | Frequency | Job | Time | Out / hold | Status |
|---|------|----|--------------|-----------|-----|------|------------|--------|
| 4.3 | [Rural](#rural) | `location.external.rural` | Claim / starter pick | TBD | Scavenge | **1 min** | Always **+2 Food**. 15% Fabric. 15% Item | Working |
| 4.4 | [Suburbs](#suburbs) | `location.external.suburbs` | Claim / starter pick | TBD | Scavenge | **1 min** | Always **+1 Food** and **+1 Fabric**. 15% Food. 15% Iron bar. 15% Item | Working |
| 4.5 | [City](#city) | `location.external.city` | Claim / starter pick | TBD | Scavenge | **1 min** | Always **+2 Iron bar**. 15% Iron bar. 15% Food. 10% Power Cell. 10% Item | Working |
| 4.6 | [Forest](#forest) | `location.external.forest` | Claim / encounter | TBD | Chop lumber | **1 min** | Always **Wood ×1**. Occasional scavenge: Meat and odd finds | Working |
| 4.7 | [Mine](#mine) | `location.external.mine` | Claim / encounter | TBD | Mining | **1 min** | Always **Iron ore ×2**. Occasional scavenge | Working |
| 4.8 | [Visit a neighbor](#visit-a-neighbor) | `location.external.neighbor` | Encounter | TBD | Trade / relation | — | Trade, help, or fight | Parked |

Chance percents on externals are **independent** per work cycle. They do not sum to 100%. **Time** is the base work cycle. Worked Locations start at **1 min**.

<a id="tables-production"></a>

### 3.2 Production

| # | Card | Id | Availability | Frequency | Job | Time | In | Out | Nested | Status |
|---|------|----|--------------|-----------|-----|------|----|-----|--------|--------|
| 5.1 | [Field](#field) | `location.building.field` | Blueprint | TBD | Grow crops | **1 min** | Crop cards inside | Crop goods | Up to 9 crops | Framework |
| 5.2 | [Pasture](#pasture) | `location.building.pasture` | Blueprint | TBD | Keep animals | **1 min** | Animal food adjacent | Meat, wool, other animal yield | Up to 9 animals | Framework |
| 5.3 | [Generator](#generator) | `location.building.generator` | Blueprint | TBD | Emit power | **1 min** | Open | Local Raw Power | — | Stub |
| 5.4 | [Workshop](#workshop) | `location.building.workshop` | Blueprint | TBD | Craft Items | **1 min** | Iron bar and/or Fabric | Items | — | Stub |
| 5.5 | [Smelter](#smelter) | `location.building.smelter` | Blueprint | TBD | Smelt ore | **1 min** | **Iron ore ×5** | **Iron bar ×1** | — | Working |
| 5.6 | [Sawmill](#sawmill) | `location.building.sawmill` | Blueprint | TBD | Cut wood | **1 min** | **Wood ×1** | **Plank ×1** | — | Working |
| 5.7 | [Workbench](#workbench) | `location.building.workbench` | Blueprint | TBD | Build advanced blueprints | Set by the blueprint | Set by the blueprint | Set by the blueprint | 1 blueprint | Card in demo |

<a id="tables-nested"></a>

### 3.3 Nested farm cards

Crop and animal cards live inside Field or Pasture. They set production. Named crop and animal lists stay TBD.

| # | Card | Id | Host | Availability | Frequency | Job | Nested cap | Status |
|---|------|----|------|--------------|-----------|-----|------------|--------|
| 6.1 | [Crop](#crop) | `farming.crop.*` | [Field](#field) | TBD | TBD | One planted crop; kind sets the slot yield | Up to 9 in a Field | Framework |
| 6.2 | [Animal](#animal) | `farming.animal.*` | [Pasture](#pasture) | TBD | TBD | One kept animal; kind sets yield; same-kind pairs can breed | Up to 9 in a Pasture | Framework |

<a id="tables-logistics"></a>

### 3.4 Logistics

| # | Card | Id | Availability | Frequency | Job | In | Hold | Nested | Status |
|---|------|----|--------------|-----------|-----|----|------|--------|--------|
| 7.1 | [Granary](#granary) | `location.building.granary` | Blueprint | TBD | Store Food | Food cards | Hold, cap **20** | Open storage | Working |
| 7.2 | [Ammo locker](#ammo-locker) | `location.building.ammo-locker` | Blueprint | TBD | Store ammo | Ammo packs | Hold packs | Open storage | Working |
| 7.3 | [Fridge](#fridge) | `location.building.fridge` | Blueprint | TBD | Cold store | Food; Power Cell over time | Hold, cap **20** | Open storage | Working |
| 7.4 | [Cart / Pickup](#cart-pickup) | `location.vehicle.cart` | Find / place | TBD | Haul | Driver on a worker seat | Move stacks | — | Working |

<a id="tables-defense"></a>

### 3.5 Defense

| # | Card | Availability | Frequency | Job | Status |
|---|------|--------------|-----------|-----|--------|
| — | *(no named defense cards yet)* | — | — | — | No named cards yet |

<a id="tables-later"></a>

### 3.6 Later

Named in other docs, not Location cards in this inventory yet.

| Name | Where it appears | Note |
|------|------------------|------|
| Cave, scavenge town | [External](#external) | Later externals |
| Cook / Bakery | [production.md](../production.md) | Later food line: feed value, rot, quality |
| Armory | [production.md](../production.md) | Later ammunition recipes |
| Crate / general store | [logistics.md](../logistics.md) | Early mixed stash, smaller cap |
| Smithy | [blueprints.md](../blueprints.md) | Plan example; Workshop is the current craft bench |

Promote a row into a category table when the card is real.

---

<a id="external"></a>
<a id="1-external--scavenge-sites"></a>

## 4. External

Places you **encounter or claim**. Often the first Location after intro. Multiple externals can sit on the mat over a run. Rural, Suburbs, and City are scavenge sites. Forest chops lumber and Mine extracts ore; both also have occasional **Scavenge**.

**Explore** an unknown site: stand adjacent until the timer finishes; leaving resets the timer. A running explore shows the shared radial overlay on the Location picture — [clock.md](../clock.md#timed-job-overlay). **Work** a known site: worker on a 4-seat, free to work — [gameplay.md](../gameplay.md#board-verbs). Outputs land as bulk cards on a chosen resource seat, up to the current stack cap — [logistics.md](../logistics.md). **Scavenge** is a Location verb. A site that lists it can yield scarce cards (Item, later blueprint) — [blueprints.md](../blueprints.md). A traveling pack can add extra scavenge cards on those sites — [item.md](item.md#backpack).

Shared starter pattern: **Always** every successful work, plus independent chance outputs on the same OUT row. Each % is the likelihood that output spawns **that cycle**. Face: if it is not on OUT, it does not drop here. Runtime face budget: up to **3** icons — [gui.md](../gui.md#card-chrome-shared).

- Need a character on a **worker seat**; output needs a free resource seat or storage (early exception TBD).
- Prefer **Farming** (Rural), **Labor** (all), light **Crafting** on finds.
- Play cards use the shared quality scale — [production.md](../production.md#progression--quality).
- **Exhaustion (open):** taper later so they do not replace buildings forever.
- Soft skill: matching character skill may bump Always by +1 (tune later).

<a id="camp-edge"></a>

**Camp edge.** Every external lies outside the camp and only works from the **outermost row of spaces**, where a path leads out to it — [terrain.md](../terrain.md#paths-out).

- It can lie further in, but does nothing there. It shows the red ring, and hover says **Too far from the edge**.
- A place keeps working where it lies when the camp grows past it. Once moved, it must go to the edge again.
- The starter Location begins at the left edge, with the first character beside it.
- Buildings can stand anywhere.
- **Each work cycle out there is a trip.** The workers and the Location card stay put until it ends. Dragging one of them reserves a space with a countdown — [combat.md](../combat.md#away).
- Someone out at one place cannot help at another.

<a id="work-time"></a>

### 4.1 Work time

Every producing or harvesting Location starts at **1 minute** per work cycle.

- The cycle runs while a fit character staffs a worker seat and the clock runs.
- **Pause** stops the cycle. **Space** toggles pause — [clock.md](../clock.md).
- Inputs are consumed at cycle start. Pulling an input mid-cycle does not affect the current cycle. The next cycle needs the input.
- A stalled cycle **keeps** remaining time. A fit worker back on a seat continues from that remainder.
- If no output position is free, or required inputs are missing, production is blocked. It resumes immediately when a seat and the inputs are available.
- A running cycle shows the shared radial overlay on the Location picture. Idle hides the ring. Pause keeps the ring frozen. A blocked staffed Location keeps a red ring with frozen time; hover names the problem — [clock.md](../clock.md#timed-job-overlay).
- When the minute completes, Always output lands, then each chance rolls.
- Skill, extra workers, tools, or later card identity can shorten or lengthen a cycle. The start value stays **1 minute**.
- Storage holds cards and does not run this cycle. Cart haul time stays open. Explore of an unknown site is a separate timer.

| Kind | Base time |
|------|-----------|
| External scavenge / chop lumber / mining | **1 min** |
| Production building | **1 min** |
| Storage | none |
| Cart / Pickup | haul time TBD |
| Visit a neighbor | encounter, not a work cycle |

<a id="starter-pick"></a>

### 4.2 Starter pick

Post-intro, pick 1 of 3:

| Card | One-line pick |
|------|----------------|
| [Rural](#rural) | Food, with Fabric spice. Hunt can also turn up Meat |
| [Suburbs](#suburbs) | Food and Fabric, with Iron bar spice |
| [City](#city) | Iron bar and kit; accept food pressure |

<a id="rural"></a>
<a id="11-rural"></a>

### 4.3 Rural

- **Id:** `location.external.rural`
- **Theme:** Visit the countryside to see what you find.
- **Prefer:** Farming, Labor.
- **Always:** **+2 Food**
- **Chances (independent):**

| Chance | Result |
|--------|--------|
| 15% | **+1 Fabric** |
| 15% | **Random Item** (`?`) |

Hunt can also turn up **Meat**. That chance stays TBD beside the table above.

- **Demo:** `plate-rural-krea-style-v1.png`
- **Time:** **1 min**
- **Status:** Working — post-intro choice.

<a id="suburbs"></a>
<a id="12-suburbs"></a>

### 4.4 Suburbs

- **Id:** `location.external.suburbs`
- **Theme:** Visit the suburbs to see what you find.
- **Prefer:** Labor, light Crafting.
- **Always:** **+1 Food** and **+1 Fabric**
- **Chances (independent):**

| Chance | Result |
|--------|--------|
| 15% | **+1 Food** |
| 15% | **+1 Iron bar** |
| 15% | **Random Item** (`?`) |

- **Demo:** `plate-suburbs-krea-style-v1.png`
- **Time:** **1 min**
- **Status:** Working — post-intro choice.

<a id="city"></a>
<a id="13-city"></a>

### 4.5 City

- **Id:** `location.external.city`
- **Theme:** Visit the city to see what you find.
- **Prefer:** Labor, Crafting.
- **Always:** **+2 Iron bar**
- **Chances (independent):**

| Chance | Result |
|--------|--------|
| 15% | **+1 Iron bar** |
| 15% | **+1 Food** |
| 10% | **+1 Power Cell** |
| 10% | **Random Item** (`?`) |

- **Demo:** `plate-city-krea-style-v1.png`
- **Time:** **1 min**
- **Status:** Working — post-intro choice.

<a id="forest"></a>
<a id="14-forest"></a>

### 4.6 Forest

- **Id:** `location.external.forest`
- **Role:** External harvest site. Same job shape as [Mine](#mine): a stable extractor you staff. Claimed or encountered, not built from a blueprint.
- **Verbs:** **Chop lumber** is the main job. **Scavenge** is occasional.
- **Theme:** Timber, forage, undergrowth. Mainly chop lumber. Odd finds also turn up.
- **Prefer:** Farming, Labor.
- **Time:** **1 min**
- **Always:** **Wood ×1** from chop lumber.
- **Scavenge (occasional, independent):** **Meat** from hunt, plus odd stuff popping up. Table TBD. Working lean: Meat, a scarce Item, and a rarer odd find that is not the lumber line. A traveling pack can add extra cards when this scavenge pays — [item.md](item.md#traveling-scale).
- **Enter:** claim or encounter during a run. Not part of the post-intro pick of Rural / Suburbs / City.
- **Demo:** `plate-forest-krea-style-v1.png`
- **Status:** Working. Scavenge table TBD.

<a id="mine"></a>
<a id="21-mine"></a>
<a id="47-mine"></a>

### 4.7 Mine

- **Id:** `location.external.mine`
- **Role:** External harvest site. Same job shape as [Forest](#forest): a stable **Iron ore** extractor you staff. Claimed or encountered, not built from a blueprint.
- **Verbs:** **Mining** is the main job. **Scavenge** is occasional.
- **Time:** **1 min**
- **Always:** **Iron ore ×2** from mining. Smelter turns Iron ore into Iron bar — [production.md](../production.md).
- **Scavenge (occasional, independent):** Table TBD. Working lean: scrap, a scarce Item, and a rarer odd find that is not the ore line. A traveling pack can add extra cards when this scavenge pays — [item.md](item.md#traveling-scale).
- **Enter:** claim or encounter during a run. Not part of the post-intro pick of Rural / Suburbs / City.
- **Demo:** `plate-mine-krea-style-v1.png`
- **Status:** Working. Scavenge table TBD.

<a id="visit-a-neighbor"></a>
<a id="15-visit-a-neighbor-later"></a>

### 4.8 Visit a neighbor *(later)*

- **Id:** `location.external.neighbor` (or event-spawned — open)
- **Role:** Persistent or recurring other enclave. **Relationship** friendly ↔ hostile gates trade, help, and whether the visit is opportunity or fight.
- **Trade (intent):** sell Resources, spare Items, spare animals; sell **duplicate blueprints** after the colony has engineered them — [production.md](../production.md#blueprints-learn-vs-sell).
- **Status:** Parked — not required for the starter three.

---

<a id="production"></a>
<a id="2-buildings--production"></a>

## 5. Production

**Engineered** Location cards: finish a blueprint, spend bulk goods, place on the mat — [blueprints.md](../blueprints.md), [production.md](../production.md#build-buildings-cards). Need worker seats, resource seats, and storage rules as designed — [logistics.md](../logistics.md). Work cycle starts at **1 minute** — [4.1 Work time](#work-time).

**Field** and **Pasture** hold nested production cards, up to **9** inside. Open the building the same way you open a person. The inside is a **3×3**. Empty slots are normal. Those nested cards are the production recipe. Nested card rules live under [Nested farm cards](#nested). Other Locations may take nested cards later.

Other production buildings open a split inventory plane: a compact 3×3 sets whether each neighbor is Both, In, Out, or None for resources, and three reserved card slots sit below.

One Field or one Pasture is capped at nine. Growth means more buildings, or fuller buildings. Board space still matters.

<a id="field"></a>
<a id="22-field"></a>
<a id="11-field"></a>

### 5.1 Field

- **Id:** `location.building.field`
- **Role:** Crop production. Open the Field and plant up to **9** [crop](#crop) cards. Those crops set the resources it grows.
- **Inside:** up to **9** crop cards.
- **Replaces:** the old abstracted **Farm** stub (`location.building.farm`).
- **Output:** the planted crops set the resource. A Field can grow Food, plant fiber for Fabric, herbs for first aid, fodder for animal food, or another later crop good.
- **Mix:** a Field can be a pure stand or a mixed plot. More of the same crop raises that output. Different crops split the Field’s yield.
- **Time:** **1 min**
- **Status:** Working framework. Crop catalog and numbers TBD.

<a id="pasture"></a>
<a id="23-pasture"></a>
<a id="12-pasture"></a>

### 5.2 Pasture

- **Id:** `location.building.pasture`
- **Role:** Livestock production. Open the Pasture and keep up to **9** [animal](#animal) cards.
- **Inside:** up to **9** animal cards. Each animal stays bound to that one Pasture.
- **In:** **animal food must be adjacent.** The Pasture consumes that feed from a resource seat, like any other input. No feed on a seat, no livestock work.
- **Out:** each animal produces by its kind. Sheep lean wool, which can become Fabric. Cows lean Meat. A mixed Pasture gives a mixed yield.
- **Breeding:** two or more animals of the **same kind** in the same Pasture have a **low chance** to produce offspring. One animal still works. A matching pair is what can grow the herd.
- **Newborn:** needs a free slot inside that Pasture. At nine cards the Pasture is full, and a birth has nowhere to land.
- **Time:** **1 min**
- **Status:** Working framework. Animal catalog, offspring chance, and feed identity TBD.

<a id="generator"></a>
<a id="24-generator"></a>

### 5.3 Generator

- **Id:** `location.building.generator`
- **Role:** Emits **Local** Raw Power to adjacent consumers — [production.md](../production.md#local).
- **In / out:** recipe and fuel TBD. Raw Power is a neighbor link, not a HUD counter.
- **Time:** **1 min**
- **Status:** Stub.

<a id="workshop"></a>
<a id="25-workshop"></a>

### 5.4 Workshop

- **Id:** `location.building.workshop`
- **Role:** Spend **Iron bar** and/or **Fabric** → **Items**, quality-capped. Possible win landmark.
- **In / out:** exact recipes TBD. Crafted Items land as cards — [item.md](item.md).
- **Time:** **1 min**
- **Status:** Stub.

<a id="smelter"></a>
<a id="26-smelter"></a>

### 5.5 Smelter

- **Id:** `location.building.smelter`
- **Role:** Smelt **Iron ore** into **Iron bar**. Scrap melts can stay a later recipe.
- **Theme:** Camp fire and scrap.
- **Prefer:** Crafting, Labor.
- **In:** **Iron ore ×5**
- **Always:** **Iron bar ×1**
- **Plan:** [Smelter](../blueprints.md#21-smelter) — own blueprint card. Finish that plan to make this Location.
- **Demo:** `plate-smelter-krea-style-v1.png`
- **Time:** **1 min**
- **Status:** Working recipe.

<a id="sawmill"></a>

### 5.6 Sawmill

- **Id:** `location.building.sawmill`
- **Role:** Cut **Wood** into **Plank**.
- **Theme:** Open shed, sawdust, stacked logs.
- **Prefer:** Labor, Crafting.
- **In:** **Wood ×1**
- **Always:** **Plank ×1**
- **Demo:** `plate-sawmill-krea-style-v1.png`
- **Time:** **1 min**
- **Status:** Working recipe.

<a id="workbench"></a>

### 5.7 Workbench

- **Id:** `location.building.workbench`
- **Role:** Turns advanced blueprints into real things. It has no recipe of its own; the blueprint placed inside sets the job.
- **Tier:** 2 and up. Starts at **level 13**, Plain.
- **Inside:** one blueprint, in the bottom-left slot of the open building.
- **Prefer:** Engineering.
- **Demo:** `plate-workbench-v1.png`
- **Status:** Card in demo. Blueprint slot not built yet.

---

<a id="nested"></a>
<a id="farming"></a>

## 6. Nested farm cards

Suggested crops, seeds, animals, feed, yields, and the Mill and Bakery: [farming.md](../farming.md).

These cards live inside Field or Pasture. They set production. Nested animal and crop cards live **inside** that one building. They are instance cards. Other people and Events stay on the mat.

The closed Field or Pasture still sits on the mat with the usual **4** worker seats and **8** resource seats. People staff it. Goods go in and out on the resource seats. The inside decides what those seats are working toward.

Shared Location rules: worker seats, resource seats, stacks, and storage — [logistics.md](../logistics.md). Field and Pasture start at the shared **1 minute** Location cycle — [4.1 Work time](#work-time).

<a id="crop"></a>
<a id="21-crop"></a>

### 6.1 Crop

- **Id:** `farming.crop.*` *(catalog later)*
- **Host:** [Field](#field)
- **Role:** One planted crop. The crop kind sets what that slot contributes.
- **Working examples:** Food crops, plant fiber, herbs, fodder.
- **Availability / Frequency:** TBD
- **Status:** Framework. First crop list TBD.

<a id="animal"></a>
<a id="22-animal"></a>

### 6.2 Animal

- **Id:** `farming.animal.*` *(catalog later)*
- **Host:** [Pasture](#pasture)
- **Role:** One kept animal. Kind sets yield. Same-kind pairs can breed.
- **Working examples:** sheep, cow.
- **Bound:** one Pasture only. A found animal goes to **hand**, then into a Pasture with a free slot — [gameplay.md](../gameplay.md#hand--staging-working).
- **Availability / Frequency:** TBD
- **Status:** Framework. First animal list TBD.

---

<a id="logistics"></a>
<a id="3-buildings--logistics"></a>

## 7. Logistics

Open like a character: closed = fill cue; open = cards inside. Detail: [logistics.md](../logistics.md). Storage holds cards and does not run the work cycle — [4.1 Work time](#work-time).

<a id="granary"></a>
<a id="31-granary"></a>

### 7.1 Granary

- **Id:** `location.building.granary`
- **Also called:** Granary / Food storage
- **Role:** Hold Food and Meat cards. Working cap **20**.
- **Food:** feed value and rot timer live on the consumable card — [item.md](item.md#10-food). How granary storage affects rot stays open.
- **Status:** Working.

<a id="ammo-locker"></a>
<a id="32-ammo-locker"></a>

### 7.2 Ammo locker

- **Id:** `location.building.ammo-locker`
- **Role:** Hold ammunition packs off the open mat — [item.md](item.md#12-ammunition).
- **Cap:** TBD.
- **Status:** Working — catalog later.

<a id="fridge"></a>
<a id="33-fridge"></a>

### 7.3 Fridge

- **Id:** `location.building.fridge`
- **Also called:** Fridge / cold store
- **Role:** Hold Food and Meat, maybe meds. Working cap **20**.
- **Power:** spends a **Power Cell** every now and then. Unpowered → capacity drop and/or spoil.
- **Food:** rot timers are the spoil clock. How fridge power changes that timer stays open. Healing cards do not rot.
- **Status:** Working.

<a id="cart-pickup"></a>
<a id="34-cart--pickup"></a>

### 7.4 Cart / Pickup

- **Id:** `location.vehicle.cart` *(working id)*
- **Role:** Transporter when a character stands on a worker seat beside it. Can take a store order (output → Granary).
- **Haul:** move a stack from one resource seat / cell to another. Stop when the target storage is full.
- **Status:** Working. Move speed and haul size TBD — [logistics.md](../logistics.md#carts--transport).

---

<a id="defense"></a>
<a id="4-buildings--defense--shelter"></a>

## 8. Defense

Defense stays a per-card action on Locations that can be attacked. A wall, shelter, or watch post would land here when written.

No named defense cards yet.

---

<a id="later"></a>

## 9. Later

Named in other docs, not Location cards in this inventory yet. The roster sits in [3.6 Later](#tables-later). Promote a name when the card is real.

---

<a id="notes"></a>

## 10. Notes

<a id="open"></a>

### 10.1 Open

- Exact MVP recipe tables for Generator, Workshop, Field, and Pasture.
- Forest and Mine scavenge chance tables.
- Whether any Location later leaves the **1 minute** base time.
- Exhaustion / taper for external scavenge so they do not replace buildings forever.
- Post-intro: force pick among Rural, Suburbs, and City before board.
- Neighbor: keep as Location vs Event that spawns a Location; how standing is tracked and shown.
- Early output exception for starter externals.
- Storage caps; fridge power interval; ammo locker cap.
- Field and Pasture catalogs, yields, and animal-food identity.
- Whether animal food is colony Food, or a Field crop such as fodder.
- Exact offspring chance, and the breed check interval.
- First crop and animal catalogs and yields.
- Whether wool, milk, and fiber land as their own goods, or convert straight into Meat / Food / Fabric.
- How a closed Field or Pasture shows its nine nested cards on the mat.
- Whether crops stay planted across cycles, or a harvest spends the crop card.
- First defense / shelter cards.

### 10.2 Related

- [item.md](item.md) · [production.md](../production.md) · [logistics.md](../logistics.md) · [blueprints.md](../blueprints.md) · [character.md](character.md) · [gui.md](../gui.md) · [event.md](event.md) · [story.md](story.md)
