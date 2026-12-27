# Weapons

Parent: [overview.md](overview.md) · Items: [cards/item.md](cards/item.md) · Combat: [gameplay.md](gameplay.md#combat)

Weapon balance, level curve, flavor, quality, rarity, and card config.  
Melee and Ranged Items still live in the character kit — [cards/item.md](cards/item.md#7-melee).

**Status:** Working. Club, axe, and sword are the first melee set. Drop tables stay open for playtest.

---

## Intent

Level is the balance anchor. One weapon config covers a level range. The formula turns that level into the baseline. Flavor, quality, and rarity then change how the weapon plays, how long it holds together, and how often it appears.

Same level means the weapons belong in the same fight. It does not mean they play the same.

---

## Level curve

Working range: **level 1–60**.

Working baseline:

```
baseline(level, modifier) = ((level + 1) * 10 + modifier) * (level / 2)
```

`modifier` runs from **-5 to +5**. `0` is the plain weapon. A cooler weapon can sit above that. A cruder one can sit below it. The `* 10` lifts the old triangular curve so level 1 starts at 10 instead of 1.

With modifier `0`, each step up to level N adds `10 * N`.

| Level | Baseline, modifier 0 |
|------:|---------------------:|
| 1 | 10 |
| 2 | 30 |
| 3 | 60 |
| 5 | 150 |
| 10 | 550 |
| 31 | 4960 |
| 36 | 6660 |
| 41 | 8610 |
| 60 | 18300 |

The modifier’s weight shrinks as level rises. At level 1, `-5` to `+5` moves DPS from 7.5 to 12.5. At level 60, the same modifier moves DPS from 18150 to 18450.

The curve grows: later levels add more than earlier ones. On a long 1–60 track, that keeps late levels meaningful.

This baseline is **DPS**, the harm a weapon is meant to deliver over time. Per-hit damage comes from DPS and Time: `Damage = DPS * Time`. A slow weapon hits harder. A fast weapon hits softer. Same level can share a DPS baseline and still feel different.

HP, armor, and other combat numbers that meet this curve need the same family of scale. A level 36 weapon and a level 36 target should still produce a fight of several hits.

---

## Hit resolve

Working sequence:

1. **Skill check** — separate from the curve. Melee or Ranged decides whether the strike connects, or how cleanly it lands. Skill does not replace the level baseline.
2. **Hit damage** — the weapon’s Damage at its level.
3. **Armor** — `hit damage - armor = HP loss`.
4. **HP** — the wound pool. A wound still cuts production — [gameplay.md](gameplay.md#combat).

Flat armor hurts small fast hits more than large slow hits. That is useful flavor when it is intended. If every connected hit should matter, a connected hit needs a minimum HP loss, or armor has to sit on a slower curve than damage.

Skill stays off the damage formula. Level sets the weight of a hit. Skill sets how reliably the fighter delivers it.

---

## Weapon config

Author the weapon once. Level makes the variations.

A config holds the fixed identity:

| Field | Role |
|-------|------|
| Name | Club, Axe, Sword, Remington shotgun |
| Slot | Melee or Ranged |
| Level range | Working: 1–60, or a narrower band if the weapon should appear only later |
| Modifier | Coolness tint, from -5 to +5. Stays the same at every level |
| Time | Seconds between hits. Stays the same at every level |
| Damage | Per-hit damage at level 1, after the modifier |
| DPS | Harm per second at level 1, after the modifier |
| Flavor hooks | Armor bite, recovery, capacity, reload, reach, skill demand |
| Rarity | How often the weapon or its blueprint appears |
| Quality | Condition and repair, rolled or set when the card is made |

All damage is defined at **level 1**. The same modifier then travels with the weapon through every level.

```
DPS(level) = ((level + 1) * 10 + modifier) * (level / 2)
Damage(level) = DPS(level) * Time
```

Level 1 is the authored card. Time does not scale. A slower weapon keeps its longer gap and lands a heavier hit. An odd modifier on an odd level can land on `.5`.

Example shape:

```
Axe
  slot: Melee
  levels: 1-60
  modifier: 0
  time: 1.00 s
  damage: 10
  dps: 10
  hook: average pace, solid hit
```

The face needs the level visible. “Axe” alone is not enough once many levels exist. Level, quality, and condition are the three reads: how strong, how well made, how worn.

Quality tiers still show on the card. They can also read as visual bands across level ranges. The frame says the band. The level says the exact place.

---

## Catalog

Working catalog. One row is one weapon config at **level 1**. Other levels use the same modifier and the curve above.

Working melee times: sword `0.50` s, axe `1.00` s, club `2.00` s. All three use modifier `0`, so they share DPS. The slower weapon lands the heavier hit.

| Weapon | Slot | Levels | Modifier | Time | Damage | DPS | Hook |
|--------|------|--------|---------:|-----:|-------:|----:|------|
| Sword | Melee | 1–60 | 0 | 0.50 | 5 | 10 | Quick, lighter cuts |
| Axe | Melee | 1–60 | 0 | 1.00 | 10 | 10 | Average pace, solid hit |
| Club | Melee | 1–60 | 0 | 2.00 | 20 | 10 | Slow, heavy, blunt |

Modifier runs from -5 to +5. Time is seconds between hits. Damage and DPS are the level 1 values.

### Modifier at level 1

Only the modifier changes. Damage then follows each weapon’s Time.

| Modifier | DPS |
|---------:|----:|
| -5 | 7.5 |
| -4 | 8 |
| -3 | 8.5 |
| -2 | 9 |
| -1 | 9.5 |
| 0 | 10 |
| +1 | 10.5 |
| +2 | 11 |
| +3 | 11.5 |
| +4 | 12 |
| +5 | 12.5 |

### Melee by level

Generated from the level 1 cards. Modifier stays 0. Time stays fixed. DPS follows the curve. Damage is `DPS * Time`.

| Level | DPS | Sword damage | Axe damage | Club damage |
|------:|----:|-------------:|-----------:|------------:|
| 1 | 10 | 5 | 10 | 20 |
| 2 | 30 | 15 | 30 | 60 |
| 3 | 60 | 30 | 60 | 120 |
| 4 | 100 | 50 | 100 | 200 |
| 5 | 150 | 75 | 150 | 300 |
| 6 | 210 | 105 | 210 | 420 |
| 7 | 280 | 140 | 280 | 560 |
| 8 | 360 | 180 | 360 | 720 |
| 9 | 450 | 225 | 450 | 900 |
| 10 | 550 | 275 | 550 | 1100 |
| 11 | 660 | 330 | 660 | 1320 |
| 12 | 780 | 390 | 780 | 1560 |
| 13 | 910 | 455 | 910 | 1820 |
| 14 | 1050 | 525 | 1050 | 2100 |
| 15 | 1200 | 600 | 1200 | 2400 |
| 16 | 1360 | 680 | 1360 | 2720 |
| 17 | 1530 | 765 | 1530 | 3060 |
| 18 | 1710 | 855 | 1710 | 3420 |
| 19 | 1900 | 950 | 1900 | 3800 |
| 20 | 2100 | 1050 | 2100 | 4200 |
| 21 | 2310 | 1155 | 2310 | 4620 |
| 22 | 2530 | 1265 | 2530 | 5060 |
| 23 | 2760 | 1380 | 2760 | 5520 |
| 24 | 3000 | 1500 | 3000 | 6000 |
| 25 | 3250 | 1625 | 3250 | 6500 |
| 26 | 3510 | 1755 | 3510 | 7020 |
| 27 | 3780 | 1890 | 3780 | 7560 |
| 28 | 4060 | 2030 | 4060 | 8120 |
| 29 | 4350 | 2175 | 4350 | 8700 |
| 30 | 4650 | 2325 | 4650 | 9300 |
| 31 | 4960 | 2480 | 4960 | 9920 |
| 32 | 5280 | 2640 | 5280 | 10560 |
| 33 | 5610 | 2805 | 5610 | 11220 |
| 34 | 5950 | 2975 | 5950 | 11900 |
| 35 | 6300 | 3150 | 6300 | 12600 |
| 36 | 6660 | 3330 | 6660 | 13320 |
| 37 | 7030 | 3515 | 7030 | 14060 |
| 38 | 7410 | 3705 | 7410 | 14820 |
| 39 | 7800 | 3900 | 7800 | 15600 |
| 40 | 8200 | 4100 | 8200 | 16400 |
| 41 | 8610 | 4305 | 8610 | 17220 |
| 42 | 9030 | 4515 | 9030 | 18060 |
| 43 | 9460 | 4730 | 9460 | 18920 |
| 44 | 9900 | 4950 | 9900 | 19800 |
| 45 | 10350 | 5175 | 10350 | 20700 |
| 46 | 10810 | 5405 | 10810 | 21620 |
| 47 | 11280 | 5640 | 11280 | 22560 |
| 48 | 11760 | 5880 | 11760 | 23520 |
| 49 | 12250 | 6125 | 12250 | 24500 |
| 50 | 12750 | 6375 | 12750 | 25500 |
| 51 | 13260 | 6630 | 13260 | 26520 |
| 52 | 13780 | 6890 | 13780 | 27560 |
| 53 | 14310 | 7155 | 14310 | 28620 |
| 54 | 14850 | 7425 | 14850 | 29700 |
| 55 | 15400 | 7700 | 15400 | 30800 |
| 56 | 15960 | 7980 | 15960 | 31920 |
| 57 | 16530 | 8265 | 16530 | 33060 |
| 58 | 17110 | 8555 | 17110 | 34220 |
| 59 | 17700 | 8850 | 17700 | 35400 |
| 60 | 18300 | 9150 | 18300 | 36600 |

---

## Flavor

The baseline keeps weapons comparable. Flavor makes the choice.

A weapon spends its baseline on a pattern: hit size, speed, recovery, armor interaction, and for ranged weapons ammo and reload. A small power gap is allowed when the weapon pays for it somewhere else.

### Melee

Melee has no ammo. Recovery after the swing does the job reload does for a gun.

| Weapon | Time | Hit | Hook |
|--------|-----:|-----|------|
| Sword | 0.50 | lighter cuts | quick |
| Axe | 1.00 | solid | average pace |
| Club | 2.00 | heavy, blunt | slow |

- **Sword** — spends the gap between hits. Smaller cuts, more swings.
- **Axe** — the average melee pace. Solid hit, solid recovery.
- **Club** — spends time. Larger hit, longer opening after the swing.

One clear hook per weapon. Extra hooks stacked on the same card stop it being a choice.

### Ranged

Ammo, capacity, and reload make ranged flavor easier to read.

A Remington shotgun and a Franchi over/under can sit near the same level and still differ: shell count, reload break, first-shot weight, spread, and close-range behavior. One can fire longer. The other can hit hard twice, then pause.

Ranged shots still spend the ammo slot when that rule is on — [cards/item.md](cards/item.md#9-ammo).

---

## Quality and condition

Quality stays the shared five-step mark: Crude, Plain, Good, Superior, Pristine — [production.md](production.md#progression--quality).

On weapons, quality’s job is **condition**:

- Crude wears fast and fails soon.
- Pristine holds together longer and asks for less repair.
- Use lowers condition.
- Repair restores it. Crafting, a bench, and materials such as Metal or Fabric are the working costs.

A worn weapon can lose effectiveness or fail a check more often. Wear should stay slow enough that the board does not fill with repair chores. Crude wears faster than Pristine.

Quality does not own the level baseline. A Crude club and a Pristine club can share a level and still differ in upkeep.

The older quality factor that scaled weapon damage lives in [production.md](production.md#quality-formulas) until that section is brought in line with this doc. Weapon power follows level. Quality follows condition.

---

## Rarity

Rarity is how often a weapon or its blueprint appears. It is separate from level and from quality.

A rare find can sit **slightly above** the baseline curve, so the search is worth it. The weapon modifier is the working place for that small tint, inside -5 to +5. A rare level 6 weapon can beat a common level 6 weapon and still lose to a common level 8.

A rare weapon on the board is a one-time prize. A rare blueprint lets the colony try to make more, at a cost in skill, materials, and time. The small bonus belongs on the weapon. The blueprint unlocks the pattern.

Drop sources, weights, and the exact bonus stay open.

---

## Drops

Drop rules come later. The working example:

A **level 36** exploration card can drop items around **level 36 ± 5**, so levels 31–41.

The source sets the level band. Quality and rarity can still roll inside that band. A level 36 card should not casually hand out a level 60 weapon.

With modifier 0, 31 → 4960 and 41 → 8610. A ±5 level window is already a wide power spread, so HP and armor on the same card need to expect that range.

---

## Notes

### Open

- Playtest tune for melee times: sword 0.50 s, axe 1.00 s, club 2.00 s.
- Which modifier each weapon gets, inside -5 to +5. Current set uses 0.
- Minimum HP loss on a connected hit.
- Armor curve, and whether armor is per hit or per second.
- Skill-check formula, and whether a failed check misses or glances.
- Quality wear rate, repair cost, and how wear changes a fight.
- Rarity tiers, find weights, and the size of the rare bonus.
- Level range per weapon, if some weapons should not exist at level 1.
- Drop tables beyond the level 36 ± 5 example.
- How weapon level sits next to character skill level, without both feeding the same curve.
- More weapons beyond sword, axe, and club.

### Related

- [cards/item.md](cards/item.md) · [cards/character.md](cards/character.md) · [gameplay.md](gameplay.md) · [production.md](production.md) · [technology.md](technology.md)
