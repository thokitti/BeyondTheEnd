# Logistics, stacks & storage

Parent: [overview.md](overview.md) · Loop: [gameplay.md](gameplay.md) · Goods: [production.md](production.md)

How bulk goods sit on the mat, move, and get stored.  
No Factorio belts. Distribution is stacks, seats, storage cards, and driven carts.

---

## Design intent

- Bulk goods are **cards**. Identity gear stays Item cards. An Item can sit on the mat or in a stack, and nests in a person only while equipped.
- Scale-up should add **kinds** of work (granary, locker, fridge, cart, new benches), not eight copies of the same smithy.
- Graphics teach the seat split: **4** worker seats, **8** resource seats.

---

## Two adjacency rings

| Ring | Seats | Used for |
|------|-------|----------|
| **Workers** | **4** orthogonal | Staff, explore, drive a cart, share a hinge person |
| **Resources** | **8** including diagonals | Input consume, output drop, crate / stack neighbors |

People use the side seats. Goods may also sit on corners. UI must show which ring is which. A production building’s open seat faceplate can mark each of the 8 resource fields as Both, In, Out, or None. Hovering the closed building lights the ground around it, one small warm glow centered on each goods mark. Idle marks share one pale color. Side and corner marks share one shape, turned to face their seat. Every seat’s marks sit equally close to the card edge. The person and goods mark of one side form a tight pair on a shared center line, centered on that side, and each corner mark hugs its corner. Pale marks in the gaps show the full setup: a chevron pointing away from the building for Out, one pointing at it for In, both for Both, and a faint flat bar with no glow for None. A small person marks the four worker seats. The light fades in, and neighboring cards cover the glow but not the marks. While a production building is held, its marks stay hidden, except where the aimed slot puts it next to a card that would contribute: a free worker on a side seat, or an item its recipe uses on an In or Both seat. That one icon then lights up green on the held card’s edge. The same icon lights on a production building on the mat when a held card is aimed at a seat where it would contribute, also when it would join a stack there. Blocked slots light nothing. Explore locations and blueprints show the same marks from their own rules: an explore location has a person on each side and Out on every seat, and a blueprint has a person on each side and In on every seat. A blueprint that needs no goods shows only the people. A blueprint material that is already filled no longer lights. On hover, icons in play are green: the person where someone on that seat can work there, and the In arrow where an item the card uses lies on that seat. On a Both seat only the inward arrow turns green. An Out arrow is red where finished goods cannot land now: a person or another card is in the way, the stack there is full, or the cell is off the mat. On a Both seat only the outward arrow turns red. The building’s own input on a Both seat does not count as in the way. The same light stays on while the seat faceplate is open — [cards/location.md](cards/location.md).

Melee / explore stay on the worker ring unless a later rule says otherwise.

---

## Stacks

