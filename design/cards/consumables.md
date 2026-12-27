# Item tree: Consumables

Parent: [item.md](item.md) · Overview: [overview.md](../overview.md) · Gameplay: [gameplay.md](../gameplay.md)  
Structure: [_structure.md](_structure.md)

---

## Intro

Consumables are **Item** cards that are spent by use. They sit in the item tree beside kit gear.

A consumable is used up: a meal, a treatment, a cartridge, a later spent supply. Kit gear stays worn or held. Food and healing rules live here. Ammunition has its own branch doc — [ammunition.md](ammunition.md). Slot and loadout rules stay on [item.md](item.md).

Every consumable has one **quality**: Crude, Plain, Good, Superior, or Pristine — [production.md](../production.md#progression--quality). Frame stays the shared Item chrome unless a later pass gives consumables their own face.

Identical consumable cards **stack** and store — [logistics.md](../logistics.md#stacks).

---

## Catalog

1. Food  
  *(no cards yet)*  
2. Healing  
  *(no cards yet)*  
3. Ammunition — [ammunition.md](ammunition.md)  

---

## 1. Food

Food consumables refill a character’s **hunger bar**. Different foods can exist, each with its own parameters. Fruit, dried meat, a cooked meal, and a packed ration can sit in the same economy and still play differently.

Every food card carries at least:

| Parameter | Job |
|-----------|-----|
| **Feed value** | How much hunger the card restores when eaten |
| **Rot timer** | How long the card stays food before it rots |

- The rot timer runs on the realtime clock. **Pause** stops it.
- A meal refills hunger by that card’s **feed value** — [character.md](character.md#33-hunger), [gameplay.md](../gameplay.md#hunger).
- Feed and rot sit on top of the shared quality scale.
- Personal **Rations** stay the kit slot that can carry food — [item.md](item.md#3-rations). Whether a meal spends that slot, colony stock, or both is open.
- Colony Food-0 remains a lose — [gameplay.md](../gameplay.md#win--lose-first-scenario-working).
- Starter sites can keep yielding Food in the early sketch. Named food cards land as this catalog is written.
- Fridge / cold store already ties power to spoil. How storage changes the rot timer stays open — [logistics.md](../logistics.md).

Exact feed values, rot lengths, the first food catalog, and what a fully rotten card becomes stay open for playtest.

**Status:** Working — parameters locked; catalog empty.

---

## 2. Healing

Healing consumables restore **HP**. First aid, a med kit, and later treatments can differ by parameters.

Every healing card carries at least:

| Parameter | Job |
|-----------|-----|
| **Heal value** | How much HP the card restores when the treatment finishes |
| **Apply time** | How long the treatment takes |

- Healing cards have **no rot timer**. They stay usable until spent.
- Apply time runs on the realtime clock. **Pause** stops it.
- A finished treatment restores HP by that card’s **heal value** — [character.md](character.md#31-hp), [gameplay.md](../gameplay.md#combat).
- Heal value and apply time sit on top of the shared quality scale.
- Backpack lean already allows later healing in carried kit — [item.md](item.md#6-backpack).
- Fridge notes already allow meds in cold store. Healing cards do not use food’s spoil clock.
- Rest recovery stays the current wounded rule until a later call joins the two.

Exact heal values, apply times, the first healing catalog, who applies the card, and how this sits beside rest recovery stay open for playtest.

**Status:** Working — parameters locked; catalog empty.

---

## 3. Ammunition

Ammunition is a consumable. Each card is one cartridge. Types, level bonuses, and gun use live in [ammunition.md](ammunition.md).

**Status:** Working — branch doc opened; catalog types listed there.

---

## Notes

### Open

- First food catalog; feed values; rot lengths; fully rotten outcome.
- Whether two food cards stack only when name, quality, and remaining rot all match.
- First healing catalog; heal values; apply times; who applies a healing card.
- Whether a meal spends Rations, colony stock, or both.
- Healing beside rest recovery; whether apply occupies the person.
- Ammunition catalog, level scale, and numbers — [ammunition.md](ammunition.md#open).
- Whether colony Food stacks stay bulk cards or fold fully into Item consumables — [overview.md](../overview.md#card-types-mvp).

### Related

- [ammunition.md](ammunition.md) · [item.md](item.md) · [character.md](character.md) · [production.md](../production.md) · [gameplay.md](../gameplay.md) · [logistics.md](../logistics.md) · [gui.md](../gui.md)
