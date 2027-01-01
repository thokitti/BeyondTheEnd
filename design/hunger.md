# Hunger

Parent: [overview.md](overview.md) · Loop: [gameplay.md](gameplay.md#hunger) · Clock: [clock.md](clock.md)  
Character: [cards/character.md](cards/character.md#33-hunger) · Items: [cards/item.md](cards/item.md#food)

Personal hunger, edible items, meals, and the character-face hunger read.

Hunger is **per person**. It is a vital, like HP. It changes in play. It is not a build param.

The colony clock is the time base: **1 real minute = 1 colony hour**, on a 24-hour day — [clock.md](clock.md#colony-clock). **Pause** holds hunger rise, food degradation, eating, and starvation damage with the rest of time.

---

## Hunger number

Each character has a **hunger** number.

- Hunger starts at **0**. A new run and a later arrival both start at **0**.
- Hunger rises by **1** each colony hour.
- Hunger stops at **100**.
- Eating **reduces** hunger by the eaten card’s **food value**. Hunger floors at **0**.

Hunger is an increasing number. **0** is fed. **100** is starving.

---

## Bands

| Hunger | State | Effect |
|--------|--------|--------|
| **0–24** | Fed / safe | No hunger penalty |
| **25** | Eat line | No penalty yet. The character eats at the next chance |
| **26–99** | Hungry | Work-speed penalty starts. Each point above **25** is **1** percentage point of penalty |
| **100** | Starving | **75%** penalty. Hunger holds at 100. The character loses **10%** of full Health each colony hour |

Penalty examples:

| Hunger | Penalty |
|--------|--------:|
| 25 | 0% |
| 26 | 1% |
| 35 | 10% |
| 50 | 25% |
| 100 | 75% |

From hunger **26** upward, the character’s **work speed** is reduced by that penalty. A slower worker stretches that person’s share of a timed job.

**Skill rolls** take the same penalty when those rolls exist. Skill rolls are not in play yet.

Item effects stay outside the hunger penalty: max HP, armor, weapon item numbers, and other gear values.

Penalties **stack**. A wounded staffing cut and a hunger work-speed cut both apply.

When a hunger penalty lands on a combat fraction, that fraction **rounds up** — [cards/item.md](cards/item.md#combat-rounding).

At hunger **100**, hunger no longer rises. The hourly loss of **10%** of max HP continues while hunger stays at 100. **0 HP** kills the character. Pause holds that HP loss with the rest of the clock.

---

## Time picture

Starting from hunger **0**, with no meal:

| Hunger | Colony time | Real time |
|--------|-------------|-----------|
| **25** | 25 hours | 25 min |
| **26** | 26 hours | 26 min |
| **35** | 35 hours | 35 min |
| **100** | 100 hours | 100 min |

A character who starts a colony day at hunger **0** reaches **24** by the end of Hour 24, eats at Hour 25 if food is available, and hits the first work-speed penalty at Hour 26 if no meal happened.

A Food meal has food value **20**. Eating at hunger **25** drops that person to hunger **5**.

Demo HP for scale: a level 1 character with no extra points in Health has **50 HP**. After hunger reaches **100**, **10%** of max HP per hour (**−5 HP** here) kills them in **10** colony hours if nothing restores HP.

---

## Meal

Eating is a **self-initiated action**. The earliest trigger is hunger **25**.

- Eating takes **15 seconds**.
- The timer ring sits on the **character**. Production stays on the neighboring Location card, so a worker can eat and keep producing at the same time.
- A meal spends **one usage** of the food card. The card is **consumed**. Leftover food value is lost.
- Hunger then drops by that card’s **food value**, floor **0**.

Food source, in order:

1. Equipped **Rations**, if the slot holds food.
2. If **Rations** is empty and edible food is **adjacent**, the character consumes that adjacent food.

The same empty-slot and adjacent-resource take also applies to **ammunition**. A reload uses equipped Ammo packs first, then matching adjacent packs if the Ammo slot is empty — [cards/item.md](cards/item.md#12-ammunition).

A character can eat while working a neighboring Location. A fight, explore, or downed state still holds the meal until that job is done. A downed character does not eat.

If hunger is **25** or higher and no food is in Rations or adjacent, the character keeps going. Hunger continues to rise.

---

## Edible items

An item that can be eaten carries three marks:

| Mark | Job |
|------|-----|
| **Edible marker** | Face read that the item can be eaten. For now this is the text **Edible** |
| **Food value** | How much hunger the card reduces when eaten |
| **Degradation timer** | How long the card stays food before it is destroyed |

- The edible marker sits on the item face so a player can see, at card size, that the item can be eaten.
- For now each edible card is **1 usage**.
- The degradation timer runs on the colony clock. Pause stops it. An equipped food card in **Rations** still degrades.
- When the degradation timer ends, the card is **destroyed**.

**Food** is the current edible card. Raw **Meat** is not edible. Meat has no edible marker, no food value, and cannot be eaten.

All food can stack.

Older docs also call food value **feed value**, and degradation **rot**. This spec uses **food value** and **degradation timer**.

### Current edible card

Food is the only edible card right now.

| Card | Food value | Degradation |
|------|------------|-------------|
| Food | **20** | **14 colony days** |

Degradation working length is a couple of in-game weeks:

- **1** colony day = **24** colony hours
- **2** weeks = **14** colony days
- **14 × 24 = 336** colony hours
- **1** colony hour = **1** real minute, so Food lasts **336** real minutes, or **5 hours 36 minutes**, while the clock runs

---

## Rations slot

The character **Rations** slot holds carried food — [cards/character.md](cards/character.md#43-rations).

Any item with the **edible marker** can be equipped in **Rations**. Raw Meat cannot.

- **Rations** holds a stack of **3** by default.
- A **Traveling Backpack** raises that stack size — [cards/item.md](cards/item.md#traveling-scale).
- Food in **Rations** keeps degrading.

Colony Food stays stock and storage. Personal hunger is the per-person number. Personal Rations stay the kit slot. A meal spends Rations first, then adjacent food if Rations is empty.

---

## Character face

The closed character card shows a **hunger icon** on the face, **to the right of the shield**.

Hunger uses the ammo read: **icon above**, hunger number below, and the food value in inventory in parentheses behind it. Example shape: `26 (12)`.

- Hunger **25** and below: normal number color.
- Hunger **above 25**: the hunger number is **red**.
- The icon itself stays the same. A red alpha over the icon is a later try.

Carried Rations stay a separate kit read. The closed 3×3 kit-open mark already lights a slot when that slot is filled, including Rations.

---

## Timed-job hover

Timers are hoverable. The hover tip shows the time calculation.

Working picture: a smithy with two adjacent characters shows the full job time, divided by two because two characters are adjacent, then each character’s penalties, including hunger work speed and wounds.

---

## Clock

- Hunger rise, food degradation, eating, and starvation HP loss run while the colony clock runs.
- **Pause** holds all of them.
- **1** colony hour is **1** real minute, so hunger **+1** per hour is **+1** per real minute.
- Eating uses **15 seconds** on that same clock.

---

## Later

- How quality and cooking change food value and degradation time.
- Whether degradation also runs in stacks, Granary, and fridge. Rations already keep degrading.
- How fridge power changes the degradation timer.
- How Food yields on starter Locations sit next to food values.
- Red alpha over the hunger icon, as a try after the red number is in.
- HUD alert for low hunger. The face number is the current read.
- Food value and degradation for later edible cards, each on its own numbers.

---

## Open questions

- The first scenario can lose if colony **Food** stays at **0** for a grace time — [gameplay.md](gameplay.md#win--lose-first-scenario-working). Personal hunger can also kill a character. Whether that Food-0 lose stays, once personal hunger is in, is still open.

---

## Related

- Session loop and current hunger notes: [gameplay.md](gameplay.md#hunger)
- Colony clock, pause, and timed-job overlay: [clock.md](clock.md)
- Character hunger, face, and Rations: [cards/character.md](cards/character.md#33-hunger) · [cards/character.md](cards/character.md#43-rations)
- Food cards: [cards/item.md](cards/item.md#food)
- Meat: [cards/item.md](cards/item.md#meat)
- Traveling Backpack rations: [cards/item.md](cards/item.md#traveling-scale)
- Stacks and storage: [logistics.md](logistics.md)
- Face and HUD: [gui.md](gui.md)
