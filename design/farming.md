# Farming and food

Parent: [production.md](production.md) · Buildings: [cards/location.md](cards/location.md#field) · Eating: [hunger.md](hunger.md) · Story: [quest_road.md](quest_road.md)

Crops, seeds, animals, and the way from grain to bread. [cards/location.md](cards/location.md#nested) holds the framework for **Field** and **Pasture**. This document fills it with content.

**Status:** Design, nothing is built. The framework was settled before. The lists, recipes, and numbers here are first suggestions.

1. [Why it matters](#why-it-matters)
2. [The chains](#the-chains)
3. [Seeds and crops](#seeds-and-crops)
4. [Animals](#animals)
5. [Mill and Bakery](#mill-and-bakery)
6. [What food is worth](#what-food-is-worth)
7. [Numbers](#numbers)
8. [Through the story](#through-the-story)
9. [Build order](#build-order)
10. [Open](#open)

---

## Why it matters

Food is the pressure that never goes away. It is solved several times, and each answer is bigger than the last:

**find it → grow it → refine it → make it run by itself → feed twice as many**

The green patch is the reason the camp exists, so growing things is also what the story is about.

---

## The chains

```mermaid
flowchart LR
  SE["Seeds"] --> F["Field"]
  F --> P["Potatoes"] --> EAT(["Eat"])
  F --> G["Grain"] --> M["Mill"] --> FL["Flour"] --> B["Bakery"] --> BR["Bread"] --> EAT
  F --> H["Hay"] --> PA["Pasture"]
  G --> PA
  PA --> E["Eggs, milk, meat"] --> EAT
  PA --> W["Wool"] --> FA["Fabric"]
```

- **Potatoes are the easy way:** one building, straight to the mouth.
- **Bread is the strong way:** three buildings in a row, and much more food from the same field.
- **Grain is the crossroads.** People want it as bread, and chickens want it as feed.

**The bread corner.** A person gives full work to all four sides (P14 in [player_drive.md](player_drive.md#decided)). Field, Mill, and Bakery around one person is a whole food chain run by one pair of hands. The player should discover this themselves. It is the "ohh!" of chapter 2.

---

## Seeds and crops

**A seed card is the crop.** It is found as a card, planted in one of the nine slots of a Field, and stays there harvest after harvest.

- **Seeds are scarce finds,** in empty houses, old shops, and trades. Each new kind opens something.
- **A harvest sometimes gives one more seed** of the same kind, the same way animals have young. A single seed can slowly fill a field, or start the next one.
- **More of one kind gives more of it.** Mixed fields give a bit of each.
- **Seeds can be traded,** and a neighbor may have what the camp lacks.

| Crop | Gives | Used for | When |
|------|-------|----------|------|
| **Potatoes** | Potatoes | Eaten as they are. Keep well | First |
| **Grain** | Grain | Flour and bread, or chicken feed | First |
| **Hay** | Hay | Feed for goats, sheep, and cows | First |
| **Flax** | Flax | Fabric, without searching suburbs | Later |
| **Herbs** | Herbs | Healing cards | Later |
| **Vegetables** | Vegetables | Stew, together with meat | Later |
| **Strange seeds** | ? | A late find from the old world. They grow much too well | Chapter 3 |

---

## Animals

Animals live in a **Pasture**, up to nine. Feed must lie beside it. Two or more of a kind sometimes have young.

| Animal | Eats | Gives | When |
|--------|------|-------|------|
| **Chicken** | Grain | Eggs | First |
| **Goat** | Hay | Milk | First |
| **Sheep** | Hay | Wool, for Fabric | Later |
| **Pig** | Food that has gone bad | Meat | Later |
| **Cow** | Hay, a lot of it | Meat, slowly but much | Later |

- **Each animal eats one thing,** so the player always knows what is missing.
- **The pig gives rotten food a purpose,** once food rots on the ground — T2 in [todo.md](../todo.md).
- **The goat comes early.** One of the answers in the intro is about a goat who hated everyone else.
- **Animals give goods without being killed** in the first version. It is simpler, and nobody has to decide about the goat.

---

## Mill and Bakery

| | Mill | Bakery |
|---|------|--------|
| **Id** | `location.building.mill` | `location.building.bakery` |
| **In** | Grain ×1 | Flour ×1 |
| **Out** | Flour ×1 | Bread ×1 |
| **Work** | 1 person-minute | 1 person-minute |
| **Skill** | Labor | Farming, which covers cooking for now |
| **Comes from** | Blueprint | Blueprint |

Both follow the same rules as the Sawmill and the Smelter, with 4 worker seats and 8 resource seats. Flour cannot be eaten and keeps for a long time. Stew and other dishes can be added to the Bakery later, or get a kitchen of their own.

---

## What food is worth

**One thing limits every food:** people eat when their hunger reaches **25**, hunger stops at 0, and the rest of the meal is lost — [hunger.md](hunger.md#meal). So **nothing is worth more than 25**, however good it is.

| Food | Food value | Keeps on bare ground |
|------|-----------|----------------------|
| Food, as found today | 20 | 3 days |
| Potatoes | 10 | 6 days |
| Eggs | 10 | 3 days |
| Milk | 10 | 1 day |
| Meat | 15 | 1 day |
| Bread | 25 | 3 days |

- A person's hunger rises by **24 each colony day**. One bread a day is enough, or two to three potatoes.
- **Better food should also feel better.** Lean: bread and later dishes make a person **well fed** and a little faster for some hours. That gives a reason to cook when nobody is starving.
- The days on bare ground belong with T2 in [todo.md](../todo.md). A [wood floor](ground.md#bonuses) makes them last longer.

---

## Numbers

Today one work cycle takes one person-minute. If every planted slot gave a card each cycle, one field would feed 90 people. So a **full field gives one card every two minutes of work**, and a field with three seeds needs six.

One person working all the time on a full field then gives:

| | Food value each minute | Feeds about |
|---|---|---|
| **Potatoes** | 5 | 5 people |
| **Grain → bread**, with the same person at the Mill and Bakery | 12.5 | 12 people |

- A Mill and a Bakery can keep up with **two** fields. So the next field pays off more than the next bakery, until the bottleneck moves.
- With 20 people, one bread corner is no longer enough. That is the food trouble in chapter 3.
- These numbers have not been tested, and have not been compared with what Rural gives today.

---

## Through the story

The quests are in [quest_map.md](quest_map.md), marked with 🌾.

| Part | Food | What the player thinks |
|------|------|------------------------|
| **Prologue** | The little they carried, and a few seeds without a use | I need to eat soon |
| **Chapter 1** | The first field: potatoes, then the first chickens | Yes! Something is growing |
| **Chapter 2** | Grain, Mill, Bakery, Pasture | If I put it this way, it all runs by itself |
| **Chapter 3** | Many more mouths. Optimize, trade, or take | I need more food. How do I get more food? |
| **Chapter 4** | The harvest feast. Everyone is full | Is this enough? |

---

## Build order

1. **Field and Potatoes.** Smallest thing that can be eaten.
2. **Grain, Mill, Bakery, Bread.** The first long food chain.
3. **Pasture, Chicken, Goat, Hay.**
4. **Sheep, pig, cow, flax, herbs, vegetables,** as the story needs them.

---

## Open

1. **Is the seed the crop,** as suggested here, or is it used up at each harvest? Lean: it stays. Less work with many fields.
2. **Should a field get tired** if the same crop is grown for long? Lean: not in the first version.
3. **Do we want "well fed"?** Lean: yes, as one small bonus, the same for all good food.
4. **Does the Mill need wind or power?** Lean: no, by hand first.
5. **Can animals be killed for meat** in an emergency? It would be a hard choice, and a good one.
6. **How does a closed Field show what grows in it?** Still open from [cards/location.md](cards/location.md#open).

---

## Related

- Storage and keeping: [logistics.md](logistics.md)
- Skills for Farming and Animals: [skills.md](skills.md#skill-list)
