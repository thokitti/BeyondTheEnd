# Farming: Pasture and Field

Parent: [location.md](location.md) · Production: [production.md](../production.md) · Overview: [overview.md](../overview.md)  
Structure: [_structure.md](_structure.md)

---

## Intro

Farming uses two Location buildings: **Field** and **Pasture**. Both set production with **cards in cards**.

Open the building the same way you open a person. The inside is a **3×3**, **up to 9** nested cards. Empty slots are normal. Those nested cards are the production recipe.

The closed card still sits on the mat with the usual **4** worker seats and **8** resource seats. People staff it. Goods go in and out on the resource seats. The inside decides what those seats are working toward.

One Field or one Pasture is capped at nine. Growth means more buildings, or fuller buildings. Board space still matters.

Nested animal and crop cards live **inside** that one building. They are instance cards, not kit Items. Other people and Events stay on the mat.

---

## Catalog

1. Buildings  
  1.1 Field  
  1.2 Pasture  
2. Nested production cards  
  2.1 Crop  
  2.2 Animal  

---

## 1. Buildings

Shared Location rules: worker seats, resource seats, stacks, and storage — [location.md](location.md), [logistics.md](../logistics.md).

### 1.1 Field

- **Id:** `location.building.field`
- **Role:** Grow resources from **crop cards** nested inside.
- **Inside:** up to **9** crop cards.
- **Output:** the planted crops set the resource. A Field can grow Food, plant fiber for Fabric, herbs for first aid, fodder for animal food, or another later crop good.
- **Mix:** a Field can be a pure stand or a mixed plot. More of the same crop raises that output. Different crops split the Field’s yield.
- **Status:** Working framework. Crop catalog and numbers TBD.

### 1.2 Pasture

- **Id:** `location.building.pasture`
- **Role:** Keep **animal cards** nested inside and take their yield.
- **Inside:** up to **9** animal cards. Each animal stays bound to that one Pasture.
- **Output:** each animal produces by its kind. Sheep lean wool, which can become Fabric. Cows lean Food. A mixed Pasture gives a mixed yield.
- **Input:** **animal food must be adjacent.** The Pasture consumes that feed from a resource seat, like any other input. No feed on a seat, no livestock work.
- **Breeding:** two or more animals of the **same kind** in the same Pasture have a **low chance** to produce offspring. One animal still works. A matching pair is what can grow the herd.
- **Newborn:** needs a free slot inside that Pasture. At nine cards the Pasture is full, and a birth has nowhere to land.
- **Status:** Working framework. Animal catalog, offspring chance, and feed identity TBD.

---

## 2. Nested production cards

These cards live inside Field or Pasture. They set production. They are not worn kit gear.

### 2.1 Crop

- **Id:** `farming.crop.*` *(catalog later)*
- **Host:** Field
- **Role:** One planted crop. The crop kind sets what that slot contributes.
- **Working examples:** Food crops, plant fiber, herbs, fodder.
- **Status:** Framework. First crop list TBD.

### 2.2 Animal

- **Id:** `farming.animal.*` *(catalog later)*
- **Host:** Pasture
- **Role:** One kept animal. Kind sets yield. Same-kind pairs can breed.
- **Working examples:** sheep, cow.
- **Bound:** one Pasture only. A found animal goes to **hand**, then into a Pasture with a free slot — [gameplay.md](../gameplay.md#hand--staging-working).
- **Status:** Framework. First animal list TBD.

---

## Notes

### Open

- Whether animal food is colony Food, or a Field crop such as fodder.
- Exact offspring chance, and the breed check interval.
- First crop and animal catalogs, yields, and cycle times.
- Whether wool, milk, and fiber land as their own goods, or convert straight into Food / Fabric.
- How a closed Field or Pasture shows its nine nested cards on the mat.
- Whether crops stay planted across cycles, or a harvest spends the crop card.

### Related

- [location.md](location.md) · [character.md](character.md) · [item.md](item.md) · [production.md](../production.md) · [logistics.md](../logistics.md) · [gameplay.md](../gameplay.md) · [gui.md](../gui.md)
