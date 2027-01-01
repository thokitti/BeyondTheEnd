# Combat

Parent: [overview.md](overview.md) · Gameplay: [gameplay.md](gameplay.md#combat)

How people fight on the mat: enemies, attacking, defending, guns, going down, and how a card disappears.

**Status:** alpha. Everything in [What the alpha includes](#alpha) is playable in the demo. All numbers are working numbers. What to test and review is [at the bottom](#review).

---

## The idea

**A fight is a job.** It happens on the same mat, on the same clock, with the same timer ring as chopping wood. There is no battle screen.

- **Card game:** where a card lies decides the fight. Who stands beside whom, who stands in front of the gun, what stands in the way.
- **Simulation:** people fight on their own. Everyone who fights is not working, so a raid costs production even when nobody is hurt.
- **RPG:** level, gear, and skills decide who wins. People can be lost for good.

**People fight on their own, but only the player moves them.** The player does not control each strike. The task is where everyone stands, who they aim at, and whose work can wait.

---

## How a fight goes

1. **Enemies enter** at the edge of the land, one step every 3 seconds. A line on the ground shows where each one is heading: **red** to fight, **yellow** to steal, **gray** to leave.
2. **Guns fire** by themselves at the nearest enemy in reach and in sight.
3. **Contact.** Cards beside each other fight, also on the diagonal. They hit each other on their weapon's Time.
4. **Nobody of yours walks.** Not to attack, not to help, not to rescue. They fight from where the player put them.
5. **Work pauses** while a person has a target, and picks up where it stopped. Others at the same place keep working.
6. **People on a trip are out of it.** They cannot attack, be attacked, or be moved until they are back — [Away on a trip](#away).
7. **It ends** when one side is down or gone.

### What the player can do

| Action | How | Cost |
|--------|-----|------|
| **Choose a target** | Click the lit attack icon on a person, then an enemy. Or select several people and click an enemy | |
| **Attack** | Drop a person on an enemy. They take a place where they can hit it. Hovering shows the [forecast](#forecast) | They leave their job |
| **Reinforce** | Place someone beside the enemy | They leave their job |
| **Pull out** | Drag a fighting person away | 3 seconds, and the enemy gets a free strike at once |
| **Save someone** | Place a person beside someone who is [down](#down) | 8 seconds of their time |
| **Save goods** | Kill the thief before it leaves. It drops what it took | |
| **Block the way** | Put cards in the path. Enemies walk around | |
| **Move someone who is away** | Drag them to a free space. It is reserved, and they go there when they are back | They finish the trip first |
| **Pause** | Space. Everything stops, and cards can still be moved | |

**The attack icons are buttons.** The melee or ranged icon on a person turns red when that weapon can hit someone. Only one is lit at a time, so it also shows how they fight. Press it and the enemies they can hit glow. Press one of those to choose it. Esc, or a click elsewhere, cancels. This works while paused.

A person stays on a chosen target until it falls or gets out of reach, then chooses for themselves again: the weakest beside them, or the nearest to shoot at.

**Locked in combat:** a person with an enemy beside them cannot simply be moved. Dragging them away is always a pull out. This is what makes placement matter before the fight.

<a id="away"></a>

### Away on a trip

Work at a place outside the camp is a **trip**: Rural, Suburbs, City, Forest, and Mine. One trip is one work cycle. Work at buildings in the camp is not a trip.

- **Away:** the card is dimmed and shows a boot with the time left. The person cannot attack, be attacked, or be moved. They do not block shots.
- **The place is locked too**, as long as someone is out there.
- **Dragging either card reserves a space.** The card goes back and stays until the trip is over. The reserved space shows a faint copy of the card with the same countdown. Dropping the card on its old space cancels.
- **A reserved space is kept free.** No other card can be placed there, and goods do not land there. Enemies can still walk over it. If one stands there when the trip ends, the card takes the nearest free space.
- **Nobody sets off** while an enemy aims at them or is within two spaces, or while the game is paused.
- **Enemies wait.** With nobody to fight and nothing to steal, they stand beside someone who is away. The fight starts when that person is back.

---

<a id="power"></a>

## Power: one curve for everything

The old curve ran from 10 to 18,300. Going from level 1 to 2 tripled the damage, while health barely moved. Damage, health, and armor now share one number:

```
Power(level) = 10 × 1.06^(level − 1)      each level is 6% stronger
```

| Level | Power | Health, plain person | Full armor |
|------:|------:|---------------------:|-----------:|
| 1 | 10 | 50 | 11 |
| 10 | 17 | 85 | 17 |
| 20 | 31 | 153 | 31 |
| 30 | 55 | 274 | 55 |
| 40 | 98 | 490 | 98 |
| 50 | 174 | 878 | 174 |
| 60 | 312 | 1572 | 312 |

An even fight therefore takes equally long at level 1 and level 60.

| Value | Formula |
|-------|---------|
| Weapon damage | Power × Time ÷ 4 s. An item's modifier adds 2% Power per point |
| Health | 5 × Power, +0.5% for each point of Brawns and Health |
| Armor | Helmet 35% of Power, body armor 65% |
| Bare hands | Half the Power of a level 1 weapon, Time 4 s |

Weapon tables: [cards/item.md](cards/item.md#tables-melee).

<a id="a-hit"></a>

## A hit

1. **Does it land?** 80% between equals. Each point of Melee or Shooting above the target's Movement adds 0.25%, and each point below takes it away. Always between 50% and 95%.
2. **How hard?** The weapon's damage, 30% up or down. One hit in ten is critical and does double.
3. **Armor** takes off a share: `damage × Power ÷ (Power + Armor)`, with the weapon's Power. Full armor against an equal halves every hit. Fast and slow weapons lose the same share.
4. **The result** is rounded to the nearest whole number, and at least 1.

Skill decides how often, level decides how hard.

---

<a id="ranged"></a>

## Guns and where people stand

Everyone in the 8 fields around a person is beside them, also on the diagonal. That is melee. Walking is only up, down, left, and right.

**A gun reaches in a circle.** Its reach is the radius in fields, measured sideways. Fields are taller than they are wide, so the same circle covers fewer fields up and down. An enemy is in reach when the middle of its card is inside the circle.

| Reach | Weapons |
|------:|---------|
| 4 | Havoc-12 |
| 5 | Rusty Spinner, Six-Bang Special, Viper Mk-7, Ion Fang Pistol, Onyx EMP Launcher |
| 6 | Cyclone SMG, Makeshift Bow |
| 7 | Stormbreaker LMG, Helix Beam Carbine, Crossbow |
| 8 | Reaper X9, Specter Gauss Rifle, Nova Plasma Rifle, Nyx Compound Bow |
| 10 | Thunderstrike .50, Titan Railgun |

The first land is 11 × 7 fields, so most guns cover most of it. Reach starts to matter as the land grows.

- **Own people block the shot.** A shooter needs a clear line past them.
- **Buildings give cover.** A shot past a building hits 25 points less often. This works for both sides.
- **An enemy beside the shooter stops the gun**, on both sides. They fall back on their melee weapon, or bare hands, and cannot reload.
- **Enemy shooters mostly fight on** when someone is beside them. Before each strike there is a 12% chance that they step back instead, if there is room. That gives a free strike, and then the gun works again.
- **In a fight, a gun reloads when it is empty.** Afterwards it is topped up.

Hovering the melee icon lights the 8 fields around that person and draws a circle through them. Hovering the ranged icon draws the circle and lights the fields that person can hit, also on enemies. Fields behind a building are fainter, and fields behind own people stay dark. Carrying someone with a gun shows the same.

The result: a gun wins the approach, not the brawl. A rifle gets about 5 shots at an enemy walking in. People who stand side by side win together. People who stand apart are taken one by one.

---

<a id="forecast"></a>

## Forecast

Hovering a person over an enemy shows one word and two times: how long you need, and how long they need.

| Word | Measured wins in the tests |
|------|----------------------------|
| **Easy** | 90% or more |
| **Even** | 51–74% |
| **Risky** | 10–26% |
| **Deadly** | 0–3% |

It compares the two of them, one against one, with level, gear, skill, and current health. It does not count helpers. This answers Q33 in [skills.md](skills.md).

---

<a id="down"></a>

## Wounded, down, dead

- **Wounded:** at half health or less, a person works at half speed.
- **Down:** at 0 health they collapse. The card lies crooked and gray with a **60 second** ring. Enemies leave them alone.
- **Getting up:** someone beside them for **8 seconds** gets them up with 25% health, or 50% if either of them carries a medkit. Medicine makes it faster.
- **Dead:** when the ring runs out, they are gone for good.
- **Rest:** anyone who is not fighting, starving, or down gets back 20% of their full health each colony hour, also while working.
- **Starving** takes 10% of full health each colony hour, and kills directly.

Fighting also teaches: hits train Melee or Shooting, taking damage trains Health, and getting someone up trains Medicine.

---

## Enemies

An enemy is a character card with the enemy frame and a masked face from [faces.md](faces.md). It has a level, skills, and real gear, so it follows the same rules as your people. The player cannot move or open it.

| Rank | Health | Melee, low / high level | Gun |
|------|-------:|-------------------------|-----|
| Scout | 70% | Broadsword / Knife | Rusty Spinner |
| Fighter | 85% | Hand Axe / Warblade | Cyclone SMG |
| Heavy | 140% | Cudgel / Gauntlet | Havoc-12 |
| Leader | 160% | Broadsword / Warblade | Reaper X9 |

Nomads and mystics with a gun use the Makeshift Bow instead. Everyone but scouts wears a helmet. Shooters carry no melee weapon, so reaching them pays off.

| Role | Wants |
|------|-------|
| **Hunter** | The nearest person. Waits for people who are [away](#away). Leaves when nobody is standing |
| **Thief** | Goods on the mat. Takes one card in 6 seconds and runs |

A defeated enemy has a 60% chance of leaving one piece of its gear.

---

<a id="disappear"></a>

## How a card disappears

One animation for everything that is gone for good: **the card turns to ash.** The color drains, the card burns away from the edges inward, and the flakes blow off.

| What | Time | Look |
|------|-----:|------|
| A person | 4.2 s | Gray and cold. **The name is the last thing to go** |
| An enemy | 1.9 s | Dark, with an orange edge |
| Food that rots, or is eaten | 2.4 s | Mold green, sinks instead of rising |
| A used-up item | 1.5 s | Quick, a little glow |
| A building *(ready, not used yet)* | 3.6 s | Dust, large flakes |

Someone who leaves alive does not turn to ash. They walk off the edge and fade.

## How a fight looks

- **A strike:** the card pulls back, lunges into the other, and that one jolts.
- **A shot:** a streak of light, and a recoil.
- **Numbers:** red is damage to you, yellow is damage to them, larger with **!** is critical. Gray says Miss, or Miss (cover).
- **The ring** on the picture counts down to the next strike: Fighting, Stealing, Pulling out, Getting up, or Down.

No new pictures were needed for the alpha, so nothing was spent on Sogni.

---

<a id="alpha"></a>

## What the alpha includes

Everything above, started from **Combat** in the [debug menu](gui.md#debug-menu):

- **Arm my camp:** up to three people with gear, plus food and wood to steal.
- **Five raids:** one fighter, a thief, a shooter, a party of three, and a heavy three levels above the camp.
- **Rot the food** and **Remove all enemies**.
- Single enemies can be placed from **Spawn card**.

### Left out on purpose

| Not in yet | Why |
|------------|-----|
| Raids that come by themselves | Needs a decision on how often, and what triggers them |
| Body armor | No card exists. People have 35% of full armor at most, so fights in the demo are shorter than the 42 seconds below |
| Walls, gates, watch posts | Comes after the basic fight feels right |
| Losing when the leader falls | The lose rule in [gameplay.md](gameplay.md#win--lose-first-scenario-working) is not in the demo |
| Ammo levels, explosives, wear | Separate topics |
| Enemies attacking buildings | See the next table |

### Known weak spots

| Weak spot | Effect |
|-----------|--------|
| Enemy shooters can hit people who have no gun from afar | Nobody walks to them, so the player must send someone or move out of reach |
| A full ring of 8 buildings stops melee enemies completely | Too safe. Enemies need a way to break through |
| Raids can enter outside the view | The message names the side, but the camera does not move |
| Food lying on the mat does not rot with time yet | The ash is only seen from the debug menu and when food is eaten |
| The demo is not saved | A raid cannot be continued later |

---

## Development

| File in `demo/` | Job |
|-----------------|-----|
| `src/combat.ts` | All rules and numbers. Knows nothing about cards or pictures. Numbers to tune sit at the top, in `COMBAT` |
| `src/itemLevel.ts` | The Power curve |
| `src/itemData.ts` | Time and reach for each weapon |
| `src/enemyData.ts` | Enemy cards, gear, raids |
| `src/combatFx.ts` | Lunges, shots, numbers, lines on the ground |
| `src/crumbleFx.ts` | Turning to ash |
| `src/raidPanel.ts` | The Combat part of the debug menu and the message |
| `src/board.ts` | Connects the rules to the cards |
| `tests/combat.test.ts` | The automated tests |

The rules are separate from the mat so that thousands of fights can be played in seconds without a screen. The next steps, in order: tune from the review below, body armor, raids that come by themselves, then walls.

### Automated tests

Run `npm test` in `demo/`. It takes about 10 seconds. All 79 checks pass.

Fights below have full armor on both sides and the same weapon, unless noted.

| Question | Result |
|----------|--------|
| Is an even fight fair? | 48–49% wins at levels 1, 20, and 60 |
| How long is it? | 42 s at all three levels. 20 s without armor |
| Is one melee weapon best? | No. Against an axe: knife 53%, cudgel 52%, broadsword 47% |
| 2 levels ahead | 90% wins |
| 5 and 10 levels ahead | 100% wins |
| Two against one | 100% |
| 10 levels ahead, alone against two / three | 99% / 31% |
| Shots from a rifle before contact | 5 |
| Rifle and axe against only an axe | 95% |
| Rifle without a melee weapon, against an axe | 9% |
| Two axes side by side, two axes walk in | 82% |
| The same two standing apart | 1% |
| Side by side, one of them also has a rifle | 96% |
| Standing apart, one of them also has a rifle | 64% |
| Does the forecast tell the truth? | Yes, at all nine level gaps tested |

**One target was moved.** The first goal was 60–85% wins at 2 levels ahead. With 6% per level, health and damage both grow, so the real number is 90%. The test now expects 80–95%. Whether that is right is a [question for you](#review).

### Checked in the browser

Played by a script in the real demo, without errors: a full raid, showing reach, choosing a target with the melee and ranged buttons, work pausing and starting again, diagonal fights, choosing while paused, the reach circle, and trips: moving a person and a place during one, cancelling, reserved spaces, and raids while the only person is away. Before the rules changed: pulling out, going down and being rescued, dying after 60 seconds, a thief stealing, a fallen thief dropping the goods, rotting food, and leaving to the menu. How it **feels** has not been tested. That needs a person.

---

<a id="review"></a>

## Test and review

Start at http://localhost:5173, choose **New game**, and get to the board. Press **Combat** in the top row, then **Arm my camp**. Each part takes a few minutes.

### Try this

1. **One fighter.** Send it and do nothing. Is it clear what happens and why?
2. **Attack.** Send another. Before it arrives, hold a person over it. Read the forecast, then let go.
3. **Pull out.** When a fighter is losing, drag them away. Does the 3 seconds and the free strike feel fair?
4. **Reach.** Hover the ranged icon on Jonah, who has the rifle. Put Jonah right behind someone, then to the side, and compare.
5. **Choose a target.** Send a raid party. Press the red icon on Jonah, then an enemy. Then select two people and press an enemy.
6. **Shooter raid.** Let it shoot at people without guns. Is it clear that you must act?
7. **Cover.** Put a building between Jonah and the enemy. Look for "Miss (cover)".
8. **Thief.** Send it and try to stop it before it leaves with your goods.
9. **Heavy.** Try one person against it, then three.
10. **Down and rescue.** Let someone fall. Put another person beside them.
11. **Let someone die.** Let the 60 seconds run out and watch the card.
12. **Rot the food.** Compare that with how a person and an enemy disappear.
13. **Raid party while people work.** Does the raid disturb the camp the right amount?
14. **Pause** in the middle of a fight, move people, and continue.
15. **Trip.** While Maya is at the forest, drag Maya and then the forest to new spaces. Watch the reserved spaces count down. Try to put another card there.
16. **Raid during a trip.** Send a fighter while Maya is away and nobody else is near. Is it clear why nothing happens until Maya is back?

### Decide this

| # | Question | In the alpha |
|--:|----------|--------------|
| 1 | Should people start fighting by themselves? | Yes, everyone in reach of an enemy. Work pauses meanwhile |
| 2 | Is being locked in a fight good, or annoying? | Locked, 3 s to get out |
| 3 | Is an even fight the right length? | 42 s in full armor, shorter in the demo |
| 4 | Should 2 levels ahead win 90%? | Yes. A lower growth than 6% makes levels matter less |
| 5 | Is a minute to save someone right? | 60 s, then dead for good |
| 6 | Should enemies leave people who are down alone? | Yes |
| 7 | Do guns matter enough, or too much? | 5 shots before contact, useless up close |
| 8 | Should enemies break buildings? | No, they walk around |
| 9 | Is stealing one card the right loss? | One card for each thief |
| 10 | How often should raids come, and what triggers them? | Only from the button |
| 11 | Does a lost leader end the game? | No |
| 12 | Should enemy shooters step back more or less often? | 12% before each strike |
| 13 | Is standing apart punished too hard? | 1% against 82% side by side |
| 14 | Should people who are away be completely safe? | Yes, and enemies wait beside their card |
| 15 | Should enemies keep off reserved spaces too? | No, they walk over them |

### Look at this

- Strikes, shots, and numbers: too much, too little, readable when zoomed out?
- The lines on the ground: helpful, or clutter?
- The ash: right mood for a person? Is the name staying last a good touch, or odd?
- Enemy cards: easy to tell from your own at a glance?
- A person who is down: do you notice in time?
- Smoothness in a fight with many cards. The frame rate fell to 36 in the script's raid party, from 57 before it.
