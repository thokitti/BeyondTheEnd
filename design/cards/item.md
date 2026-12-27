# Card type: Item

Parent: [overview.md](../overview.md) · Gameplay: [gameplay.md](../gameplay.md)  
Structure: [_structure.md](_structure.md)

---

## Intro

Gear with **identity** — a pistol vs an assault rifle is a choice, not a HUD counter. Consumables are the spent-by-use branch of the same Item tree.

Items are **cards in cards**: they live in slots **inside** a [character](character.md). Open the person → swap loadout. Closed on the mat, the character may show a small cue; the Item is not a separate board tile while equipped.

**Also nested:** **Field** and **Pasture** hold crop and animal cards, up to **9** inside — [farming.md](farming.md). Those nested farm cards set production. They are not kit Items. Other Locations may take nested Item cards later.

**Not nested:** other characters and Events — those stay on the mat. Metal, Fabric, and Power Cells stay **bulk cards** that stack and store. Food, healing, and ammunition live on the consumable branch — [consumables.md](consumables.md), [ammunition.md](ammunition.md). Whether colony Food stacks stay bulk or fold fully into Item consumables is open — [overview.md](../overview.md#card-types-mvp).

The item tree has two branches:

| Branch | Doc | Job |
|--------|-----|-----|
| **Kit / gear** | this file | Worn or held gear in the nine character slots |
| **Consumables** | [consumables.md](consumables.md) | Spent-by-use cards: food and healing. Ammunition is its own consumable doc — [ammunition.md](ammunition.md) |

Each kit Item belongs to **one** of the nine kit subcategories below. That subcategory is the character slot it fits. MVP: **simple attach**. Named items and rarity come later. Each Item has one **quality**: Crude, Plain, Good, Superior, or Pristine — [production.md](../production.md#progression--quality).

Frame: shared mat master, Item yellow body, name on top, object plate. Quality uses the same mark as every other play card — [overview.md](../overview.md#card-types-mvp), [gui.md](../gui.md#card-chrome-shared).

Open character kit, 3×3:

| | | |
|--|--|--|
| **Medkit** | **Helmet** | **Rations** |
| **Tool** | **Armor** | **Backpack** |
| **Melee** | **Ranged** | **Ammo** |

---

## Catalog

Kit / gear:

1. Medkit  
  *(no cards yet)*  
2. Helmet  
  *(no cards yet)*  
3. Rations  
  *(no cards yet)*  
4. Tool  
  *(no cards yet)*  
5. Armor  
  *(no cards yet)*  
6. Backpack  
  *(no cards yet)*  
7. Melee  
  *(no cards yet)*  
8. Ranged  
  *(no cards yet)*  
9. Ammo  
  *(no cards yet)*  

Consumables — [consumables.md](consumables.md):

1. Food  
2. Healing  
3. Ammunition — [ammunition.md](ammunition.md)  

---

## 1. Medkit

Personal medical slot. Working job: heal and stabilize — bandages, antiseptic, later trauma care. Empty is legal.

Exact heal numbers TBD. Catalog TBD.

---

## 2. Helmet

Head slot, separate from **Armor**. Working job: head protection and fight / explore identity.

How much it feeds **Defence** vs Armor TBD. Catalog TBD.

---

## 3. Rations

Personal food slot on the character. Working job: the person carries a meal for work, rest, or a trip.

Each character also has a **hunger bar** — [character.md](character.md#33-hunger). The slot is carried food. The bar is current hunger.

Food cards carry **feed value** and a **rot timer** — [consumables.md](consumables.md#1-food). Whether a Rations card is a unique Item, a food card in the slot, or both is open. Whether a meal spends this slot, colony Food, or both is open. Catalog TBD.

---

## 4. Tool

**One** work-tool slot. Soft production bonuses when staffing. Work-skill names are under revision; Engineering is locked as a skill — [character.md](character.md#22-work-skills-under-revision).

If an Item is both tool and weapon, assign **one** primary subcategory (or dual-tag rules later). Catalog TBD.

---

## 5. Armor

Body slot. Support **Defence** / mitigation and survival flavor. Most characters start with few pieces filled.

Helmet stays its own slot. Catalog TBD.

---

## 6. Backpack

Worn pack. Working job: personal capacity on a trip — how prepared the person is, and how much of a site’s yield they can bring home. The destination still decides **what** can be found.

Working lean: kit cap first (rations, later healing), haul bonus as quality rises. Healing cards use **heal value** and **apply time**, with no rot — [consumables.md](consumables.md#2-healing). Exact numbers TBD. Catalog TBD.

---

## 7. Melee

Fits the **melee** slot. Adjacent / close fight — [character.md](character.md#47-melee).

- Define **damage** for that attack mode.
- Level sets the baseline. Flavor, quality, and rarity — [weapons.md](../weapons.md).
- Skill check stays separate. Hit damage minus armor is HP loss.
- Combat **commit** = order the character to strike; **resolve** = auto + light RNG; cooldown between hits; adjacent → melee slot.

Catalog TBD.

---

## 8. Ranged

Fits the **ranged** slot. Farther targets over multiple fields — [character.md](character.md#48-ranged).

- Define **damage** for that attack mode.
- Level sets the baseline. Flavor, quality, and rarity — [weapons.md](../weapons.md).
- Skill check stays separate. Hit damage minus armor is HP loss.
- Combat picks this slot from range/context. Exact ranged reach still open. Ammo, capacity, and reload carry ranged flavor.

Catalog TBD.

---

## 9. Ammo

Loadout slot that holds ammunition for the equipped **Ranged** weapon. Each ammunition card is one cartridge. Cartridge types, level bonuses, and gun use live in [ammunition.md](ammunition.md).

The slot is the pocket. The cartridge cards are the consumables. How personal Ammo and the ammo locker meet is open. Catalog TBD.

---

## Notes

### Open

- Craft flow: Scrap → Workshop → Item on board, then equip **vs** spawn into a free slot (lean: board-then-equip).
- Crowbar dual-tag (tool vs melee).
- Medkit heal job; Helmet vs Armor Defence split.
- Rations and Ammo: unique Item, nested stack, or both; link to colony Food / ammo bulk.
- Backpack numbers: haul cap, ration cap, quality steps.
- Concrete catalog (pipe, pistol, rifle, jacket, …).
- Consumable catalogs and parameters — [consumables.md](consumables.md).
- Ammunition types, level bonuses, and cartridge rules — [ammunition.md](ammunition.md).

### Related

- [consumables.md](consumables.md) · [ammunition.md](ammunition.md) · [character.md](character.md) · [location.md](location.md) · [farming.md](farming.md) · [weapons.md](../weapons.md) · [production.md](../production.md) · [gameplay.md](../gameplay.md) · [logistics.md](../logistics.md)
