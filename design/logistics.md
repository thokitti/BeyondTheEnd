# Logistics, stacks & storage

Parent: [overview.md](overview.md) · Loop: [gameplay.md](gameplay.md) · Goods: [production.md](production.md)

How bulk goods sit on the mat, move, and get stored.  
No Factorio belts. Distribution is stacks, seats, storage cards, and driven carts.

---

## Design intent

- Bulk goods are **cards**. Identity gear stays Item cards inside people.
- Scale-up should add **kinds** of work (granary, locker, fridge, cart, new benches), not eight copies of the same smithy.
- Graphics teach the seat split: **4** worker seats, **8** resource seats.

---

## Two adjacency rings

| Ring | Seats | Used for |
|------|-------|----------|
| **Workers** | **4** orthogonal | Staff, explore, drive a cart, share a hinge person |
| **Resources** | **8** including diagonals | Input consume, output drop, crate / stack neighbors |

People use the side seats. Goods may also sit on corners. UI must show which ring is which.

Melee / explore stay on the worker ring unless a later rule says otherwise.

---

## Stacks

Identical bulk cards **stack**. Hard cap: **5** on one cell / seat, at any time.

- Graphics must read 1–5 at a glance.
- A 6th card needs another seat, a cart, or storage.
- People, Locations, vehicles, blueprints, and unique Items **do not** stack.

Bulk examples: Food, Metal, Fabric, coal, fuel, ammo, Power Cells. Exact bulk list lives with [production.md](production.md).

---

## Production in / out

A producing Location:

1. Needs workers on the **4** worker seats (staffing cap still applies).
2. **Consumes** required input cards from the **8** resource seats.
3. **Outputs** to **one** chosen resource seat among those 8.

If the output seat already holds a stack of 5, output **blocks**. Same offtaker idea, now physical.

Consume pick-order among valid input stacks: **not random**. Working lean: player-set input seat, else a stable readable order. Tune later.

Direct adjacency may give a small feed bonus. Adjacent is **not** an automatic free global feed.

---

## Storage cards

Storage is a Location you **open**, like a character. Closed on the mat: fill cue. Open: cards inside.

Typed storage, working examples:

| Card | Holds | Notes |
|------|--------|------|
| **Granary / Food storage** | Food | Working cap **20** |
| **Ammo locker** | Ammo | Keeps rounds off the open mat |
| **Fridge / cold store** | Food, maybe meds | Working cap **20**; needs a **Power Cell** every now and then |
| **Crate / general store** | Early mixed or typed stash | Smaller cap |

If a fridge loses power: capacity drops and/or Food spoils / quality drops. Exact timer TBD.

Storage is how the colony beats the stack-of-5 cap without flooding the mat.

HUD may still show totals (Food 14). The cards themselves live in stacks, storage, hands, and loadouts.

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
- Mixed inputs (Metal + Parts, Fabric + Metal, …) keep benches from being interchangeable.
- Stack cap, output seat, people, power, and board space are the real limits.

---

## Round picture

1. Workers on the 4 side seats.
2. Building eats inputs from the 8 resource seats.
3. Output lands on the chosen seat, max stack 5.
4. Driven cart moves overflow toward Granary / locker.
5. Open storage to inspect; fridge checks power.

Fight still resolves before production.

---

## Open

- Consume pick-order when several input stacks qualify.
- Adjacent feed: always, bonus, or output-to-neighbor only.
- Fridge power interval; spoil vs capacity drop.
- Cart move amount per round; path length.
- Whether ammo is bulk cards or a small Resource face on cards.
- HUD totals vs pure mat counting.

---

## Related

- [production.md](production.md) · [gameplay.md](gameplay.md) · [technology.md](technology.md) · [gui.md](gui.md) · [cards/location.md](cards/location.md) · [cards/colonist.md](cards/colonist.md)
