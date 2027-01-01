# Review

What is ready for a person to test. Development goes on while the list waits.

**How it works**

1. When something is built, it gets an entry here: what is new, how to test it, and what to decide.
2. You test when you are at the computer, and answer under **Your verdict**. A word is enough: *good*, *change: …*, or *drop it*. Answering in the chat works too.
3. After your verdict, the change is made and the entry goes to [Done](#done).
4. Until then, the work continues on the lean written in the entry. Nothing waits for an answer unless it says **Blocked**.

**Start here:** open http://localhost:5173, or run `npm run dev` in `demo/` if it does not answer. Choose **New game** and get to the board. Testing tools are in the debug menu: **right-click the mat**.

| # | What | Time | Answer needed |
|---|------|------|---------------|
| [R1](#r1) | Quest card: Build a Shelter | 5 min | Pace, look, story |
| [R2](#r2) | Debug menu | 1 min | Good or not |
| [R3](#r3) | Life on the land, and pause | 3 min | Too much or too little |
| [R4](#r4) | Combat alpha | 30 min | 15 decisions |
| [R5](#r5) | Groundwork for saves, and smaller art | 5 min | Anything that looks or works worse |

---

<a id="r1"></a>

## R1. Quest card: Build a Shelter

**Added:** 1 January 2027 · **Design:** [player_drive.md](design/player_drive.md#quest-cards)

The first quest card, with three sides: task, story, reward.

**The short way**

1. Right-click the mat and choose **Add quest**.
2. Right-click again and choose **Finish quest**. The quest opens at once.
3. The card lifts and rushes up to you. Click through the three pages of the story.
4. Watch the rewards jump out and the card vaporize.

**The real way**

1. Add the quest. Put a person beside it.
2. Put 5 Wood around it, one or more at a time. Use **Spawn card** if the camp has none.
3. Wait 2 minutes, or raise **Speed** in the debug menu. The picture should gain color on the way.
4. The card glows when it is done. Click it.

**Look for**

- [ ] Is it clear what the card needs, at normal zoom?
- [ ] Does it feel like you pick the card up, and put it back down?
- [ ] Are three pages right, or too much to read?
- [ ] Does the story make it clear why you get each reward?
- [ ] Is the whole sequence too long, too short, or right?
- [ ] Do the torn holes look right, or messy?
- [ ] Is gray turning to color easy to notice?
- [ ] Do the three new pictures fit the style of the intro?

**Decide**

| Question | Until you answer |
|----------|------------------|
| Are Calder and the Clear Land blueprint the right rewards? | They stay |
| Keep the three pictures as they are? | They stay |
| Does the story have the right tone? | First draft stays |
| What does a finished shelter do on the mat? | Nothing appears on the mat |
| Should the full-screen story be only for milestones? | Yes |

**Not finished, so no need to report:** the limit of 2 quests is missing, and quests do not come by themselves.

**Your verdict:**

---

<a id="r2"></a>

## R2. Debug menu

**Added:** 1 January 2027 · **Design:** [gui.md](design/gui.md#debug-menu)

The row of debug buttons is gone from the screen. Everything is in a menu on right-click.

1. Right-click the mat. Try **Spawn card**, **Speed**, and **Stats**.
2. Hold the right button and drag. The view should move, and no menu should open.
3. Right-click a card with a level. Its own panel should open.

- [ ] Is anything you use often harder to reach now?

**Your verdict:**

---

<a id="r3"></a>

## R3. Life on the land, and pause

**Added:** 1 January 2027 · **Design:** [terrain.md](design/terrain.md#life)

Wind, dust, dry leaves, and fireflies. Pause now stops all of it.

1. Watch the board for a minute without doing anything.
2. Press **Space**. The wind should die down, and cards should still move.
3. Set **Light** to night in the debug menu and look for fireflies.

- [ ] Does the movement pull your eyes away from the cards?
- [ ] Does pause feel like pause?

**Your verdict:**

---

<a id="r4"></a>

## R4. Combat alpha

**Added:** before this list was started · **Design:** [combat.md](design/combat.md#review)

It has its own guide with 16 things to try and 15 decisions. Nobody has tested how it **feels** yet.

If time is short, do these three from the guide:

1. **Attack** (2): is the forecast easy to understand?
2. **Pull out** (3): do 3 seconds and a free strike feel fair?
3. **Down and rescue** (10): do you notice in time that someone fell?

Then the decision that matters most for what comes next: **how often should raids come, and what starts them?** The lean is that most come from locations the player has placed.

**Your verdict:**

---

<a id="r5"></a>

## R5. Groundwork for saves, and smaller art

**Added:** 1 January 2027 · **How it is built:** [ARCHITECTURE.md](demo/ARCHITECTURE.md)

Nothing new to see. The code under the cards was rebuilt so a run can be saved, and all art became smaller files. It should look and play as before, only smoother.

1. Play a few minutes as usual: move cards, fill a kit, start a raid from the debug menu.
2. Hold **Alt** over a few cards. The large picture should be as sharp as before.
3. Add several cards from the debug menu. The game should not stutter.
4. Go to another tab for a few minutes and come back. The clock should have stood still.

- [ ] Does any card or frame look worse than before?
- [ ] Does anything behave differently?

**Your verdict:**

---

## Done

Nothing yet.
