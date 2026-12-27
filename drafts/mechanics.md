# Mechanics *(discussion mockup)*

**Status:** Discussion only. Not canon.  
**Purpose:** Describe how play resolves: chance, skills, gear, jobs, and output. Formulas and final skill names come later.

Canon lives in [`design/`](../design/). When a call lands, copy the decision there and leave this file as the trail.

---

## 1. What this document covers

High-level mechanics, before tables:

1. **Resolution** — where randomness lives.
2. **Skills** — what a skill is allowed to change.
3. **Gear and seats** — what kit and adjacency change.
4. **Jobs** — work, fight, explore, engineer, as the same person on the same clock.
5. **Output** — speed, amount, quality, and finds as separate dials.

A mine, a strike, and a trip are examples of those dials. None of them is the subject of the file.

---

## 2. Resolution

### 2.1 Visible dice

Discussion lean: **chance can exist; visible dice throws are a poor everyday face.**

The player’s real move is placement: who stands where, who leaves work, which card sits next to which. A bounce of a die on every strike or every work cycle steals that. Realtime then fills with a ceremony the board has to wait on.

Hidden chance is a different question. The mat can still show the result: a wound, a find, a faster or slower job.

### 2.2 Three homes for randomness

| Home | What it does | What stays stable |
|------|----------------|-------------------|
| **None** | Numbers resolve. Same setup, same result. | Everything. Replay comes from cards, seats, and who you send. |
| **Damage / magnitude** | How hard a hit lands, or how large a yield is. | The act itself. A strike still happens. A farm still produces. |
| **Skill / act** | Did this go well? Hit, miss, mishap, better find. | Can color fight, explore, craft, and work with one rule. |

These are homes, not die sizes. d20, d100, or 2d6 are a later costume. First decide **whether** a throw exists, and **on which layer**.

### 2.3 Two kinds of chance

- **Act chance** — success, miss, complication.
- **Magnitude chance** — a swing in the amount after the act happens.

Skill dice are act chance. Damage dice are magnitude chance.

### 2.4 Split worth discussing

A colony with production chains wants a countable mat. Farms, mines, seats, and wounded workers should stay readable.

A scavenge world still wants surprise. Finds, ruins, and fights should feel alive.

| Domain | Lean | Why |
|--------|------|-----|
| Work and chains | Persistent | The mat should stay plannable. |
| Combat | Small magnitude swing | Fights feel alive; wounds still follow from who was sent. |
| Explore, risky craft, events | Skill / act chance | Those acts are already uncertain. |
| Loot drops | Own chance layer | A find is a surprise. A mine output is a plan. |

Full skill throws on every work cycle make the colony noisy. Full determinism makes combat and trips dull. Damage-only keeps the board honest and saves personality for people, gear, and seats.

### 2.5 Still open on resolution

- Visible throw, hidden throw, or no throw.
- Combat: always-hit with a damage swing, or hit / miss, or both.
- Whether every job uses the same resolver.
- Whether any work skill ever rolls, or work stays duration + yield.
- How large a swing may be before placement stops mattering.

---

## 3. What a skill may change

A skill is a rating on a person. Before naming the sheet, decide **which dial** a matching skill turns.

| Dial | Meaning | Reads on the board as |
|------|---------|------------------------|
| **Speed** | The job finishes sooner. Cycle time drops. | Faster timer, more throughput. |
| **Amount** | More units per cycle, or a higher Always line. | Bigger stack, same clock. |
| **Quality** | The output card sits higher on the quality ladder. | Better mark on the result. |
| **Chance** | Better odds on a bonus find or a risky act. | More surprises, same base job. |
| **Gate** | Low skill works poorly, or cannot take the job. | Empty seat, crawl, or blocked recipe. |

One skill should turn **one primary dial**. Speed and quality on the same number makes the card hard to read and the chain hard to tune.

Secondary effects can come later. The first rule is: name the dial.

### 3.1 Work skills and buildings

A producing Location already has its own identity, recipe, and quality mark. The worker is the person on the seat.

Discussion split:

| What | Sets |
|------|------|
| **Building / site** | What comes out, base rate, quality ceiling of that place. |
| **Worker skill** | How well that person runs it — usually **speed** or **amount**. |
| **Tool** | A small bump while that person staffs the matching job. |
| **Building quality** | Efficiency of the place itself. |

If both the mine and the miner raise quality, two systems fight over the same output mark. Cleaner: the **place** owns quality of bulk; the **person** owns how fast or how much the place runs.

### 3.2 Mine example — Mining: speed or quality?

A mine produces Metal while a character staffs it.

**Speed.** Mining shortens the cycle or raises throughput. A strong miner feeds the workshop sooner. The chain feels the person immediately. Weak Mining still works the seat; Metal still arrives, slower.

