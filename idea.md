# Idea dump

Working notes. Partially chewed. **Not design canon.** Canon lives in [`design/`](design/overview.md). Promote a section into that folder when a decision lands.

Captured 2026-12-23 from a design dump. Overlaps with current canon are flagged so later merge is easier.

**Locked 2026-12-24** (now in canon):

- **Engineering** is the finish verb and a character skill. Research is out.
- People are **characters**. Colonist as the name for everyone is retired.
- Characters and some Locations can hold cards in cards. Nested contents lean toward Items. Character kit is nine slots: Goggles, Helmet, Rations, Tool, Armor, Backpack, Melee, Ranged, Ammo — [design/cards/item.md](design/cards/item.md). Location slots still open.
- Stack cap starts at **3**. Three +1 blueprints raise it to **6**. See [design/blueprints.md](design/blueprints.md).
- One ladder only: quality. Formulas hang off Crude–Pristine — [design/production.md](design/production.md#quality-formulas).
- Work skills are being reworked. Names beside Engineering are not locked.
- Explore stays on the grid: stand adjacent until the timer finishes; leaving resets it.

---

## How these notes fit

The dump is mostly about **what the colony can become** after the core adjacency loop: deeper production, card-in-card modifiers, blueprint finishing, exploration as the find engine, and a shared level/tier scale.

Current canon already covers a lot of the *shape*:

| Topic in this dump | Current canon |
|--------------------|---------------|
| Blueprints, people finishing plans, no build menu | [design/technology.md](design/technology.md) |
| Goods, quality (Crude–Pristine), early chains | [design/production.md](design/production.md) |
| Storage as openable Location cards | [design/logistics.md](design/logistics.md) |
| Gear nested in characters; some Locations later | [design/cards/character.md](design/cards/character.md), [design/cards/item.md](design/cards/item.md) |
| Explore / work / fight as board verbs | [design/gameplay.md](design/gameplay.md) |
| Realtime clock, pause available | [SPEC.md](SPEC.md) · [design/gameplay.md](design/gameplay.md) |

What is **new or still loose** here: richer production sinks (chem, herbs, steel, vehicles, explosives), enhancements that nest in **buildings as well as people**, engineering as the finish verb (instead of “research”), GUI buffs, discard / recycle, longer exploration trips, and an explicit level/tier math.

---

## 1. Production chains

Deeper chains than the MVP bulk list (Food, Metal, Fabric, Power Cells). The idea is **dual-use materials**: the same recovered stuff feeds several recipes, so layout and staffing stay a choice.

### Proposed feeds

| Input | Can feed |
|-------|----------|
| **Chemicals** | Medicine, ammo, explosives |
| **Steel** (or similar refined metal) | Weapons, ammo, tools, vehicles |
| **Herbs** | Food, medicine |
| **Farming produce** | Food, cloth / armor |

Canon today: Metal is the structure / weapon / craft sink; Fabric is wear and cloth. Chem, ammo, Parts are parked as later bulk. Steel, herbs, and explosives are new named sinks.

### Questions

- Are **Chemicals** and **Herbs** bulk goods, or scarce Item / Location finds?
- Is **Steel** a refined step from Metal, or a separate scavenge good?
- Does farming produce start as a bulk good (grain, hides) that splits into Food vs Fabric, or stay as Food until a bench converts it?
- Where do **vehicles** sit: Item, Location, or a transporter card like cart / pickup?
- Do explosives belong in the first playable, or stay a later combat / exploration tool?

---

## 2. Three player jobs and what supports them

A useful grouping for what the player actually *does*:

| Job | What you do | Gear / systems that matter |
|-----|-------------|----------------------------|
| **Work / build** | Staff, craft, finish blueprints | Tools; engineering |
| **Fight** | Melee, ranged, hold the camp | Weapons; defence; health / armor |
| **Explore** | Leave the camp, visit other places | Vehicles; medicine; weapons; fighting skill; rations and kit |

Canon param names today: Farming, Crafting, Labor (work) and Melee, Ranged, Defence (fight). **Engineering** was in an older four-stat set and is currently superseded. Health is HP plus wear, not a sixth work param. Explore is a verb, not its own stat; this dump suggests exploration wants its own kit and maybe its own relevant stats.

### Questions

- Should work stay as Farming / Crafting / Labor, or should **Engineering** return as the blueprint-finishing skill?
- Does Explore lean on Labor / Survival-like stats, or stay “anyone can go, kit and vehicle decide the trip”?
- Is **Health** a third fight pillar next to ranged / melee / defence, or HP + armor as now?

---

## 3. Storage

Storage buildings for **items** and **food**, at least.

Canon already has typed storage you **open** like a character: Granary, ammo locker, fridge, crate. Item storage is thinner: unique gear usually lives in hand or in a person. A locker that holds spare Items (and maybe blueprints) would match this note.

### Questions

- One mixed stash vs typed stores (food, items, ammo, meds)?
- Do spare Items stay unique cards inside storage, or only bulk goods?
- Must a storage building exist before Item surplus is allowed on the mat?

---

## 4. Enhancements and cards-in-cards

Enhancements are **item / gear that give bonuses**. They apply to **characters and buildings**.

Shared UI idea: **open the host card**, then **place cards inside it**. Same nested-card pattern as colonist loadouts, extended to Locations. Nested cards act as **modifiers**.

Possible hosts:

| Host | Nested cards | Example modifiers |
|------|----------------|-------------------|
| Character | Gear today; enhancements later | Damage, defence, work speed, HP |
| Building / Location | Enhancements | Efficiency, extra output, extra seats, storage cap |
| GUI / colony (maybe) | Buff cards | Stack more cards; larger hand; extra worker seat |

Canon already: Items live inside people. Storage Locations open to show contents. Buildings do **not** yet take nested modifier cards. Technology docs already list “energy enhancement” as a possible blueprint result (buff, Generator mode, Power upgrade).

### Questions

- Are enhancements a **subtype of Item**, a separate card type, or a face of Blueprint after finishing?
- Can a building take any modifier, or only tagged slots (Power, Tools, Process)?
- Do nested cards occupy the same visual language as storage contents, or a distinct “upgrade slots” panel?
- Is a GUI buff a card you hold, a colony-wide modifier after finishing a blueprint, or both?
- Stacking rules: one enhancement per slot, or several small cards that add up?

---

## 5. Blueprints and engineering

Lean from this dump: **skip a research layer**. Use **engineering**.

Flow sketch:

1. **Acquire** a blueprint (mostly from exploration — see §8).
2. **Finish** it with characters: labor / engineering.
3. Result is one of: **building**, **item**, **enhancement**, or **buff** (including a GUI buff such as “stack more cards”).

Canon currently uses **two verbs**: Research (understand) and Assemble (make the physical thing). Some plans need both. This dump collapses that toward finishing / manufacturing.

A second sketch of building development:

1. **Place** the blueprint on the mat (unfinished Location / work site).
2. Put **one or more characters** around it.
3. Put **required resources** on the seats.
4. The blueprint is **manufactured / labored** over time.
5. It becomes the finished card (building, or whatever the plan is).

That is close to canon “people adjacent + spend goods,” with a stronger picture of the **unfinished blueprint sitting on the board** as the work site.

### Questions

- Rename Research → Engineering, or keep both words and just drop a separate research phase?
- Is the unfinished blueprint placed on the mat immediately, or does it stay in hand until work starts?
- One character vs several: more people = faster finish, or a minimum crew?
- Does finishing lock the worker for the whole labor duration, or can they step away and resume?
- After finish, is knowledge permanent (current lean) even if the spare plan is sold?
- What is a **buff** physically: a card, a colony flag, or a GUI rule change?

---

## 6. Level / tier math

Need a **level or tier** scale that is easy to optimize and tweak. It should drive:

- Weapon **damage**
- Armor **armor**
- Building **efficiency**

Canon already has a five-step **quality** on every play card (Crude → Pristine). This dump may be asking for the same idea made into a tunable formula, or for a separate **level** that stacks with quality.

Desired properties from the note:

- One table or formula, not per-card special cases
- Easy to retune globally
- Same scale for combat gear and production buildings

### Questions

- Is tier **the same thing as quality**, or a second axis (e.g. quality = condition, tier = tech level)?
- Linear steps, or a curve (each tier ~×1.25)?
- Do character params multiply the tier, or does tier replace most of the spread?
- Can a Crude high-tier item beat a Pristine low-tier one?
- Do enhancements modify tier, add a flat bonus, or unlock a new tier cap?

---

## 7. Discard, sell, recycle, combine

Need a way to **get rid of** cards that are surplus, bad, or in the way.

Candidate outlets:

| Outlet | Idea |
|--------|------|
| **Sell** | Cards, items, buildings → trade with neighbors / wanderers |
| **Scrap / recycle** | Turn a card into bulk resources |
| **Combine** | Fuse several cards into a better one |
| **Other** | Discard for space; break down a building to reclaim Metal |

Canon today: spare blueprints after learn may be sold; instance spares (Items) may be sold or kept. There is no general recycle / combine / building-scrap rule.

### Questions

- Is discard free, or always a conversion (sell / scrap) so nothing vanishes for no reason?
- Can you **unbuild** a Location, or only abandon / replace it?
- Combine: same-type only (two Crude tools → one Plain), or recipe-based?
- Does recycling return full cost, a fraction, or only some goods (Metal yes, labor no)?
- Hand cap as the pressure that forces discard, or storage / board space?

---

## 8. Exploration as a trip

Exploration or an event: **visit another place**.

### Duration

- Canon play is **realtime**: a trip takes **time**. Longer destinations take longer.
- First playable explore is still the on-mat verb: stand adjacent, order explore, resolve over a duration. Off-mat trips that occupy people for a longer stretch are the later layer this dump describes.

### Who and how

- Requires **one or more characters**. Those people are gone from camp labor / defence while away.
- May require **transport**: vehicle, horse, or similar.
- Transport can **add loot** via higher carry capacity.
- Kit that matters: **rations / food**, **medicine**, **clothes**, **backpack**, **gear**.

### Payoff

- **Always** bonuses for some destinations (market, farm).
- **Random** outputs on top.
- Likely the **main source** of: events, new destinations, blueprints.

Canon already: explore unknown sites; finds go to hand; scavenge yields Always + independent chance outputs. Vehicles and expedition hubs are parked later. This dump pushes exploration toward a **dispatch / trip** rather than only an adjacent activate.

### Questions

- On-mat adjacent explore vs off-mat trip: two modes, or does every explore eventually leave the camp grid?
- Trip length: fixed per destination, or reduced by vehicle / skill / crew size?
- Failure modes: injury, lost kit, late return, empty-handed?
- Do rations and medicine spend from bulk stores at departure, or must they be packed as cards on the travelers?
- Horse vs vehicle vs on foot: three tiers of range / capacity, or flavor only?
- Can a trip return new colonists, or only goods, events, destinations, blueprints?

---

## 9. Open discussion list

Short list of things to decide later, in a useful order:

1. **Engineering vs research** — one finish verb, or keep understand-then-make.
2. **Unfinished blueprint on the mat** — place, surround with people and goods, labor it into the result.
3. **Cards-in-cards for buildings** — same open-and-slot pattern as characters.
4. **What an enhancement is** — Item subtype, own type, or finished blueprint.
5. **Quality vs level/tier** — one scale or two; one formula for weapons, armor, buildings.
6. **Deeper goods** — Chem, Herbs, Steel, explosives, vehicles: which enter after MVP.
7. **Storage for spare Items** — typed locker vs mixed crate.
8. **Discard economy** — sell, scrap, combine; whether buildings can be broken down.
9. **Exploration as a timed trip** — crew, transport, rations, always vs random loot.
10. **Explore as the find engine** — events, new destinations, blueprints mostly come from going out.

---

## Raw dump (as spoken)

Kept for fidelity. Structured sections above are the working copy.

```
Production chain
- Chem can be used in medicine, ammo and explosives production
- Steel or other that type of material can be used in weapons, ammo, tools and vehicles
- Herbs can be used in food and medicine
- Farming produce content for food and cloth/armor production

Also we need to get enhancements.. .could be item/gear that give bonuses.. both to characters and buildings... both characters and buildings should support opening the card and being able to place cards in cards.. modifiers sort of

What you do in the game, you:
Work/build - Tools. research/engineering
Fight - Ranged, melee, defence, health
Explore - Vehicles, medicine, weapons, fighting

Storage buildings.. for items and food atleast

I dont think we'll have research.. we'll use engineering instead...
So you need to aquire a blueprint.. then use characters to turn it into a building, item, enhancement.. or could be a buff... a gui buff... begin able to stack more cards or whatever...

We need to develop a mechanic for level/tier math... easy to optimize and tweak..
which affects weapons dmg... armors armor... buildings efficiency

also we need some sort of discard ability.. either selling card/items/buildings.. or turning them to resources.. combining them to better items.. or whatever

So the building development gameplay... might consist of you placing a blue print.. putting one or more characters around it.. and the required resoruces... then the blueprint is manufactured.. or labored

Exploration.. or event.. visit another place... might take more turns than one if we choose to continue turnbased... might take longer time if we choose realtime. Requires one or more characters... Could require transportration... or a vehicle.. or a horse.. or it could give additional loot because of increase carry capacity. Rations/food, medicine, clothes, backpack and gear could be important for exploration. could give always bonuses.. as visisting a marked or a farm... but also random outputs... this is probably the main sources of events, new destinations and blue prints.
```
