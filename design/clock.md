# Clock

Parent: [overview.md](overview.md) · Loop: [gameplay.md](gameplay.md#clock) · Presentation: [gui.md](gui.md)

How time runs on the mat: play / pause, rearranging while paused, the colony clock, and the timed-job overlay.

Play stays **realtime**. The mat keeps running while you place, open cards, and give orders. Pace stays calm. Click speed is not the skill.

---

## Controls

| Input | Does |
|-------|------|
| **Space** | Toggle pause / resume |
| **HUD play / pause** | Same toggle |

- Play and pause are the only clock speeds. The run uses one running speed.
- **Pause** stops the clock. Work cycles, explore timers, hunger drain, eating, reload, rot, healing apply time, recovery, carts, combat timers, engineering, and world pressure all hold.
- **Resume** continues from the same remaining times.
- The mat stays playable while paused. You can read cards, open a character, and move cards.
- **Menu** leaves the run. Pause holds the run.
- Raids and alerts leave the clock running. The player chooses when to pause.
- A new run opens with the clock **running**. Continue comes when saves exist.

---

## Colony clock

The HUD shows a colony clock beside play / pause.

A colony day has **24 hours**. Day / night comes later and will use that same day. Later presentation try: a rotating or moving light source, and a darker night light.

**1 real minute = 1 colony hour**. A full day is **24 real minutes**.

Working read: **Day 1 Hour 1**, then **Hour 2**, **Hour 3**, through **Hour 24**. After Hour 24 the clock becomes **Day 2 Hour 1**. The HUD shows day and hour.

Pause holds the colony clock with the rest of time. Resume continues from the same day and hour.

A Location work cycle starts at **1 minute**, so one cycle is one colony hour — [cards/location.md](cards/location.md#work-time).

---

## Moves while paused

Cards move freely while the clock is held.

A move is always allowed. After the card lands, the job reads the new seats. Whether that job stalls, keeps remaining time, or resets **depends on the process**.

The same seat rules apply while the clock is running. Pause is thinking time. A live pull of a worker is still a pull.

Working picture:

| What moved | Work cycle | Explore |
|------------|------------|---------|
| Worker leaves the seat; Location stays | Cycle stalls and **keeps** remaining time | Leaving **resets** the timer — [gameplay.md](gameplay.md#board-verbs) |
| Worker returns to a seat | Cycle continues from the kept remainder | Explore starts again from the full timer |
| Location picked up; worker left behind | Seats break with the old neighbors | Same |
| Location and worker moved together | Seats can stay intact if they land together | Same idea |
| Input stack pulled off a resource seat | Current cycle keeps going. Inputs were consumed at cycle start. The next cycle needs the input | Explore usually spends no input |
| Output seat full | Production locks until an output position is free, then resumes immediately | Reward still needs a place to land |

Wounds, fights, and a downed worker stall work the same way a missing worker does. The person is no longer free to work.

A stalled work cycle **keeps** remaining time. Explore already **resets** on leave.

---

## Timed-job overlay

Every timed job uses one overlay: a radial circle on the card picture, remaining time in the middle, and a white caption under the ring naming the job.

- The ring is **white**, **50%** transparent.
- The ring fills **clockwise**.
- The ring **builds** as the job runs. A finished job is a **complete circle** (100%).
- Remaining time counts **down** in the middle.
- Digits show only the parts they need: **`1m 12 s`**, **`1m`**, **`12 s`**.
- Jobs under **1 s** use decimals: **`0.5 s`**, **`0.25 s`**.
- White text under the ring, inside the picture, says what the card is doing, such as **Eating**, **Reloading**, **Scavenging**, **Chopping lumber**, **Mining**, **Smelting**, or **Cutting wood**. The caption has no filled background.
- **Idle hides the ring.** A card with no running job shows a clean picture.
- **Pause keeps the ring.** Same number, same fill, same caption, no tick.
- **Blocked production keeps the ring.** If a staffed Location cannot run because inputs are missing or no output seat is free, the ring stays on the picture, turns **red**, and the remaining time stands still. Hovering the ring names the problem.
- One card, one running job, one ring.

The timer is a live overlay on the painted picture. It stays glued to the card through pan, zoom, lift, and flip, and reads on the face.

### Where it sits

| Card | Jobs on the picture |
|------|---------------------|
| **Location / Event** | Production, exploration, and other site work |
| **Blueprint** | Engineering, while the plan is on the mat |
| **Character** | Attack, eating, reload, healing apply time, rest recovery, and other personal timed jobs |

A character self-action ring and a neighboring Location production ring can run at the same time.

A producing Location starts at a **1 minute** work cycle — [cards/location.md](cards/location.md#work-time). Inputs are consumed at cycle start. When the circle completes, Always output lands, then each chance rolls. If a fit worker is still on a seat and free to work, the next cycle starts. If no output position is free, or the recipe still lacks inputs, production is blocked: the ring stays, turns red, and time holds until the block clears. Hovering that ring tells what is missing.

Field and Pasture use the Location ring. Nested crop and animal cards stay inside.

A shared hinge worker can staff two Locations. Each staffed Location shows its own ring.

Hunger stays a bar on the character. Food rot stays a readout on the food card.

Explore still resets if the person leaves. A stalled work cycle keeps its remainder; the ring hides while the site is idle, and returns at that remainder when a fit worker is back on a seat.

---

## What the player should read

1. Space, or the HUD toggle, holds or runs the clock.
2. The HUD clock shows the colony day and hour, on a 24-hour day.
3. A running job shows a clockwise white ring, a counting-down time, and a white caption for the job on that card’s picture.
4. An idle card shows no ring.
5. A staffed Location that cannot produce keeps a red ring with frozen time. Hovering the ring names the missing input or the full output.
6. Pause freezes the rings and the colony clock. Cards can still move.

---

## Review

Reviewed against the current clock calls, Location work time, explore reset, combat / reload durations, hunger and rot, engineering, and the HUD.

**Holds**

- Realtime play, calm pace, Space and HUD play / pause, one running speed.
- Pause holds timed jobs. Cards still move. Menu leaves the run.
- Raids and alerts leave the clock running.
- 24-hour colony day. 1 real minute = 1 colony hour. Day / night later.
- Stalled work keeps remaining time. Explore resets on leave.
- One white 50% clockwise overlay. Idle hides it. Pause keeps it. White caption under the ring names the running job.
- Blocked production keeps the ring, turns it red, and holds the remaining time. Hover names the problem.
- Character self-action rings and neighboring Location production rings can run at the same time.
- Digits show only the parts they need. Jobs under 1 s use decimals.
- New run opens running.
- Inputs consume at cycle start. Missing inputs or a full output seat block production until the seat or input is fixed.

**Watch**

- A Location work cycle and one colony hour are both **1 real minute**. That pairing is useful, and it will drift if either number changes later.

---

## Later

- Continue, when saves exist.
- Day / night presentation on the 24-hour day.
- Personal skills, production quality and speed, and how wounds affect those.
- Cart haul overlay.

---

## Related

- Session loop and board verbs: [gameplay.md](gameplay.md)
- Location work cycle: [cards/location.md](cards/location.md#work-time)
- HUD: [gui.md](gui.md)
- Engineering: [blueprints.md](blueprints.md)
- Hunger, rot, healing apply time: [gameplay.md](gameplay.md#hunger) · [cards/item.md](cards/item.md#10-food) · [cards/item.md](cards/item.md#11-healing)