**Amount.** Mining adds Metal per cycle. Close cousin of speed over a longer window. Same idea: the chain gets more input.

**Quality.** Mining raises Metal from Crude toward Pristine. This only matters if later recipes **read** Metal quality. If a pipe and a wall ignore input grade, Mining-as-quality is invisible on the mat.

**Chance.** Mining raises the odds of a bonus find from the mine. That belongs to scavenge sites more than to a staffed building.

Discussion lean for a **building**:

- Mining on a mine → **speed** or **amount**.
- Mine card quality → efficiency and, if bulk quality is used, the **grade** of Metal.
- A smith or workshop skill later → **quality** of the Item or part being made.

Work stays persistent. Mining changes the clock or the stack. It does not roll each cycle.

Still open: speed vs amount as the one Mining dial; whether any bulk good carries a quality the recipes consume; whether a very low Mining score only slows, or also cuts amount.

### 3.3 Other jobs, same dials

| Job | Natural primary dial | Chance? |
|-----|----------------------|---------|
| Staff a producer | Speed or amount | No, if chains stay plannable. |
| Engineer a blueprint | Speed of labor; later quality of the finish | Optional mishap, not every tick. |
| Fight | Hit strength, soak, cooldown | Small combat swing. |
| Explore / scavenge | Speed from travel; haul from kit; quality or chance from a find skill | Yes, on the take. |
| Drive / haul | Speed of the cart or trip | No. |

---

## 4. Gear and adjacency

Kit and neighbors change the same dials skills do. They should stay readable as **chosen** bonuses.

| Source | Typical dial |
|--------|----------------|
| Weapon | Combat strength |
| Armor / helmet | Soak |
| Ammo | Ranged shots available |
| Tool | Matching work speed or amount |
| Backpack | Haul / trip capacity |
| Vehicle beside a person | Travel or cart speed; extra haul |
| Adjacent seats and inputs | Whether the job can run at all |

A skill and a matching tool can stack on the **same** dial. They should not each invent a new hidden stat.

---

## 5. Jobs on one clock

A person holds one job: work, fight, explore, or engineer. Moving them is the assignment. Wounds cut work as they land.

| Job | Player commit | Resolve |
|-----|----------------|---------|
| Work | Stand on a worker seat, free to work | Clock + recipe. Skill/tool on speed or amount. |
| Fight | Order a strike, pick a target | Auto + light swing. Cooldown. Wounds now. |
| Explore | Stand at a site that offers it | Timer. Kit and travel skills on speed and haul. Find skill on the take. |
| Engineer | Labor a blueprint | Timer. Engineering on speed; finish quality still open. |

Combat and exploration notes from earlier talk sit under these jobs. They do not need their own document until a call is made.

### 5.1 Fight

- Order, auto resolve, cooldown.
- Weapon sets the hit; matching fight skill scales it; Defence and wear soak it.
- Open: damage swing, hit / miss, or both.
- Open: auto-defend adjacent threats, or order-only.

### 5.2 Explore

A site offers a timed trip. The site decides **what** can return. People and kit decide speed, haul, quality, and danger.

| Factor | Dial |
|--------|------|
| Movement | Speed on foot |
| Driving + adjacent vehicle | Speed, faster than foot |
| Backpack | Haul |
| Vehicle | Extra haul |
| Weapons, ammo, medkit | Fight on the trip |
| Find skill (Foraging or later name) | Quality or chance of the take |

Leave-seat, crew size, trip fight on the mat vs inside the timer, and whether backpack and vehicle add or replace, stay open.

---

## 6. Output — keep the dials separate

Every result should be readable as one or more of:

1. **Speed** — when it lands  
2. **Amount** — how much  
3. **Quality** — how good the card is  
4. **Identity / find** — what card appeared  
5. **Harm** — who got wounded  

If a single skill moves three of these, the player cannot tell why the mine sped up or why the Metal improved.

---

## 7. Questions to settle next

1. Resolution home: none, damage, skill, or the split in §2.4.
2. Combat: always-hit + swing, or hit / miss.
3. Work skill primary dial: **speed** or **amount**.
4. Mine: confirm Mining as speed/amount; mine quality as grade/efficiency.
5. Whether bulk goods use quality that recipes consume.
6. Craft / engineer: does the worker skill raise **quality** of the finished card?
7. Explore find skill: quality, rarity, or both.
8. Visible vs hidden chance.
9. Final skill names, after the dials are chosen.

---

## 8. Out of this draft

- Exact formulas, HP, cooldown lengths.
- Front / back character card layout.
- Loot tables per Location.
- Nested expedition maps.

*Mockup for discussion. Edit freely. Canon stays in `design/` until a call is made.*
