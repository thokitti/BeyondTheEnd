# Effort upgrade

Parent: [overview.md](overview.md) · Clock: [clock.md](clock.md) · Loop: [gameplay.md](gameplay.md)  
Work: [cards/location.md](cards/location.md#work-time) · Hunger: [hunger.md](hunger.md) · Engineering: [blueprints.md](blueprints.md)

Revamp of how jobs run. A job stores **effort**. People add **contribution**. Time is the live conversion of leftover effort at the current contribution.

This note is the working write-up of that overhaul. Older clock and Location text still talks in remaining seconds until those docs are synced.

---

## Design intent

- Work costs **effort**. A mine cycle, a scavenge, a blueprint finish, and similar jobs are piles of work. A Location cycle starts at **1 person-minute**, base: no skill and no modifiers.
- People on the job add their current contribution. More fit people fill the pile faster.
- The overlay still shows time. That time is calculated: leftover effort, at this crew, lands in **N seconds**.
- The growing radial circle is the only presentation of effort. Fill is effort done. Digits stay in seconds.
- Pulling a worker off a keep-effort job changes contribution immediately. The leftover pile stays. The leftover person finishes it at the new rate.
- Four worker seats are the crew. Extra fit people on those seats add work.
- The complete output of a card lands when the complete effort for that job is in.

---

## Stored work

A running job keeps:

| Stored | Meaning |
|--------|---------|
| **Effort cost** | Work the job needs to finish. A Location cycle starts at **1 person-minute**, base: no skill and no modifiers. |
| **Effort done** | Work already put in by whoever was contributing. |
| **Contribution** | Sum of the people who are fit to work this tick, after hunger, wounds, skills, tools, and other modifiers. |

Then:

**remaining time = (effort cost − effort done) / current contribution**

**Effort done** is the remainder. Pause holds it. A keep-effort stall holds it. A lose-effort interrupt throws it away.

Time on the card is always a readout of that remainder and the people present **now**.

Effort cost is a rules number. The face, the ring, and the hover do not print it as its own unit. A Location cycle can still be thought of as **1 minute** for one healthy person at **base**: no skill and no modifiers.

**1 person-minute** is that base pile. Skills and modifiers change how fast people fill it, and later may change quality. They do not rewrite the job’s printed base cost. Skill gives a small speed bonus and mainly improves the result — [skills.md](skills.md).

---

## Additive contribution

Contribution is **additive**.

| Crew | Rate | 1 person-minute of work |
|------|------|-------------------------|
| 1 healthy person, base | 1 | 60 s |
| 2 healthy people, base | 2 | 30 s |
| 3 healthy people, base | 3 | 20 s |
| 4 healthy people, base | 4 | 15 s |
| 1 healthy + 1 at 50% | 1.5 | 40 s |

A Location has **4** worker seats. Every fit person on those seats contributes, up to four.

Base contribution is **1** for one healthy person with no skill and no modifiers. Hunger, wounds, skills, tools, and later card identity then change that person’s contribution. Hunger already scales contribution: from hunger **26** upward, that person’s contribution falls with the hunger penalty — [hunger.md](hunger.md). Wounds cut that person’s contribution the same way staffing already leans: wounded ≈ half — [gameplay.md](gameplay.md#production-adjacency-recipes). Downed, fighting, exploring, or otherwise not free to work: contribution **0**.

A later card can still carry its own base effort cost. That printed base is still without skill and modifiers.

A shared hinge worker can still staff two Locations. That person adds contribution to each job they are allowed to staff.

All effort jobs use this same contribution. Hunger and wounds stretch mining, engineering, eating, reload, strike recovery, healing apply, and rest recovery alike.

---

## Time is a calculation

The player still reads seconds. The job does not store a leftover clock.

Example, mine cycle, **1 person-minute** base:

1. Two healthy workers at base start. Remaining time: **30 s**.
2. After 15 s, half the effort is done. Remaining time: **15 s**.
3. One worker is pulled off. Effort done stays at half. Contribution is now 1.
4. Remaining time jumps to **30 s**. The leftover person finishes the leftover work.

The ring stays at halfway, because half the work is done. The digits can jump when the crew changes. That jump is the readable event.

Hover uses the same conversion. Working picture: *at the current contribution, this job reaches the required effort in 43 seconds.* The hover can show the crew and each person’s penalties. The result stays in seconds.

---

## Overlay

The shared timed-job overlay stays — [clock.md](clock.md#timed-job-overlay).

- The growing ring is the only view of effort. It fills with **effort done / effort cost**. It does not fill by clock time.
- Fill speed follows contribution. Two people fill it faster. A slower person fills it slower.
- Remaining time in the middle is the live conversion.
- The icon in the ring still shows the job, and hover names it: Mining, Scavenging, Engineering, and so on.
- Pause keeps the ring, the fill, and the digits.
- Blocked production keeps the ring, turns it red, and holds **effort**. Digits stand still because contribution is not filling the pile. Hover names the missing input or the full output.
- Idle hides the ring.

When a keep-effort job stalls with nobody on a seat, leftover effort stays. The ring hides while the site is idle, and returns at that remainder when a fit worker is back.

A finished job is a complete circle, because the effort cost is filled. The card’s complete output then lands.

---

## Keep effort, or lose it

Interrupt rules belong to the **process**. Contribution always uses the same conversion.

| Process | Effort cost | Who contributes | Interrupt |
|---------|-------------|-----------------|-----------|
| Harvest and production: Mine, Forest chop, Field, Pasture, Smelter, Sawmill, Workshop | Start **1 person-minute**, base; later per-card tune | Fit people on worker seats | **Keep** leftover effort |
| Engineering a blueprint | Larger than a Location cycle | Adjacent engineers, additive | **Keep** leftover effort |
| Explore | Explore effort | Adjacent explorers | **Lose** effort. Leaving already resets |
| Scavenge | Start **1 person-minute**, base | Adjacent scavengers | **Lose** accumulated effort when the site has no fit scavenger |
| Personal jobs: eat, reload, strike recovery, healing apply, rest recovery | Personal effort | That one person | These jobs are prioritized and run to finish. Keep vs lose remainder is not a blocking call |
| World clocks: hunger rise, food rot, starvation HP | Colony clock | Nobody works these | Pause holds them |

A stalled mine with nobody on a seat keeps the pile. Engineering keeps leftover effort the same way, so a long plan can pause for a raid.

Rural, Suburbs, and City are scavenge sites. Their cycle is a search. Scavenge interrupt is **site idle**: leftover search effort is lost only when no fit scavenger remains. One of two scavengers leaving slows the search. Both leaving wipes it. The next start is a fresh search.

Explore, for now, uses the same effort conversion. Leaving still loses the pile. A later redo may lock the card and treat the explorer as away, unable to be reassigned. Extra explorers do not need a special rule before that redo.

Forest and Mine keep harvest remainder. Occasional scavenge on those sites rides the same cycle: the complete output, harvest plus any chance finds, lands when the complete effort is in.

Pause is thinking time. A full output seat, or missing inputs on a job that has not started, is a hold. Those holds keep effort.

Inputs still spend at cycle start. The committed production cycle keeps leftover effort until that batch lands.

---

## Personal and combat

Every job a person is doing uses effort. That person supplies contribution. Hunger and wounds stretch those jobs.

- **Eating** takes personal effort.
- **Reload** is the gun’s effort.
- **Strike cooldown / weapon Time** is recovery effort. A slower fighter is ready later.
- **Healing apply time** is person-effort. The treatment fills at that person’s contribution.
- **Rest recovery** is person-effort. A slower person takes longer to become fit again.

Combat still has one fighter. Contribution is that person’s current speed.

Personal jobs sit on the **character** ring. Production sits on the neighboring **Location** ring. Those two rings run at the same time: a worker can eat, reload, or heal and keep producing. The Location keeps filling its own effort pile while the character finishes the personal job.

Personal jobs are prioritized and finish before other character jobs. A fight, explore, or similar character job waits until the personal job is done. Production does not wait, because that timer lives on the building.

Whether a broken personal job would keep leftover effort or throw it away stays idle. The job is meant to finish.

World processes stay colony-clock time, because nobody is putting work in:

- Hunger **+1** per colony hour
- Food degradation
- Starvation HP loss

---

## What the player should read

1. A job is a pile of work. People fill that pile.
2. The ring is the only effort read. It shows how much of the pile is done.
3. The digits show how long the current crew needs to finish the rest.
4. Pull someone off a mine, and the ring holds while the digits jump, because the leftover work now has fewer people.
5. Pull the last scavenger off a search, and the unfinished search is gone.
6. Hover can say the job finishes in **N seconds** at the current contribution.
7. Output lands when the ring is full.
8. A character ring and a neighboring Location ring can fill at the same time. Eating does not stall the mine.

---

## Later

- Cart haul uses the same effort conversion when haul time is designed. A driver doing the haul contributes.
- Explore and scavenge may later lock the card and treat the person as away, unable to be reassigned.
- Per-card effort costs still tune from the **1 person-minute** Location start, base without skill and modifiers. Blueprint finish stays longer than a Location cycle.
- Skill adds a small speed bonus, +0.5% per point of score as a working number — [skills.md](skills.md). The base person-minute stays the unskilled, unmodified pile.

---

## Sync later

These docs still describe leftover **time**. After this revamp is accepted, they need the effort wording:

- [clock.md](clock.md) — stall keeps remaining time; overlay countdown
- [cards/location.md](cards/location.md#work-time) — 1 minute cycle; extra workers shorten a cycle
- [gameplay.md](gameplay.md) — staffing cap start at 2; stalled cycle keeps remaining time
- [hunger.md](hunger.md) — two adjacent characters divide job time by two
- [blueprints.md](blueprints.md) — labor duration, extra workers, leave remainder
- [logistics.md](logistics.md) — “staffing cap still applies”

Leftover working notes in `SPEC.md` and the demo also still stop a building at two workers. This revamp uses the **4** worker seats.

---

## Related

- [clock.md](clock.md) · [gameplay.md](gameplay.md) · [hunger.md](hunger.md) · [blueprints.md](blueprints.md)
- [cards/location.md](cards/location.md) · [cards/character.md](cards/character.md) · [cards/item.md](cards/item.md)
- [logistics.md](logistics.md) · [gui.md](gui.md)
