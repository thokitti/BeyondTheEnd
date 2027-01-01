# Blueprints

Parent: [overview.md](overview.md) · Loop: [gameplay.md](gameplay.md) · Goods: [production.md](production.md)

How the colony learns and finishes new capability.  
**Scavenge world:** useful cards are scarce. There is no traditional strategy-game build menu.

A **blueprint** is a scarce plan. People **engineer** it before it has value. A running engineer job shows the shared radial overlay on the blueprint picture — [clock.md](clock.md#timed-job-overlay).

Blueprints are how the colony develops the base, technology, and later capability. A finished job produces a **new card**, usually an Item or a Location.

**Research is out.** Engineering is the verb and a character skill. Engineering finishes **every** blueprint; it is not a line of rules text on the card.

Production spends what you already have. Blueprints decide what you are allowed to make next.

Frame: `template.blueprint.whitepaper`. Shared white paper, name on top; looks unfinished until engineered — [overview.md](overview.md#card-types-mvp). Quality uses the same five steps as every other play card — [production.md](production.md#progression--quality), [gui.md](gui.md#card-chrome-shared). Crude stays blank. Plain steel, Good copper, Superior silver, Pristine gold. Each blueprint also has a **level**. Working range: **1–60**. The face shows the shared metal level marker in the top-right corner. The paper’s level does not enter the output level; it counts for usage. The face states the finished effect in clear text. Quality reads from the corners, not a rules line.

Catalog structure matches [cards/_structure.md](cards/_structure.md): numbered groups, then write-ups.

Cards that share the same properties share the same name. Different names mean different properties.

---

## Design intent

- Finds come from scavenging, events, exploration, and a small hand.
- A **blueprint** is potential. People must **engineer** it before it has value.
- **Engineering** is both the finish **verb** and a character **skill**.
- **Research is out.**
- Finished value is usually a new Item or Location card. Colony rules, enhancements, and story can land later.
- No Civ tech screen. Work happens on the mat, with scarce people.
- Day-one survival stays possible with a thin starter kit. Specialized capability is recovered.

---

## Scarcity

Cards are identities. They stay few.

| Scarce | Role |
|--------|------|
| People | Staff, engineer, explore, fight |
| Locations | Claimed sites and assembled buildings |
| Items | Gear and consumables on the mat, in hand, or equipped in a person; nested in some Locations later |
| Crop and animal cards | Nested in Field or Pasture — [cards/location.md](cards/location.md#nested) |
| Blueprints | Plans waiting to be engineered |
| Hand | Small; a new card must earn its place |

Bulk goods exist as stackable cards and storage contents — [logistics.md](logistics.md). Unique people, Locations, Items, and blueprints stay scarce.

---

## Catalog

1. Colony rules  
  1.1 Stack Size  
2. Locations  
  2.1 Smelter  
3. Land  
  3.1 Clear Land  
  3.2 Wood Floor  
4. Recipes / Items  
  *(none listed yet)*  
5. Enhancements / buffs  
  *(none listed yet)*  

A blueprint can be almost anything the old world left behind:

| Example | After people finish it |
|---------|------------------------|
| Smelter / Workshop / Field / Pasture plan | A **Location** card on the mat |
| Clear Land | New land at the edge of the camp — [3. Land](#3-land) |
| Stack Size | Increases the ability to stack cards by **1** card. Three copies raise the start cap from **3** to **6** — [1. Colony rules](#1-colony-rules) |
| Item recipe | An **Item** card |
| Energy enhancement | A buff, Generator mode, or Power upgrade |
| Story fragment | A new [story](cards/story.md) arc / in-run unlock |
| Expedition lead | A new Location or Event to explore |

**Arrival:** usually → **hand**, then worked when ready. See [gameplay.md](gameplay.md#hand--staging-working).

---

## How a blueprint is finished

Working path:

1. Find the plan (usually → hand).
2. Put it where that plan can be worked: on the **board**, or **attached to / inside a Workshop**.
3. One or more characters with **Engineering** work it. The job occupies them for a duration, so other work idles.
4. Spend goods if the plan asks. Matching goods next to the paper are consumed as they are placed, before the timer can start.
5. The job spends **1 use**. The finished result is a new card: an Item, a Location, or another listed product.
6. That output card’s **level** is the **average level** of the characters who worked the job.

Working labor: the engineers stay on the job until the timer completes. Blueprint work is meant to be **quite time consuming**, longer than a normal Location cycle. Exact duration, skill, extra workers, lock, and leave rules: [Open 2](#open-2)–[Open 6](#open-6).

Starter camp may imply a few crude plans. Specialized capability is recovered.

---

## Engineering

One verb. It needs people, and it uses the **Engineering** skill.

| Verb | Job | Typical output |
|------|-----|----------------|
| **Engineer** | Finish the plan | New Item or Location card; colony rule, enhancement, story later |

Easy plans are worked on the board: people stand adjacent to the unfinished plan. Some plans need to be attached to a Workshop, or placed inside it. That work occupies the person for a duration, so the farm can idle.

Labor times, goods costs, and how much Engineering skill shortens the work: [Open 2](#open-2), [Open 3](#open-3), [Open 7](#open-7).

---

## Where a plan is worked

Some plans are simple enough to finish on the open mat. Others need a Workshop.

| Kind | Where | Who |
|------|--------|-----|
| **Board plan** | The blueprint sits on the mat. Engineers stand adjacent. | Engineering |
| **Workshop plan** | The blueprint is attached to a Workshop, or placed inside it. | Engineering, at that Workshop |

Easy first plans lean **board**. Later or finer plans lean **Workshop**. The first Workshop plan itself has to be a board plan, otherwise the colony can never raise the bench.

A Workshop plan is **attached** beside the building or **nested inside** it: [Open 9](#open-9). Field and Pasture already hold cards inside; a Workshop could follow that, or keep the plan on a seat. Which plans are board vs Workshop: [Open 8](#open-8).

---

## Uses

Each blueprint has a **tier** and a matching **use count**. Uses are linear:

| Tier | Uses |
|------|------|
| 1 | 1 |
| 2 | 2 |
| 3 | 3 |
| 4 | 4 |
| 5 | 5 |
| 6 | 6 |
| … | … |

Each successful finish spends **1 use** and produces one output card. When uses reach **0**, that paper is spent.

This is the working reuse rule. A plan can be worked more than once when its tier allows it, and the use count still caps how many cards that one paper can mint.

**Tier** may be the five quality steps, a longer number, or the blueprint’s own level: [Open 10](#open-10). The use table itself is linear either way. Spent-paper fate: [Open 11](#open-11).

Duplicate finds are extra papers, each with their own uses.

---

## Output

The product of a finish is a **new card**.

| Plan kind | Typical output |
|-----------|----------------|
| Location plan | A Location card, ready to place |
| Item / recipe plan | An Item card |
| Colony rule | Working: still a colony effect. Card vs number: [Open 12](#open-12) |
| Enhancement / story | Later |

**Output level** = average **character level** of everyone who worked that job. One worker: the output takes that person’s level. Two workers at level 8 and level 20: the output is level 14.

Engineering skill still decides who can do the job well. The average-level rule is about the finished card’s level.

---

## How a building enters play

Working replacement for “open Build, pick Smithy, pay, place”:

1. Find or hold the plan.
2. Engineer it with people, on the board or at a Workshop as the plan asks.
3. Spend Resources as the recipe asks.
4. Place the finished **Location** card on the mat.
5. After that, production is standing next to it — [production.md](production.md).

There is no full catalog of always-available buildings.

**Starter lean:** the first camp can still forage / claim a starter site. Field, Storage, and other first structures may be known crude plans or already implied by the start. Pasture, smithy, power, better weapons, story, enhancements, stack-cap plans: recovered.

---

## Explore, then work

- **Explore** an unknown Event or Location: stand adjacent until the timer finishes. Leaving **resets** the timer.
- **Work** a known site or finished building: stand adjacent, stay free to work, produce as cycles complete.

Detail: [gameplay.md](gameplay.md#board-verbs).

---

## 1. Colony rules

**Stack Size** raises how many identical bulk cards can share a seat. The run starts at **3**. Each finished copy adds **1**. Three copies engineered → cap **6**.

Cards: [logistics.md](logistics.md#stacks). Demo catalog ids match the write-ups.

### 1.1 Stack Size

- **Id:** `blueprint.stack.size`
- **Role:** Colony rule. Found as three copies of the same plan.
- **Face text:** Increases the ability to stack cards by 1 card
- **Engineer result:** stack size **+1**. First copy 3 → 4, second 4 → 5, third 5 → 6.
- **Quality (working):** Plain — shown by the frame, not printed as rules text
- **Level (working):** **1**
- **Status:** Working — first blueprint.

The three finds are **the same card**. Order found does not matter. A fourth Stack Size copy is not in this set.

Stack Size is still written as three one-shot copies. How that sits with tier uses: [Open 13](#open-13).

---

## 2. Locations

Finish the plan → Location on the mat — [cards/location.md](cards/location.md), [production.md](production.md#build-buildings-cards).

The plan card and the finished Location are separate cards. The plan names its product. The Location does not generate its own plan.

### 2.1 Smelter

- **Id:** `blueprint.smelter`
- **Role:** Location plan. Own card. Makes the Smelter Location — [cards/location.md](cards/location.md#smelter).
- **Face text:** Iron bar ×10, Wood ×5.
- **Goods:** **Iron bar ×10**, **Wood ×5**. Matching cards on the eight seats around the paper are consumed automatically, one card at a time, up to the need. Hovering the paper lights its seats, and a held card or paper lights the icon where a neighbor would contribute, same as production buildings — [gui.md](gui.md). Each card flies onto its own goods icon and sinks into it; once it is gone the counter goes up and that icon pulses. Extra cards stay. The face counter shows consumed cards. Those cards’ levels freeze as each card is fed. The job starts only after the full cost is in.
- **Effort (working):** **5 person-minutes**, the current floor.
- **Work (working):** board plan. Engineers stand adjacent to the paper.
- **Engineer result:** one Smelter Location card, ready to place. The running Smelter still smelts **Iron ore ×5 → Iron bar ×1**.
- **Quality (working):** Crude — shown by the frame. Crude paper: **1 use**.
- **Level (working):** **1**
- **Output level:** people and the spent goods, half and half. The paper’s own level does not enter that average.
- **Status:** Working — first Location plan.

This plan and `location.building.smelter` share the player name Smelter. They stay two catalog cards.

---

## 3. Land

Finish the plan → the camp gets more ground. No card is made — [terrain.md](terrain.md#new-land).

### 3.1 Clear Land

- **Id:** `blueprint.clear-land`
- **Role:** The only way to make the camp bigger.
- **Face text:** Clears new land at the edge nearest to this card.
- **Goods (working):** **Wood ×5**, fed the same way as the Smelter plan.
- **Effort (working):** **5 person-minutes**.
- **Work (working):** board plan. Engineers stand adjacent to the paper.
- **Engineer result:** two new columns or one new row at the nearest edge. **Where the card lies decides the side.**
- **Quality (working):** Crude. **1 use**.
- **Level (working):** **1**. The level does not change the amount of land.

A paper that is lifted or moved keeps the goods and work already put into it. This holds for every blueprint.

### 3.2 Wood Floor *(design, not in the demo)*

Makes a floor of 3×3 spaces under the cards. Everything about it is in [ground.md](ground.md).

---

## 4. Recipes / Items

*(No blueprint cards listed yet.)*

A rare Item find is a one-time prize. A matching blueprint lets the colony make more, at a cost in people, goods, time, and uses — [cards/item.md](cards/item.md#rarity).

---

## 5. Enhancements / buffs

*(No blueprint cards listed yet.)*

A finished enhancement or GUI buff can land here later. Equipped Items can nest in a character. Field and Pasture nest crop and animal cards. Other Locations may take nested Items later — [cards/character.md](cards/character.md), [cards/item.md](cards/item.md), [cards/location.md](cards/location.md#nested).

---

## MVP vs later

First playable can stub a tiny set of finds. The scarcity + blueprint path is the intended long-game rule, not a reason to block the first adjacency loop.

The first listed plans are **Stack Size**, found as three copies, and **Smelter**.

Parked until the loop is fun: full Location / recipe catalog, story-arc deck.

---

## Notes

### Working

- Blueprints develop base, technology, and later capability.
- Engineering occupies people; the job is time consuming.
- Board plans vs Workshop plans.
- Uses = tier, linear: 1, 2, 3, 4, 5, 6, …
- Finish product is a new card.
- Each blueprint has a level on **1–60**. The face shows that number. Paper level counts for usage and does not enter the output level.
- Output level = average level of the characters who worked it.

<a id="open"></a>
### Open

These stay undecided. The working rules above hold until a call lands.

<a id="open-1"></a>
1. **Own card type, or a face on another plan.** Overview currently lists Blueprint as a working play-card type with a blue body. The other path is to print a plan on an Event, Item, or Location card and still engineer it. Own type keeps “plan waiting to be finished” readable on the mat and in hand. A face on another type folds the paper into an existing family. This decides frame, hand rules, and whether a find is already the product or only the paper. 

<a id="open-2"></a>
2. **Labor duration.** Blueprint work is meant to run longer than a Location cycle. A Location work cycle starts at **1 minute**, which is also one colony hour. A finish job still needs a concrete length: one number for every plan, a length that grows with tier, or a per-plan time. The duration is what makes engineering occupy people while the farm idles.


<a id="open-3"></a>
3. **Whether Engineering skill shortens the timer.** Engineering is both the finish verb and a character skill. A higher skill could cut the wait, raise a gate on who can even start, or do both. If skill only decides quality of work, the timer stays a flat wait. If skill shortens the job, scarce high-Engineering people become the colony’s progress engine.

<a id="open-4"></a>
4. **Whether extra workers shorten the timer.** The finish path allows one or more characters. Extra people could share the work and finish sooner, or they could all need to stand there for the full duration so the cost is more bodies idle for the same wait. Shared staffing already lets one person sit between two buildings. Blueprint jobs need their own count: one engineer, a crew, and whether a second person helps.

<a id="open-5"></a>
5. **Whether the worker is locked to that job until the plan finishes.** A Location worker stays on a seat, free to work, and can be pulled when a raid hits. An engineer could be locked until the timer completes, or free to leave like other board jobs. A lock makes the time cost real. A free pull lets a fight steal the finish mid-job. Character rules already say one job at a time: work, fight, explore, or engineer.

<a id="open-6"></a>
6. **Whether leaving the job keeps remainder or resets.** Clock rules already split these: a stalled Location cycle **keeps** remaining time; leaving an explore **resets**. Engineering could follow either pattern. Keep-remainder lets you pause a long plan to fight and resume. Reset makes a long job a commitment you protect. This pairs with Open 5: a locked worker may never leave; a free worker needs a leave rule.

<a id="open-7"></a>
7. **Goods cost, and when they are spent.** Finish step 4 spends goods if the plan asks. Working Smelter rule: matching cards on the eight seats around the paper are consumed as they are placed, one card at a time, and the job starts only after the full cost is in. Open: which other plans cost goods, how much, and whether a later plan pays when the job finishes instead. A Location plan that spends Iron bar and Wood is a different decision from a recipe that only costs time. Cost timing also decides what happens if the job is abandoned.

<a id="open-8"></a>
8. **Which plans work on the board, and which need a Workshop.** Easy first plans lean board. Later or finer plans lean Workshop. The first Workshop plan itself has to be a board plan, otherwise the bench can never be raised. Still open: the actual split per plan, and whether the split follows tier, quality, plan kind, or a flag on the card. Board work uses the 4 worker seats around the paper. Workshop work occupies the bench and the engineers there.

<a id="open-9"></a>
9. **Workshop plans: attached beside the building, or nested inside.** Attached means the paper sits on a seat next to the Workshop, same adjacency language as the rest of the mat. Nested means you open the Workshop and drop the plan inside, the way Field and Pasture already hold crop and animal cards. Nested keeps the mat cleaner. Attached keeps the paper visible and clickable on the grid. A Workshop currently crafts Items from Iron bar and Fabric; blueprint work would sit on that same Location.

<a id="open-10"></a>
10. **What tier maps to.** Uses equal tier, linear: 1, 2, 3, 4, 5, 6, and so on. Three candidates: the five quality steps (Crude through Pristine), the blueprint’s own level on the 1–60 ladder, or a separate tier number printed for uses. Quality is already on every play card. Level already drives frames. A dedicated tier keeps uses independent of how worn or high-level the paper looks. This call also decides how many cards one paper can mint, which is the inflation control.

<a id="open-11"></a>
11. **What happens to a spent paper.** When uses reach 0, that paper is spent. It could be discarded, sold as scrap, kept as a blank trophy, or left in hand as a dead card. Production already allows selling spare Items and duplicate blueprints. A spent paper that still occupies hand or board is clutter. A spent paper that vanishes is clean. Sale value and whether a buyer gets knowledge or only flavor stay with production.

<a id="open-12"></a>
12. **Colony-rule output: a card, or a number change.** Location plans make a Location card. Item plans make an Item card. A colony rule such as Stack Size currently changes a colony number. The finish could still land a card (a kept rule card, a token), or it could apply the effect and leave no new card. The working output rule says a finish produces a new card. Colony rules are the exception still sitting on the table.

<a id="open-13"></a>
13. **Stack Size vs tier uses.** Stack Size is written as three identical one-shot copies. Each finished copy adds **+1**, and three copies raise the start cap from **3** to **6**. If Stack Size were a single paper with uses, one find could mint the whole climb. If each copy is its own paper, the three finds stay the scarcity. Tier uses and the three-copy set need one shared rule so stack cap does not jump ahead of the rest of reuse.

<a id="open-14"></a>
14. **Whether a Workshop can keep making a known recipe after the paper is spent.** Item rarity currently treats a blueprint as the pattern that lets the colony try to make more of a rare find. Uses cap how many cards one paper can mint. After the last use, the Workshop could forget the recipe until another paper appears, or it could keep the pattern as colony knowledge and keep crafting without the paper. The first path keeps cards scarce. The second path turns a finished recipe into a permanent unlock, which is closer to a build menu unless some other limit stays.

<a id="open-15"></a>
15. **Where the unfinished plan sits until work starts.** Arrival is usually hand, then worked when ready. Gameplay still leans: blueprint in hand until engineered. Board plans need the paper on the mat so people can stand adjacent. Workshop plans need the paper attached or nested. Open: whether you place the paper as soon as you want to work it, or the hand copy starts the job from the tray. Hand cap is small, about 3–5.

<a id="open-16"></a>
16. **Starter known plans vs pure finds.** Starter lean: the first camp can forage or claim a starter site. Field, Storage, and other first structures may be known crude plans or already implied by the start. Pasture, smithy, power, better weapons, story, enhancements, and stack-cap plans are recovered. Open: which first buildings are known from day one, which arrive as papers in the opening hand, and which must be found. Day-one survival needs a thin kit. Specialized capability stays scarce.

<a id="open-17"></a>
17. **Whether a scavenge site can drop a blueprint.** A site that lists Scavenge can yield scarce cards. Item drops are already on that path. A chance OUT for a blueprint would make exploration the find engine for plans as well as gear. The other path is events, story, and a small hand as the only sources. Drop rate, which sites can yield a paper, and whether the paper’s level follows the site’s level band stay with this.

<a id="open-18"></a>
18. **Schematics tray vs hand after finish.** Gameplay lists a known-schematics tray for engineered recipes, so the small hand stays free for finds. If uses remain, the paper still has work left and may need to stay in hand or on the mat. If the Workshop keeps the recipe after the paper is spent, the tray is where that knowledge lives. If a spent paper is discarded, the tray may be empty. This is the post-finish home for a plan.

<a id="open-19"></a>
19. **Full Location, recipe, and enhancement catalog.** Stack Size and Smelter are listed. Field, Pasture, Workshop, Storage, recipes, and later enhancements land here when written. Catalog size decides how much of the colony is recovered paper versus starter implication. Each entry needs board vs Workshop, uses, goods cost, and output card.

<a id="open-20"></a>
20. **Average output level, when the workers differ.** Output level is the average character level of everyone who worked the job. Two workers at 8 and 20 give 14. Open: rounding when the average is a fraction, and whether a worker who joined late or left early still counts. Character, Location, and Item levels already sit on the 1–60 ladder, so the output number has to land on that same scale.

<a id="open-21"></a>
21. **Selling a live paper vs a spent paper.** Production allows selling duplicate blueprints, and asks whether the buyer gains knowledge or only flavor. A live paper still has uses, so a sale is selling remaining output. A spent paper is scrap. This sits next to Open 11 and Open 14: sale, discard, or keep, and whether knowledge leaves with the card.

### Related

- [logistics.md](logistics.md) · [production.md](production.md) · [gameplay.md](gameplay.md) · [ip.md](ip.md) · [cards/character.md](cards/character.md) · [cards/location.md](cards/location.md) · [cards/item.md](cards/item.md) · [cards/event.md](cards/event.md) · [cards/story.md](cards/story.md) · [gui.md](gui.md)