Identical bulk cards **stack**. The run **starts** with max **3** on one cell / seat. Feed value and rot timer live on the food card — [cards/item.md](cards/item.md#10-food).

Three copies of [Stack Size](blueprints.md#11-stack-size) each raise that cap by **+1** when engineered. All three finished → max **6**. Same plan, same name: the copies are identical.

The old cap of 5 came from a downward fan that covered the grid below. The current pile can show more; **6** is the visual ceiling for now.

- Graphics must read 1–6 at a glance.
- A card over the current cap needs another seat, a cart, or storage.
- People, Locations, vehicles, and unique Items **do not** stack as bulk. Blueprint cards may pile in the demo for handling; unique plans stay scarce in play.

Bulk examples: Meat, Wood, Plank, Iron ore, Iron bar, Fabric, coal, fuel, Power Cells. **Food** is the resource group for edible cards such as Meat. Ammunition is a consumable pack card — [cards/item.md](cards/item.md#12-ammunition). Exact bulk list lives with [production.md](production.md#inventory).

---

## Production in / out

A producing Location:

1. Needs workers on the **4** worker seats (staffing cap still applies).
2. **Consumes** required input cards from resource seats set to **In** or **Both** at **cycle start**. A **Pasture** needs **animal food** on one of those seats — [cards/location.md](cards/location.md#pasture). Pulling an input mid-cycle does not affect the current cycle.
3. **Outputs** to **one** chosen resource seat among seats set to **Out** or **Both**.

If the output seat already holds a stack at the current cap (start **3**, up to **6**), production **locks**. It resumes immediately when an output position is available. Same offtaker idea, now physical.

Consume pick-order among valid input stacks: **not random**. Working lean: player-set input seat, else a stable readable order. Tune later.

Direct adjacency may give a small feed bonus. Adjacent is **not** an automatic free global feed.

---

## Storage cards

Storage is a Location you **open**, like a character. Closed on the mat: fill cue. Open: cards inside.

Typed storage, working examples:

| Card | Holds | Notes |
|------|--------|------|
| **Granary / Food storage** | Food, Meat | Working cap **20** |
| **Ammo locker** | Ammo | Keeps rounds off the open mat |
| **Fridge / cold store** | Food, Meat, maybe meds | Working cap **20**; needs a **Power Cell** every now and then. Food and Meat rot is the spoil clock; healing cards do not rot |
| **Crate / general store** | Early mixed or typed stash | Smaller cap |

If a fridge loses power: capacity drops and/or Food spoils / quality drops. Food-group cards already have a **rot timer**; how Granary vs fridge changes that timer stays open. Exact fridge interval TBD.

Storage is how the colony beats the stack cap without flooding the mat.

HUD may still show totals (Food 14). The cards themselves live in stacks, storage, hands, and loadouts. A Food total is a count of food cards; feed value and remaining rot stay on the cards.

---

## Carts / transport

A **Cart** or **Pickup** is a rare mat card. One person stands on a worker seat next to it → that pair is a **transporter**. No driver, no haul.

Working jobs:

- move a stack from one resource seat / cell to another
- follow a simple **transport order**, e.g. output seat → Granary
- stop when the target storage is full

Cell-to-cell splitter rules (one-to-two, two-to-one, every other) stay **open**. Prefer cart + driver first.

Vehicles for visits (Chicago + person + tank) use the same hinge: site — person — machine. Detail later.

---

## Diversity, not smithy spam

- Prefer **unique or capped** key benches.
- Prefer **upgrade / new recipe** over a second identical building.
- Mixed inputs (Iron bar + Parts, Fabric + Iron bar, …) keep benches from being interchangeable.
- Stack cap, output seat, people, power, and board space are the real limits.

---

## Clock picture

While the clock runs:

1. Workers on the 4 side seats.
2. Building eats inputs from the 8 resource seats at cycle start.
3. Output lands on the chosen seat, up to the current stack cap, as each work cycle completes. If no output position is free, production locks and resumes immediately when a seat is available. Producing and harvesting Locations start at **1 minute** per cycle — [cards/location.md](cards/location.md#work-time).
4. Driven cart moves overflow toward Granary / locker over time.
5. Open storage to inspect; fridge checks power on its own interval.

Wounds and people pulled into a fight cut staffing immediately.

---

## Open

- Consume pick-order when several input stacks qualify.
- Adjacent feed: always, bonus, or output-to-neighbor only.
- Fridge power interval; spoil vs capacity drop; how storage changes a food card’s rot timer.
- Food stack identity once cards can differ by remaining rot.
- Cart move speed and haul size; path length.
- Ammunition is one pack card with a Count — [cards/item.md](cards/item.md#12-ammunition). Locker vs personal slot handling stays open.
- HUD totals vs pure mat counting.

---

## Related

- [production.md](production.md) · [gameplay.md](gameplay.md) · [blueprints.md](blueprints.md) · [gui.md](gui.md) · [cards/location.md](cards/location.md) · [cards/character.md](cards/character.md)
