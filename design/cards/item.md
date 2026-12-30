# Card type: Item

Parent: [overview.md](../overview.md) · Gameplay: [gameplay.md](../gameplay.md) · Combat: [gameplay.md](../gameplay.md#combat)  
Structure: [_structure.md](_structure.md)

---

<a id="intro"></a>

## 1. Intro

An **Item** is a play card. This document defines Item cards and lists the current roster.

Item cards cover named gear, Food-group cards, healing, ammunition, and bulk goods. **Food** is the resource group for edible cards such as Meat. Named cards sit in the tables below.

Each Item has one **quality**: Crude, Plain, Good, Superior, or Pristine — [production.md](../production.md#progression--quality). Each Item also has a **level**. Working range: **1–60**. Level 1 is the authored card. Live item frames follow item level on the same working bands as characters and locations: **1–12** Crude, **13–24** Plain, **25–36** Good, **37–48** Superior, **49–60** Pristine. Demo melee weapons are one card at the weapon’s first available level; quality follows that level. Other demo weapons and ammo packs stay at level 1. The Iron Man quality-ladder gallery faces keep a fixed tier so every frame can still be judged. The face shows the metal level marker in the top-right corner, overlaying the frame and brushing the card edges. That same marker is the level read for every non-character card. Weapon numbers sit on the card when they exist; otherwise TBD.

A worn or wielded Item can occupy the matching character slot. Slot rules live on the character — [character.md](character.md#4-loadout-slots).

Frame: shared mat master, Item yellow body, name on top, object plate — [overview.md](../overview.md#card-types-mvp), [gui.md](../gui.md#card-chrome-shared).

Create flow: [item-create.md](item-create.md).

---

<a id="toc"></a>

## 2. TOC

1. [Intro](#intro)
2. [TOC](#toc)
3. [Tables](#tables)
  3.1 [Melee](#tables-melee)
  3.2 [Ranged](#tables-ranged)
  3.3 [Explosives](#tables-explosives)
  3.4 [Food](#tables-food)
  3.5 [Healing](#tables-healing)
  3.6 [Ammunition](#tables-ammunition)
  3.7 [Bulk](#tables-bulk)
  3.8 [Helmet](#tables-helmet)
  3.9 [Backpack](#tables-backpack)
4. [Melee](#melee)
  4.1 [Level curve](#level-curve)
  4.2 [Hit resolve](#hit-resolve)
  4.3 [Weapon config](#weapon-config)
  4.4 [Modifier at level 1](#modifier-at-level-1)
  4.5 [Melee by level](#melee-by-level)
  4.6 [Flavor](#melee-flavor)
  4.7 [Quality and condition](#quality-and-condition)
  4.8 [Rarity](#rarity)
  4.9 [Drops](#drops)
  4.10 [Broadsword](#broadsword)
  4.11 [Hand Axe](#hand-axe)
  4.12 [Cudgel](#cudgel)
  4.13 [Ragnarok Warblade](#ragnarok-warblade)
  4.14 [Juggernaut Gauntlet](#juggernaut-gauntlet)
  4.15 [Daggerfang Knife](#daggerfang-knife)
5. [Ranged](#ranged)
  5.1 [Flavor](#ranged-flavor)
  5.2 [Rusty Spinner](#rusty-spinner)
  5.3 [Six-Bang Special](#six-bang-special)
  5.4 [Viper Mk-7](#viper-mk-7)
  5.5 [Cyclone SMG](#cyclone-smg)
  5.6 [Havoc-12](#havoc-12)
  5.7 [Thunderstrike .50](#thunderstrike-50)
  5.8 [Reaper X9](#reaper-x9)
  5.9 [Stormbreaker LMG](#stormbreaker-lmg)
  5.10 [Titan Railgun](#titan-railgun)
  5.11 [Specter Gauss Rifle](#specter-gauss-rifle)
  5.12 [Nova Plasma Rifle](#nova-plasma-rifle)
  5.13 [Ion Fang Pistol](#ion-fang-pistol)
  5.14 [Helix Beam Carbine](#helix-beam-carbine)
  5.15 [Onyx EMP Launcher](#onyx-emp-launcher)
  5.16 [Eclipse Tactical Crossbow](#eclipse-tactical-crossbow)
  5.17 [Makeshift Bow](#makeshift-bow)
  5.18 [Nyx Compound Bow](#nyx-compound-bow)
6. [Explosives](#explosives)
  6.1 [Scorcher Pyrocharge](#scorcher-pyrocharge)
7. [Food](#food)
8. [Healing](#healing)
9. [Ammunition](#ammunition)
  9.1 [Arrows](#arrows)
  9.2 [Bolts](#bolts)
  9.3 [Shotgun shells](#shotgun-shells)
  9.4 [9mm](#9mm)
  9.5 [5.56](#556)
  9.6 [7.62](#762)
  9.7 [.50 BMG](#50-bmg)
  9.8 [Energy cartridges](#energy-cartridges)
  9.9 [.44 Magnum](#44-magnum)
10. [Bulk](#bulk)
  10.1 [Meat](#meat)
  10.2 [Wood](#wood)
  10.3 [Iron ore](#iron-ore)
  10.4 [Iron bar](#iron-bar)
  10.5 [Fabric](#fabric)
  10.6 [Power Cells](#power-cells)
  10.7 [Plank](#plank)
11. [Helmet](#helmet)
  11.1 [Armor curve](#armor-curve)
  11.2 [Tactical Helmet](#tactical-helmet)
  11.3 [Field Helmet](#field-helmet)
12. [Backpack](#backpack)
  12.1 [Traveling scale](#traveling-scale)
  12.2 [Work Pack tools](#work-pack-tools)
  12.3 [Traveling Backpack](#traveling-backpack)
  12.4 [Work Pack](#work-pack)
13. [Notes](#notes)
  13.1 [Open](#open)
  13.2 [Related](#related)

---

<a id="tables"></a>
<a id="inventory"></a>
<a id="catalog"></a>

## 3. Tables

One row is one **card**. Click the card name to jump to that segment. Each category keeps its own table, so the columns can match that category. Every table carries **Level** and **Frequency**. Availability stays on the tables that already use it.

<a id="inventory-melee"></a>
<a id="tables-melee"></a>

### 3.1 Melee

| # | Card | Kind | Level | Frequency | Modifier | Time | Damage | DPS | Status |
|---|------|------|-------|-----------|---------:|-----:|-------:|----:|--------|
| 4.10 | [Broadsword](#broadsword) | Quick, lighter cuts | 1–20 | TBD | 0 | 0.50 | 5 | 10 | Working |
| 4.11 | [Hand Axe](#hand-axe) | Average pace, solid hit | 1–20 | TBD | 0 | 1.00 | 10 | 10 | Working |
| 4.12 | [Cudgel](#cudgel) | Slow, heavy, blunt | 1–20 | TBD | 0 | 2.00 | 20 | 10 | Working |
| 4.13 | [Ragnarok Warblade](#ragnarok-warblade) | Vibroblade for close combat | 20–60 | TBD | 0 | 0.50 | 1050 | 2100 | Working |
| 4.14 | [Juggernaut Gauntlet](#juggernaut-gauntlet) | Kinetic energy melee weapon | 20–60 | TBD | 0 | 0.75 | 1575 | 2100 | Working |
| 4.15 | [Daggerfang Knife](#daggerfang-knife) | Monofilament blade | 10–60 | TBD | 0 | 0.25 | 138 | 550 | Working |

Modifier stays on the card at every level, from **-5 to +5**. Time is fixed. Damage and DPS are values at the weapon’s first available level, after the modifier. Combat fractions round up. Level stays on the **1–60** ladder.

<a id="inventory-ranged"></a>
<a id="tables-ranged"></a>

### 3.2 Ranged

| # | Card | Kind | Level | Frequency | Ammo | Capacity | Reload | Modifier | Time | Damage | DPS | Status |
|---|------|------|-------|-----------|------|---------:|-------:|---------:|-----:|-------:|----:|--------|
| 5.2 | [Rusty Spinner](#rusty-spinner) | Handgun | 1–60 | TBD | .44 Magnum | 6 | 10 | 0 | 1.00 | 10 | 10 | Named |
| 5.3 | [Six-Bang Special](#six-bang-special) | Revolver or multi-shot pistol | 1–60 | TBD | .44 Magnum | 6 | 5 | 0 | 1.00 | 10 | 10 | Named |
| 5.4 | [Viper Mk-7](#viper-mk-7) | Compact handgun | 1–60 | TBD | 9mm | 13 | 3 | 0 | 1.00 | 10 | 10 | Named |
| 5.5 | [Cyclone SMG](#cyclone-smg) | High-RPM submachine gun | 1–60 | TBD | 9mm | 30 | 3 | 0 | 1.00 | 10 | 10 | Named |
| 5.6 | [Havoc-12](#havoc-12) | Heavy shotgun | 1–60 | TBD | Shotgun shells | 8 | 15 | 0 | 1.00 | 10 | 10 | Named |
| 5.7 | [Thunderstrike .50](#thunderstrike-50) | Sniper rifle | 1–60 | TBD | .50 BMG | 1 | 5 | 0 | 1.00 | 10 | 10 | Named |
| 5.8 | [Reaper X9](#reaper-x9) | Assault rifle | 1–60 | TBD | 5.56 | 20 | 3 | 0 | 1.00 | 10 | 10 | Named |
| 5.9 | [Stormbreaker LMG](#stormbreaker-lmg) | Light machine gun | 1–60 | TBD | 7.62 | 100 | 30 | 0 | 1.00 | 10 | 10 | Named |
| 5.10 | [Titan Railgun](#titan-railgun) | Electromagnetic long-range weapon | 1–60 | TBD | Energy cartridges | TBD | TBD | 0 | 1.00 | 10 | 10 | Named |
| 5.11 | [Specter Gauss Rifle](#specter-gauss-rifle) | Silent precision gauss rifle | 1–60 | TBD | Energy cartridges | TBD | TBD | 0 | 1.00 | 10 | 10 | Named |
| 5.12 | [Nova Plasma Rifle](#nova-plasma-rifle) | High-energy directed weapon | 1–60 | TBD | Energy cartridges | TBD | TBD | 0 | 1.00 | 10 | 10 | Named |
| 5.13 | [Ion Fang Pistol](#ion-fang-pistol) | Energy sidearm | 1–60 | TBD | Energy cartridges | TBD | TBD | 0 | 1.00 | 10 | 10 | Named |
| 5.14 | [Helix Beam Carbine](#helix-beam-carbine) | Focused laser weapon | 1–60 | TBD | Energy cartridges | TBD | TBD | 0 | 1.00 | 10 | 10 | Named |
| 5.15 | [Onyx EMP Launcher](#onyx-emp-launcher) | Electromagnetic pulse launcher | 1–60 | TBD | Energy cartridges | TBD | TBD | 0 | 1.00 | 10 | 10 | Named |
| 5.16 | [Eclipse Tactical Crossbow](#eclipse-tactical-crossbow) | Advanced crossbow | 1–60 | TBD | Bolts | 1 | 15 | 0 | 1.00 | 10 | 10 | Named |
| 5.17 | [Makeshift Bow](#makeshift-bow) | Makeshift bow | 1–60 | TBD | Arrows | 1 | 5 | 0 | 1.00 | 10 | 10 | Named |
| 5.18 | [Nyx Compound Bow](#nyx-compound-bow) | Modern compound bow | 1–60 | TBD | Arrows | 1 | 5 | 0 | 1.00 | 10 | 10 | Named |

**Ammo** is the pack type. The face shows that type above the stats. **Capacity** is how many of those shots the weapon holds before it needs a reload. A new gun starts empty, with **0** loaded shots. The face paints that empty **0** in red. **Reload** is seconds to fill the gun from ammo packs, up to Capacity. Capacity and Reload stay the same at every level. Modifier stays on the card at every level, from **-5 to +5**. Time is fixed. Damage and DPS are values at the weapon’s first available level, after the modifier. Combat fractions round up. Level stays on the **1–60** ladder. Working placeholder for every ranged gun: Time `1.00`, modifier `0`, so level 1 Damage **10** and DPS **10** — [4.1 Level curve](#level-curve). Capacity and Reload for **5.10–5.15** stay TBD.

<a id="inventory-unassigned"></a>
<a id="tables-unassigned"></a>
<a id="tables-explosives"></a>

### 3.3 Explosives

| # | Card | Kind | Slot | Level | Frequency | Status |
|---|------|------|------|-------|-----------|--------|
| 6.1 | [Scorcher Pyrocharge](#scorcher-pyrocharge) | Thermal-based explosive | TBD | 1–60 | TBD | Named |

<a id="inventory-food"></a>
<a id="tables-food"></a>

### 3.4 Food

**Food** is the resource group. Edible cards such as Meat sit in [Bulk](#tables-bulk). Feed value and rot timer stay TBD until those numbers are written.

| # | Card | Level | Availability | Frequency | Feed value | Rot timer | Source | Status |
|---|------|-------|--------------|-----------|------------|-----------|--------|--------|
| — | *(no named Food cards yet)* | — | — | — | — | — | — | No named cards yet |

<a id="inventory-healing"></a>
<a id="tables-healing"></a>

### 3.5 Healing

| # | Card | Level | Availability | Frequency | Heal value | Apply time | Status |
|---|------|-------|--------------|-----------|------------|------------|--------|
| — | *(no named healing cards yet)* | — | — | — | — | — | No named cards yet |

<a id="inventory-ammunition"></a>
<a id="tables-ammunition"></a>

### 3.6 Ammunition

| # | Card | Gun | Count | Level | Frequency | Status |
|---|------|-----|------:|-------|-----------|--------|
| 9.1 | [Arrows](#arrows) | Bow | 10 | 1–60 | TBD | Working |
| 9.2 | [Bolts](#bolts) | Crossbow | 10 | 1–60 | TBD | Working |
| 9.3 | [Shotgun shells](#shotgun-shells) | Shotgun | 20 | 1–60 | TBD | Working |
| 9.4 | [9mm](#9mm) | Pistol / SMG-class | 50 | 1–60 | TBD | Working |
| 9.5 | [5.56](#556) | Rifle | 50 | 1–60 | TBD | Working |
| 9.6 | [7.62](#762) | Rifle | 50 | 1–60 | TBD | Working |
| 9.7 | [.50 BMG](#50-bmg) | Sniper rifle | 20 | 1–60 | TBD | Working |
| 9.8 | [Energy cartridges](#energy-cartridges) | Energy and special ranged | 20 | 1–60 | TBD | Working |
| 9.9 | [.44 Magnum](#44-magnum) | Handgun / revolver | 50 | 1–60 | TBD | Working |

**Count** is how many shots a full pack holds. One ammunition card is one pack.

<a id="inventory-bulk"></a>
<a id="tables-bulk"></a>

### 3.7 Bulk

Bulk cards stack and store. Chain detail: [production.md](../production.md#inventory).

| # | Card | Group | Level | Availability | Frequency | Job | Source | Status |
|---|------|-------|-------|--------------|-----------|-----|--------|--------|
| 10.1 | [Meat](#meat) | Food | 1–60 | TBD | TBD | Raw food; feed value and rot | Hunt on Rural or Forest; Pasture livestock | Working |
| 10.2 | [Wood](#wood) | Timber | 1–60 | TBD | TBD | Sawmill input; build, craft, later fuel | Forest chop lumber | Working |
| 10.3 | [Iron ore](#iron-ore) | Ore | 1–60 | TBD | TBD | Smelter input | Mine mining | Working |
| 10.4 | [Iron bar](#iron-bar) | Refined | 1–60 | TBD | TBD | Structure, weapons, craft | City salvage, or Smelter from Iron ore | Working |
| 10.5 | [Fabric](#fabric) | Soft goods | 1–60 | TBD | TBD | Wear, cloth, leather sink | Suburbs; later Field fiber and Pasture wool | Working |
| 10.6 | [Power Cells](#power-cells) | Power | 1–60 | TBD | TBD | Packed portable power | Pack from Raw Power | Working |
| 10.7 | [Plank](#plank) | Timber | 1–60 | TBD | TBD | Sawmill output | Sawmill from Wood | Working |

<a id="inventory-helmet"></a>
<a id="tables-helmet"></a>

### 3.8 Helmet

Head kit. Fits the character **Helmet** slot — [character.md](character.md#42-helmet).

| # | Card | Slot | Level | Armor | Availability | Frequency | Status |
|---|------|------|------:|------:|--------------|-----------|--------|
| 11.2 | [Tactical Helmet](#tactical-helmet) | Helmet | 1–60 | 2 | TBD | TBD | Working |
| 11.3 | [Field Helmet](#field-helmet) | Helmet | 1–60 | 2 | TBD | TBD | Working |

Armor is the level 1 value from the [armor curve](#armor-curve), rounded up to a whole number.

<a id="inventory-backpack"></a>
<a id="tables-backpack"></a>

### 3.9 Backpack

Carry kit. Fits the character **Backpack** slot — [character.md](character.md#46-backpack). Two families: **Traveling Backpack** and **Work Pack**.

| # | Card | Slot | Level | Bonuses at first level | Availability | Frequency | Status |
|---|------|------|------:|------------------------|--------------|-----------|--------|
| 12.3 | [Traveling Backpack](#traveling-backpack) | Backpack | 1–60 | +1 Scavenge | TBD | TBD | Working |
| 12.4 | [Work Pack](#work-pack) | Backpack | 20–60 | +1 Tool | TBD | TBD | Working |

Traveling bonuses follow [12.1 Traveling scale](#traveling-scale). Work Pack extra tools follow [12.2 Work Pack tools](#work-pack-tools). Work Pack is unavailable below level 20.

Armor, tool, and medkit cards land in a matching table when they have names. Further healing cards join the healing table the same way.

---

<a id="melee"></a>
<a id="weapons"></a>

## 4. Melee

Adjacent / close fight. Level is the balance anchor. One weapon config covers a level range. The formula turns that level into the baseline. Flavor, quality, and rarity then change how the weapon plays, how long it holds together, and how often it appears.

Same level means the weapons belong in the same fight. It does not mean they play the same.

Working melee times: Broadsword `0.50` s, Hand Axe `1.00` s, Cudgel `2.00` s, Ragnarok Warblade `0.50` s, Juggernaut Gauntlet `0.75` s, Daggerfang Knife `0.25` s. All six use modifier `0`, so they share DPS at the same level. The slower weapon lands the heavier hit. Broadsword, Hand Axe, and Cudgel run **1–20**. Daggerfang Knife runs **10–60**. Ragnarok Warblade and Juggernaut Gauntlet run **20–60**.

Shared weapon rules below also apply to [5. Ranged](#ranged).

<a id="level-curve"></a>

### 4.1 Level curve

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

The modifier’s weight shrinks as level rises. At level 1, `-5` to `+5` moves raw DPS from 7.5 to 12.5, then rounding makes 8 to 13. At level 60, the same modifier moves DPS from 18150 to 18450.

<a id="combat-rounding"></a>

**Rounding.** Combat numbers are whole numbers. After the formula, any fraction **rounds up**. DPS, Damage, Armor, HP loss, and other fight results use that rule. Time stays in seconds. Formula shares and quality factors stay as written; the combat result they produce still rounds up.

The curve grows: later levels add more than earlier ones. On a long 1–60 track, that keeps late levels meaningful.

This baseline is **DPS**, the harm a weapon is meant to deliver over time. Per-hit damage comes from DPS and Time: `Damage = ceil(DPS * Time)`. A slow weapon hits harder. A fast weapon hits softer. Same level can share a DPS baseline and still feel different.

HP, armor, and other combat numbers that meet this curve need the same family of scale. A level 36 weapon and a level 36 target should still produce a fight of several hits.

<a id="hit-resolve"></a>

### 4.2 Hit resolve

Working sequence:

1. **Skill check** — separate from the curve. Melee or Ranged decides whether the strike connects, or how cleanly it lands. Skill does not replace the level baseline.
2. **Hit damage** — the weapon’s Damage at its level.
3. **Armor** — `hit damage - armor = HP loss`.
4. **HP** — the wound pool. A wound still cuts production — [gameplay.md](../gameplay.md#combat).

Hit damage, armor, and HP loss are whole numbers — [4.1 Rounding](#combat-rounding).

Flat armor hurts small fast hits more than large slow hits. That is useful flavor when it is intended. If every connected hit should matter, a connected hit needs a minimum HP loss, or armor has to sit on a slower curve than damage.

Skill stays off the damage formula. Level sets the weight of a hit. Skill sets how reliably the fighter delivers it.

<a id="weapon-config"></a>

### 4.3 Weapon config

Author the weapon once. Level makes the variations.

A config holds the fixed identity:

| Field | Role |
|-------|------|
| Name | Cudgel, Hand Axe, Broadsword, Remington shotgun |
| Slot | Melee or Ranged |
| Level range | Working: 1–60, or a narrower band if the weapon should appear only later |
| Modifier | Tiny authoring tint, from -5 to +5. Stays the same at every level. The face and compare show the resulting combat numbers, not the modifier |
| Time | Seconds between hits. Stays the same at every level |
| Ammo | Ranged only. Ammo pack type the gun spends |
| Capacity | Ranged only. Shots the weapon holds before a reload. Stays the same at every level |
| Reload | Ranged only. Seconds to fill the gun from ammo packs, up to Capacity. Stays the same at every level |
| Damage | Per-hit damage at level 1, after the modifier |
| DPS | Harm per second at level 1, after the modifier |
| Flavor hooks | Armor bite, recovery, capacity, reload, reach, skill demand |
| Rarity | How often the weapon or its blueprint appears |
| Quality | Condition and repair, rolled or set when the card is made |

All damage is defined at **level 1**. The same modifier then travels with the weapon through every level.

```
raw = ((level + 1) * 10 + modifier) * (level / 2)
DPS(level) = ceil(raw)
Damage(level) = ceil(DPS(level) * Time)
```

Level 1 is the authored card. Time does not scale. A slower weapon keeps its longer gap and lands a heavier hit. After the formula, a fraction rounds up — [4.1 Rounding](#combat-rounding).

Example shape:

```
Hand Axe
  slot: Melee
  levels: 1-20
  modifier: 0
  time: 1.00 s
  damage: 10
  dps: 10
  hook: average pace, solid hit
```

The face needs the level visible. “Hand Axe” alone is not enough once many levels exist. Level, quality, and condition are the three reads: how strong, how well made, how worn. Every Item face shows that level.

Quality tiers still show on the card. Live item frames follow level as visual bands. The frame says the band. The level says the exact place.

Modifier runs from -5 to +5. Time is seconds between hits. Damage and DPS are the level 1 values.

<a id="modifier-at-level-1"></a>

### 4.4 Modifier at level 1

Only the modifier changes. Damage then follows each weapon’s Time.

| Modifier | Raw DPS | DPS |
|---------:|--------:|----:|
| -5 | 7.5 | 8 |
| -4 | 8 | 8 |
| -3 | 8.5 | 9 |
| -2 | 9 | 9 |
| -1 | 9.5 | 10 |
| 0 | 10 | 10 |
| +1 | 10.5 | 11 |
| +2 | 11 | 11 |
| +3 | 11.5 | 12 |
| +4 | 12 | 12 |
| +5 | 12.5 | 13 |

<a id="melee-by-level"></a>

### 4.5 Melee by level

Generated from the authored cards. Modifier stays 0. Time stays fixed. DPS follows the curve. Damage is `ceil(DPS * Time)`. A dash means that weapon does not exist at that level.

| Level | DPS | Broadsword damage | Hand Axe damage | Cudgel damage | Daggerfang damage | Ragnarok damage | Juggernaut damage |
|------:|----:|------------------:|----------------:|--------------:|------------------:|----------------:|------------------:|
| 1 | 10 | 5 | 10 | 20 | — | — | — |
| 2 | 30 | 15 | 30 | 60 | — | — | — |
| 3 | 60 | 30 | 60 | 120 | — | — | — |
| 4 | 100 | 50 | 100 | 200 | — | — | — |
| 5 | 150 | 75 | 150 | 300 | — | — | — |
| 6 | 210 | 105 | 210 | 420 | — | — | — |
| 7 | 280 | 140 | 280 | 560 | — | — | — |
| 8 | 360 | 180 | 360 | 720 | — | — | — |
| 9 | 450 | 225 | 450 | 900 | — | — | — |
| 10 | 550 | 275 | 550 | 1100 | 138 | — | — |
| 11 | 660 | 330 | 660 | 1320 | 165 | — | — |
| 12 | 780 | 390 | 780 | 1560 | 195 | — | — |
| 13 | 910 | 455 | 910 | 1820 | 228 | — | — |
| 14 | 1050 | 525 | 1050 | 2100 | 263 | — | — |
| 15 | 1200 | 600 | 1200 | 2400 | 300 | — | — |
| 16 | 1360 | 680 | 1360 | 2720 | 340 | — | — |
| 17 | 1530 | 765 | 1530 | 3060 | 383 | — | — |
| 18 | 1710 | 855 | 1710 | 3420 | 428 | — | — |
| 19 | 1900 | 950 | 1900 | 3800 | 475 | — | — |
| 20 | 2100 | 1050 | 2100 | 4200 | 525 | 1050 | 1575 |
| 21 | 2310 | — | — | — | 578 | 1155 | 1733 |
| 22 | 2530 | — | — | — | 633 | 1265 | 1898 |
| 23 | 2760 | — | — | — | 690 | 1380 | 2070 |
| 24 | 3000 | — | — | — | 750 | 1500 | 2250 |
| 25 | 3250 | — | — | — | 813 | 1625 | 2438 |
| 26 | 3510 | — | — | — | 878 | 1755 | 2633 |
| 27 | 3780 | — | — | — | 945 | 1890 | 2835 |
| 28 | 4060 | — | — | — | 1015 | 2030 | 3045 |
| 29 | 4350 | — | — | — | 1088 | 2175 | 3263 |
| 30 | 4650 | — | — | — | 1163 | 2325 | 3488 |
| 31 | 4960 | — | — | — | 1240 | 2480 | 3720 |
| 32 | 5280 | — | — | — | 1320 | 2640 | 3960 |
| 33 | 5610 | — | — | — | 1403 | 2805 | 4208 |
| 34 | 5950 | — | — | — | 1488 | 2975 | 4463 |
| 35 | 6300 | — | — | — | 1575 | 3150 | 4725 |
| 36 | 6660 | — | — | — | 1665 | 3330 | 4995 |
| 37 | 7030 | — | — | — | 1758 | 3515 | 5273 |
| 38 | 7410 | — | — | — | 1853 | 3705 | 5558 |
| 39 | 7800 | — | — | — | 1950 | 3900 | 5850 |
| 40 | 8200 | — | — | — | 2050 | 4100 | 6150 |
| 41 | 8610 | — | — | — | 2153 | 4305 | 6458 |
| 42 | 9030 | — | — | — | 2258 | 4515 | 6773 |
| 43 | 9460 | — | — | — | 2365 | 4730 | 7095 |
| 44 | 9900 | — | — | — | 2475 | 4950 | 7425 |
| 45 | 10350 | — | — | — | 2588 | 5175 | 7763 |
| 46 | 10810 | — | — | — | 2703 | 5405 | 8108 |
| 47 | 11280 | — | — | — | 2820 | 5640 | 8460 |
| 48 | 11760 | — | — | — | 2940 | 5880 | 8820 |
| 49 | 12250 | — | — | — | 3063 | 6125 | 9188 |
| 50 | 12750 | — | — | — | 3188 | 6375 | 9563 |
| 51 | 13260 | — | — | — | 3315 | 6630 | 9945 |
| 52 | 13780 | — | — | — | 3445 | 6890 | 10335 |
| 53 | 14310 | — | — | — | 3578 | 7155 | 10733 |
| 54 | 14850 | — | — | — | 3713 | 7425 | 11138 |
| 55 | 15400 | — | — | — | 3850 | 7700 | 11550 |
| 56 | 15960 | — | — | — | 3990 | 7980 | 11970 |
| 57 | 16530 | — | — | — | 4133 | 8265 | 12398 |
| 58 | 17110 | — | — | — | 4278 | 8555 | 12833 |
| 59 | 17700 | — | — | — | 4425 | 8850 | 13275 |
| 60 | 18300 | — | — | — | 4575 | 9150 | 13725 |

<a id="flavor"></a>
<a id="melee-flavor"></a>

### 4.6 Flavor

The baseline keeps weapons comparable. Flavor makes the choice.

A weapon spends its baseline on a pattern: hit size, speed, recovery, and armor interaction. A small power gap is allowed when the weapon pays for it somewhere else.

Melee has no ammo. Recovery after the swing does the job reload does for a gun.

| Weapon | Time | Hit | Hook |
|--------|-----:|-----|------|
| [Broadsword](#broadsword) | 0.50 | lighter cuts | quick |
| [Hand Axe](#hand-axe) | 1.00 | solid | average pace |
| [Cudgel](#cudgel) | 2.00 | heavy, blunt | slow |
| [Ragnarok Warblade](#ragnarok-warblade) | 0.50 | lighter cuts | Vibroblade for close combat |
| [Juggernaut Gauntlet](#juggernaut-gauntlet) | 0.75 | firm hit | Kinetic energy melee weapon |
| [Daggerfang Knife](#daggerfang-knife) | 0.25 | lightest cuts | Monofilament blade |

- **Broadsword** — spends the gap between hits. Smaller cuts, more swings.
- **Hand Axe** — the average melee pace. Solid hit, solid recovery.
- **Cudgel** — spends time. Larger hit, longer opening after the swing.
- **Ragnarok Warblade** — same pace as Broadsword, from level 20. Vibroblade for close combat.
- **Juggernaut Gauntlet** — between Broadsword and Hand Axe. Kinetic punch, from level 20.
- **Daggerfang Knife** — fastest melee swing. Lightest cuts, from level 10.

One clear hook per weapon. Extra hooks stacked on the same card stop it being a choice.

<a id="quality-and-condition"></a>

### 4.7 Quality and condition

Quality stays the shared five-step mark: Crude, Plain, Good, Superior, Pristine — [production.md](../production.md#progression--quality).

On weapons, quality’s job is **condition**:

- Crude wears fast and fails soon.
- Pristine holds together longer and asks for less repair.
- Use lowers condition.
- Repair restores it. Crafting, a bench, and materials such as Iron bar or Fabric are the working costs.

A worn weapon can lose effectiveness or fail a check more often. Wear should stay slow enough that the board does not fill with repair chores. Crude wears faster than Pristine.

Quality does not own the level baseline. A Crude cudgel and a Pristine cudgel can share a level and still differ in upkeep.

The older quality factor that scaled weapon damage lives in [production.md](../production.md#quality-formulas) until that section is brought in line with this doc. Weapon power follows level. Quality follows condition.

<a id="rarity"></a>

### 4.8 Rarity

Rarity is how often a weapon or its blueprint appears. It is separate from level and from quality.

A rare find can sit **slightly above** the baseline curve, so the search is worth it. The weapon modifier is the working place for that small tint, inside -5 to +5. A rare level 6 weapon can beat a common level 6 weapon and still lose to a common level 8.

A rare weapon on the board is a one-time prize. A rare blueprint lets the colony try to make more, at a cost in skill, materials, and time. The small bonus belongs on the weapon. The blueprint unlocks the pattern.

Drop sources, weights, and the exact bonus stay open.

<a id="drops"></a>

### 4.9 Drops

Drop rules come later. The working example:

A **level 36** exploration card can drop items around **level 36 ± 5**, so levels 31–41.

The source sets the level band. Quality and rarity can still roll inside that band. A level 36 card should not casually hand out a level 60 weapon.

With modifier 0, 31 → 4960 and 41 → 8610. A ±5 level window is already a wide power spread, so HP and armor on the same card need to expect that range.

<a id="broadsword"></a>
<a id="sword"></a>
<a id="71-sword"></a>

### 4.10 Broadsword

- **Slot:** Melee
- **Role:** Quick melee weapon. Lighter cuts, more swings.
- **Time:** `0.50` s between hits.
- **Level:** 1–20. Level 1: Damage 5, DPS 10, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-broadsword-v1.png`
- **Status:** Working.

<a id="hand-axe"></a>
<a id="axe"></a>
<a id="72-axe"></a>

### 4.11 Hand Axe

- **Slot:** Melee
- **Role:** Average melee pace. Solid hit, solid recovery.
- **Time:** `1.00` s between hits.
- **Level:** 1–20. Level 1: Damage 10, DPS 10, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-hand-axe-v1.png`
- **Status:** Working.

<a id="cudgel"></a>
<a id="club"></a>
<a id="73-club"></a>

### 4.12 Cudgel

- **Slot:** Melee
- **Role:** Slow melee weapon. Larger hit, longer opening after the swing.
- **Time:** `2.00` s between hits.
- **Level:** 1–20. Level 1: Damage 20, DPS 10, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-cudgel-v1.png`
- **Status:** Working.

<a id="ragnarok-warblade"></a>
<a id="74-ragnarok-warblade"></a>

### 4.13 Ragnarok Warblade

- **Slot:** Melee
- **Kind:** Vibroblade for close combat
- **Time:** `0.50` s between hits.
- **Level:** 20–60. Level 20: Damage 1050, DPS 2100, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-ragnarok-warblade-v1.png`
- **Status:** Working.

<a id="juggernaut-gauntlet"></a>
<a id="75-juggernaut-gauntlet"></a>

### 4.14 Juggernaut Gauntlet

- **Slot:** Melee
- **Kind:** Kinetic energy melee weapon
- **Time:** `0.75` s between hits.
- **Level:** 20–60. Level 20: Damage 1575, DPS 2100, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-juggernaut-gauntlet-v1.png`
- **Status:** Working.

<a id="daggerfang-knife"></a>
<a id="76-daggerfang-knife"></a>

### 4.15 Daggerfang Knife

- **Slot:** Melee
- **Kind:** Monofilament blade
- **Time:** `0.25` s between hits.
- **Level:** 10–60. Level 10: Damage 138, DPS 550, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-daggerfang-knife-v1.png`
- **Status:** Working.

---

<a id="ranged"></a>

## 5. Ranged

Farther targets over multiple fields. Exact reach TBD. Capacity and Reload are written for **5.2–5.9** and **5.16–5.18**. Working combat numbers for every ranged gun: Time `1.00`, modifier `0`, level 1 Damage **10** and DPS **10**. Later levels follow the [4.1 Level curve](#level-curve). Capacity and Reload for **5.10–5.15** stay TBD.

Each ranged weapon has an **Ammo** type, a **Capacity**, and a **Reload**. The face names that ammo type above the stats and leaves the Ranged label off. Capacity is how many shots the weapon can hold. A new gun starts empty, with **0** loaded shots. The face paints that empty **0** in red. After the loaded shots are spent, the weapon needs a reload from the character’s ammo supply — [9. Ammunition](#ammunition). A character with that gun and matching ammo starts the reload when the character ring is free. The reload ring sits on the character, so production on the neighboring Location can keep running. Reload is the seconds that fill takes, up to Capacity. Capacity and Reload stay the same at every level.

Weapon numbers follow the [4.1 Level curve](#level-curve), [4.3 Weapon config](#weapon-config), [4.2 Hit resolve](#hit-resolve), [4.7 Quality and condition](#quality-and-condition), [4.8 Rarity](#rarity), and [4.9 Drops](#drops) in [4. Melee](#melee).

<a id="ranged-flavor"></a>

### 5.1 Flavor

The baseline keeps weapons comparable. Flavor makes the choice.

A ranged weapon spends its baseline on a pattern: hit size, speed, ammo, capacity, reload, and reach. A small power gap is allowed when the weapon pays for it somewhere else.

Ammo, capacity, and reload make ranged flavor easier to read.

A Remington shotgun and a Franchi over/under can sit near the same level and still differ: shell count, reload break, first-shot weight, spread, and close-range behavior. One can fire longer. The other can hit hard twice, then pause.

Ranged shots still spend the ammo slot when that rule is on — [character.md](character.md#49-ammo). Energy and special ranged guns spend [Energy cartridges](#energy-cartridges). Rusty Spinner and Six-Bang Special spend [.44 Magnum](#44-magnum). Viper Mk-7 and Cyclone SMG spend [9mm](#9mm). Havoc-12 spends [Shotgun shells](#shotgun-shells). Reaper X9 spends [5.56](#556). Stormbreaker LMG spends [7.62](#762). Thunderstrike .50 spends [.50 BMG](#50-bmg). Eclipse Tactical Crossbow spends [Bolts](#bolts). Bows spend [Arrows](#arrows). Bows and the Eclipse crossbow hold Capacity **1**. Crossbow Reload is **15** s. Makeshift Bow and Nyx Compound Bow Reload is **5** s. Capacity and Reload for **5.2–5.9** and **5.16–5.18** sit on those cards. Energy guns **5.10–5.15** stay TBD.

<a id="rusty-spinner"></a>
<a id="81-rusty-spinner"></a>

### 5.2 Rusty Spinner

- **Slot:** Ranged
- **Kind:** Handgun
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [.44 Magnum](#44-magnum)
- **Capacity:** 6
- **Reload:** 10 s
- **Frequency:** TBD
- **Demo:** `plate-rusty-spinner-v1.png`
- **Status:** Named card.

<a id="six-bang-special"></a>
<a id="82-six-bang-special"></a>

### 5.3 Six-Bang Special

- **Slot:** Ranged
- **Kind:** Revolver or multi-shot pistol
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [.44 Magnum](#44-magnum)
- **Capacity:** 6
- **Reload:** 5 s
- **Frequency:** TBD
- **Demo:** `plate-six-bang-special-v1.png`
- **Status:** Named card.

<a id="viper-mk-7"></a>
<a id="83-viper-mk-7"></a>

### 5.4 Viper Mk-7

- **Slot:** Ranged
- **Kind:** Compact handgun
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [9mm](#9mm)
- **Capacity:** 13
- **Reload:** 3 s
- **Frequency:** TBD
- **Demo:** `plate-viper-mk-7-v1.png`
- **Status:** Named card.

<a id="cyclone-smg"></a>
<a id="84-cyclone-smg"></a>

### 5.5 Cyclone SMG

- **Slot:** Ranged
- **Kind:** High-RPM submachine gun
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [9mm](#9mm)
- **Capacity:** 30
- **Reload:** 3 s
- **Frequency:** TBD
- **Demo:** `plate-cyclone-smg-v1.png`
- **Status:** Named card.

<a id="havoc-12"></a>
<a id="85-havoc-12"></a>

### 5.6 Havoc-12

- **Slot:** Ranged
- **Kind:** Heavy shotgun
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Shotgun shells](#shotgun-shells)
- **Capacity:** 8
- **Reload:** 15 s
- **Frequency:** TBD
- **Demo:** `plate-havoc-12-v1.png`
- **Status:** Named card.

<a id="thunderstrike-50"></a>
<a id="86-thunderstrike-50"></a>

### 5.7 Thunderstrike .50

- **Slot:** Ranged
- **Kind:** Sniper rifle
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [.50 BMG](#50-bmg)
- **Capacity:** 1
- **Reload:** 5 s
- **Frequency:** TBD
- **Demo:** `plate-thunderstrike-50-v1.png`
- **Status:** Named card.

<a id="reaper-x9"></a>
<a id="87-reaper-x9"></a>

### 5.8 Reaper X9

- **Slot:** Ranged
- **Kind:** Assault rifle
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [5.56](#556)
- **Capacity:** 20
- **Reload:** 3 s
- **Frequency:** TBD
- **Demo:** `plate-reaper-x9-v1.png`
- **Status:** Named card.

<a id="stormbreaker-lmg"></a>
<a id="88-stormbreaker-lmg"></a>

### 5.9 Stormbreaker LMG

- **Slot:** Ranged
- **Kind:** Light machine gun
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [7.62](#762)
- **Capacity:** 100
- **Reload:** 30 s
- **Frequency:** TBD
- **Demo:** `plate-stormbreaker-lmg-v1.png`
- **Status:** Named card.

<a id="titan-railgun"></a>
<a id="89-titan-railgun"></a>

### 5.10 Titan Railgun

- **Slot:** Ranged
- **Kind:** Electromagnetic long-range weapon
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** TBD
- **Reload:** TBD
- **Frequency:** TBD
- **Demo:** `plate-titan-railgun-v1.png`
- **Status:** Named card.

<a id="specter-gauss-rifle"></a>
<a id="810-specter-gauss-rifle"></a>

### 5.11 Specter Gauss Rifle

- **Slot:** Ranged
- **Kind:** Silent precision gauss rifle
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** TBD
- **Reload:** TBD
- **Frequency:** TBD
- **Demo:** `plate-specter-gauss-rifle-v1.png`
- **Status:** Named card.

<a id="nova-plasma-rifle"></a>
<a id="811-nova-plasma-rifle"></a>

### 5.12 Nova Plasma Rifle

- **Slot:** Ranged
- **Kind:** High-energy directed weapon
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** TBD
- **Reload:** TBD
- **Frequency:** TBD
- **Demo:** `plate-nova-plasma-rifle-v1.png`
- **Status:** Named card.

<a id="ion-fang-pistol"></a>
<a id="812-ion-fang-pistol"></a>

### 5.13 Ion Fang Pistol

- **Slot:** Ranged
- **Kind:** Energy sidearm
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** TBD
- **Reload:** TBD
- **Frequency:** TBD
- **Demo:** `plate-ion-fang-pistol-v1.png`
- **Status:** Named card.

<a id="helix-beam-carbine"></a>
<a id="813-helix-beam-carbine"></a>

### 5.14 Helix Beam Carbine

- **Slot:** Ranged
- **Kind:** Focused laser weapon
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** TBD
- **Reload:** TBD
- **Frequency:** TBD
- **Demo:** `plate-helix-beam-carbine-v1.png`
- **Status:** Named card.

<a id="onyx-emp-launcher"></a>
<a id="814-onyx-emp-launcher"></a>

### 5.15 Onyx EMP Launcher

- **Slot:** Ranged
- **Kind:** Electromagnetic pulse launcher
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** TBD
- **Reload:** TBD
- **Frequency:** TBD
- **Demo:** `plate-onyx-emp-launcher-v1.png`
- **Status:** Named card.

<a id="eclipse-tactical-crossbow"></a>
<a id="815-eclipse-tactical-crossbow"></a>

### 5.16 Eclipse Tactical Crossbow

- **Slot:** Ranged
- **Kind:** Advanced crossbow
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Bolts](#bolts)
- **Capacity:** 1
- **Reload:** 15 s
- **Frequency:** TBD
- **Demo:** `plate-eclipse-tactical-crossbow-v1.png`
- **Status:** Named card.

<a id="makeshift-bow"></a>
<a id="517-makeshift-bow"></a>

### 5.17 Makeshift Bow

- **Slot:** Ranged
- **Kind:** Makeshift bow
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Arrows](#arrows)
- **Capacity:** 1
- **Reload:** 5 s
- **Frequency:** TBD
- **Demo:** `plate-makeshift-bow-v1.png`
- **Status:** Named card.

<a id="nyx-compound-bow"></a>
<a id="518-nyx-compound-bow"></a>

### 5.18 Nyx Compound Bow

- **Slot:** Ranged
- **Kind:** Modern compound bow
- **Modifier:** 0
- **Time:** `1.00` s between hits.
- **Level:** 1–60. Level 1: Damage 10, DPS 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Arrows](#arrows)
- **Capacity:** 1
- **Reload:** 5 s
- **Frequency:** TBD
- **Demo:** `plate-nyx-compound-bow-v1.png`
- **Status:** Named card.

---

<a id="unassigned"></a>
<a id="13-unassigned"></a>
<a id="explosives"></a>

## 6. Explosives

Explosive Item cards. Scorcher Pyrocharge is the named card in this category. Which character slot it occupies stays TBD. Keep missing numbers as TBD.

<a id="scorcher-pyrocharge"></a>
<a id="131-scorcher-pyrocharge"></a>

### 6.1 Scorcher Pyrocharge

- **Category:** Explosives
- **Slot:** TBD
- **Kind:** Thermal-based explosive
- **Level:** 1–60
- **Frequency / numbers:** TBD
- **Status:** Named card.

---

<a id="food"></a>
<a id="10-food"></a>
<a id="1-food"></a>
<a id="consumables"></a>

## 7. Food

**Food** is the resource group. Cards in this group refill a character’s **hunger bar**. Different foods can exist, each with its own parameters. Fruit, raw Meat, dried meat, a cooked meal, and a packed ration can sit in the same economy and still play differently.

Every food card carries at least:

| Parameter | Job |
|-----------|-----|
| **Feed value** | How much hunger the card restores when eaten |
| **Rot timer** | How long the card stays food before it rots |

- The rot timer runs on the realtime clock. **Pause** stops it.
- A meal refills hunger by that card’s **feed value** — [character.md](character.md#33-hunger), [gameplay.md](../gameplay.md#hunger).
- Feed and rot sit on top of the shared quality scale.
- Personal **Rations** stay the kit slot that can carry food. Whether a meal spends that slot, colony stock, or both is open.
- Colony Food-0 remains a lose — [gameplay.md](../gameplay.md#win--lose-first-scenario-working).
- Starter sites can keep yielding Food-group goods in the early sketch. Named foods such as fruit, dried meat, and a cooked meal can join later.
- Fridge / cold store already ties power to spoil. How storage changes the rot timer stays open — [logistics.md](../logistics.md).

Exact feed values, rot lengths, and what a fully rotten card becomes stay open for playtest.

Identical Food-group cards **stack** and store — [logistics.md](../logistics.md#stacks).

Named edible cards live under [Bulk](#bulk). **Meat** is [10.1 Meat](#meat).

---

<a id="healing"></a>
<a id="11-healing"></a>
<a id="2-healing"></a>

## 8. Healing

Healing cards restore **HP**. First aid, a med kit, and later treatments can differ by parameters.

Every healing card carries at least:

| Parameter | Job |
|-----------|-----|
| **Heal value** | How much HP the card restores when the treatment finishes |
| **Apply time** | How long the treatment takes |

- Healing cards have **no rot timer**. They stay usable until spent.
- Apply time runs on the realtime clock. **Pause** stops it.
- Healing is a **self-initiated action**. The timer ring sits on the **character**. Production stays on the neighboring Location card, so a worker can heal and keep producing at the same time.
- A finished treatment restores HP by that card’s **heal value** — [character.md](character.md#31-hp), [gameplay.md](../gameplay.md#combat).
- Heal value and apply time sit on top of the shared quality scale.
- A traveling pack can carry extra medkits / healing — [12. Backpack](#backpack).
- Fridge notes already allow meds in cold store. Healing cards do not use food’s spoil clock.
- Rest recovery stays the current wounded rule until a later call joins the two.

Exact heal values, apply times, who applies the card, and how this sits beside rest recovery stay open for playtest.

No named healing cards yet.

---

<a id="ammunition"></a>
<a id="12-ammunition"></a>
<a id="3-ammunition"></a>

## 9. Ammunition

Each ammunition card is one **pack**. The pack has a **Count**: how many shots that pack holds. A shot spends one matching round from the pack. How those rounds are used follows the gun the character is using, including that gun’s **Capacity** — [5. Ranged](#ranged).

The character **Ammo** slot stays the loadout pocket. That slot stacks up to **3** packs of the same caliber. Packs also **stack** and store on the mat when type, level, and remaining Count match — [logistics.md](../logistics.md#stacks). The ammo locker keeps packs off the open mat — [location.md](location.md#ammo-locker).

Every ammunition card has a **level**. Level can affect:

| Level effect | Job |
|--------------|-----|
| **Damage bonus** | Raises the shot’s damage |
| **Penetration** | Avoid-armor bonus: how much of the target’s armor the shot gets past |
| **Skill-check bonus** | Potential bonus to the ranged skill check |

Whether ammunition level is the shared Crude–Pristine quality scale, or its own ammo level, stays open — [production.md](../production.md#progression--quality).

- One card = one pack. **Count** is the full pack size. After shots are spent, Count on the card is the remaining rounds.
- The ammo face shows **Remaining** `remaining/Count`, a live counter that drops as the pack is spent. An empty pack paints that **0** in red.
- The equipped gun decides which pack type it can fire.
- The gun holds up to its **Capacity** in loaded shots. A new gun starts at **0** loaded shots. The face paints that empty **0** in red. A shot spends one loaded round, unless a later gun rule spends more.
- A reload fills the gun from the character’s ammo packs, up to Capacity.
- Reload takes the gun’s **Reload** seconds — [3.2 Ranged](#tables-ranged).
- Reload is a **self-initiated action**. If a character has a ranged weapon equipped and matching ammo, the character starts that reload when the character ring is free.
- The timer ring sits on the **character**. Production stays on the neighboring Location card, so a worker can reload and keep producing at the same time.
- A meal waits ahead of a reload when both can start. A reload in progress finishes before a meal starts.
- Ammo source, in order: equipped **Ammo** packs of the gun’s caliber; if that slot is empty and matching ammo is **adjacent**, the character takes rounds from that adjacent pack — [hunger.md](../hunger.md#meal).
- A pack with Count 0 is spent and gone.
- Wrong type, an empty weapon, or an empty ammo supply means that gun cannot fire that shot. Exact fail text stays open.
- Level bonuses apply on top of the gun’s own damage and the character’s **Ranged** — [character.md](character.md#48-ranged).

Rusty Spinner and Six-Bang Special spend [.44 Magnum](#44-magnum). Viper Mk-7 and Cyclone SMG spend [9mm](#9mm). Havoc-12 spends [Shotgun shells](#shotgun-shells). Reaper X9 spends [5.56](#556). Stormbreaker LMG spends [7.62](#762). Thunderstrike .50 spends [.50 BMG](#50-bmg). Eclipse Tactical Crossbow spends [Bolts](#bolts). Energy and special ranged guns spend [Energy cartridges](#energy-cartridges). Bows spend [Arrows](#arrows).

<a id="arrows"></a>
<a id="121-arrows"></a>
<a id="1-arrows"></a>

### 9.1 Arrows

- **Gun:** Bow — Makeshift Bow, Nyx Compound Bow
- **Count:** 10
- **Level:** 1–60
- **Frequency:** TBD
- **Demo:** `plate-arrows-v1.png`
- **Status:** Working.

<a id="bolts"></a>
<a id="122-bolts"></a>
<a id="2-bolts"></a>

### 9.2 Bolts

- **Gun:** Crossbow — Eclipse Tactical Crossbow
- **Count:** 10
- **Level:** 1–60
- **Frequency:** TBD
- **Demo:** `plate-bolts-v1.png`
- **Status:** Working.

<a id="shotgun-shells"></a>
<a id="123-shotgun-shells"></a>
<a id="3-shotgun-shells"></a>

### 9.3 Shotgun shells

- **Gun:** Shotgun — Havoc-12
- **Count:** 20
- **Level:** 1–60
- **Frequency:** TBD
- **Demo:** `plate-shotgun-shells-v1.png`
- **Status:** Working.

<a id="9mm"></a>
<a id="124-9mm"></a>
<a id="4-9mm"></a>

### 9.4 9mm

- **Gun:** Pistol / SMG-class — Viper Mk-7, Cyclone SMG
- **Count:** 50
- **Level:** 1–60
- **Frequency:** TBD
- **Demo:** `plate-9mm-v1.png`
- **Status:** Working.

<a id="556"></a>
<a id="125-556"></a>
<a id="5-556"></a>

### 9.5 5.56

- **Gun:** Rifle — Reaper X9
- **Count:** 50
- **Level:** 1–60
- **Frequency:** TBD
- **Demo:** `plate-556-v1.png`
- **Status:** Working.

<a id="762"></a>
<a id="126-762"></a>
<a id="6-762"></a>

### 9.6 7.62

- **Gun:** Rifle — Stormbreaker LMG
- **Count:** 50
- **Level:** 1–60
- **Frequency:** TBD
- **Demo:** `plate-762-v1.png`
- **Status:** Working.

<a id="50-bmg"></a>
<a id="sniper-ammo"></a>
<a id="127-sniper-ammo"></a>
<a id="7-sniper-ammo"></a>

### 9.7 .50 BMG

- **Gun:** Sniper rifle
- **Count:** 20
- **Level:** 1–60
- **Frequency:** TBD
- **Demo:** `plate-50-bmg-v1.png`
- **Status:** Working.

<a id="energy-cartridges"></a>
<a id="128-energy-cartridges"></a>
<a id="8-energy-cartridges"></a>

### 9.8 Energy cartridges

- **Gun:** Energy and special ranged — Titan Railgun, Specter Gauss Rifle, Nova Plasma Rifle, Ion Fang Pistol, Helix Beam Carbine, Onyx EMP Launcher
- **Count:** 20
- **Level:** 1–60
- **Frequency:** TBD
- **Demo:** `plate-energy-cartridges-v1.png`
- **Status:** Working.

<a id="44-magnum"></a>
<a id="129-44-magnum"></a>
<a id="9-44-magnum"></a>

### 9.9 .44 Magnum

- **Gun:** Handgun / revolver — Rusty Spinner, Six-Bang Special
- **Count:** 50
- **Level:** 1–60
- **Frequency:** TBD
- **Demo:** `plate-44-magnum-v1.png`
- **Status:** Working.

---

<a id="bulk"></a>

## 10. Bulk

Stackable cards. Identical copies stack and store. Chain detail stays in [production.md](../production.md#inventory).

**Meat** is a bulk card in the Food resource group. Feed value and rot timer live on that card — [7. Food](#food).

<a id="meat"></a>
<a id="101-meat"></a>
<a id="11-meat"></a>

### 10.1 Meat

- **Group:** Food
- **Job:** Raw food from hunt or livestock. Edible, with feed value and a rot timer.
- **Carry:** Can sit in the **Rations** slot.
- **Source:** Hunt on Rural or Forest; Pasture livestock.
- **Level:** 1–60
- **Availability / Frequency / feed / rot:** TBD
- **Status:** Working. Whether Meat counts toward the Food-0 lose stays open. Cook later can raise feed, rot time, and quality.

<a id="wood"></a>

### 10.2 Wood

- **Group:** Timber
- **Job:** Sawmill input. Build, craft, and later fuel sink.
- **Source:** Forest chop lumber. Always **Wood ×1**. Occasional Forest scavenge is separate — [location.md](location.md#forest).
- **Level:** 1–60
- **Availability / Frequency:** TBD
- **Status:** Working. Build costs TBD.

<a id="iron-ore"></a>

### 10.3 Iron ore

- **Group:** Ore
- **Job:** Smelter input. Working recipe: **Iron ore ×5 → Iron bar ×1**.
- **Source:** Mine mining. Always **Iron ore ×2**. Occasional Mine scavenge is separate — [location.md](location.md#mine).
- **Level:** 1–60
- **Availability / Frequency:** TBD
- **Status:** Working.

<a id="iron-bar"></a>
<a id="metal"></a>

### 10.4 Iron bar

- **Group:** Refined
- **Job:** Structure, weapons, and craft sink.
- **Source:** City salvage, or Smelter from Iron ore. Working recipe: **Iron ore ×5 → Iron bar ×1**.
- **Level:** 1–60
- **Availability / Frequency:** TBD
- **Status:** Working.

<a id="fabric"></a>

### 10.5 Fabric

- **Group:** Soft goods
- **Job:** Wear, cloth, and leather sink.
- **Source:** Suburbs; later Field fiber and Pasture wool.
- **Level:** 1–60
- **Availability / Frequency:** TBD
- **Status:** Working.

<a id="power-cells"></a>

### 10.6 Power Cells

- **Group:** Power
- **Job:** Packed portable power. Fridge and machines spend these.
- **Source:** Pack from Raw Power.
- **Level:** 1–60
- **Availability / Frequency:** TBD
- **Status:** Working.

<a id="plank"></a>

### 10.7 Plank

- **Group:** Timber
- **Job:** Sawmill output from Wood.
- **Source:** Sawmill. Working recipe: **Wood ×1 → Plank ×1**.
- **Level:** 1–60
- **Availability / Frequency:** TBD
- **Status:** Working.

---

<a id="helmet"></a>

## 11. Helmet

Head protection. A helmet card occupies the **Helmet** slot. Armor value sits on the card. Defence split with body Armor stays TBD — [character.md](character.md#42-helmet).

<a id="armor-curve"></a>

### 11.1 Armor curve

Helmet and body Armor ride the same baseline as weapon DPS — [4.1 Level curve](#level-curve).

```
raw = share * ((level + 1) * 10 + modifier) * (level / 2)
armor(level, modifier, share) = ceil(raw)
```

| Piece | Share | Level 1 raw | Level 1 armor |
|-------|------:|------------:|--------------:|
| Helmet | 0.15 | 1.5 | 2 |
| Body armor | 0.30 | 3 | 3 |

Modifier runs from **-5 to +5**, same as weapons, and stays on the card at every level. A plain card uses `0`. The card face and the kit compare show Armor, not the modifier.

Helmet plus body armor is the clothed benchmark: **45%** of the level DPS baseline. On an average `Time 1.00` hit, that is 45% of the hit. Fast light hits lose more to flat armor. Slow heavy hits keep more of the blow — [4.2 Hit resolve](#hit-resolve).

<a id="tactical-helmet"></a>

### 11.2 Tactical Helmet

- **Slot:** Helmet
- **Role:** Modern army tactical helmet. Head protection.
- **Level:** 1–60. Modifier 0. Level 1 armor **2** — [11.1 Armor curve](#armor-curve).
- **Availability / Frequency / Source:** TBD
- **Demo:** `plate-tactical-helmet-v1.png`
- **Status:** Working.

<a id="field-helmet"></a>

### 11.3 Field Helmet

- **Slot:** Helmet
- **Role:** Old WWII Stahlhelm. Head protection.
- **Level:** 1–60. Modifier -2. Level 1 armor **2** — [11.1 Armor curve](#armor-curve).
- **Availability / Frequency / Source:** TBD
- **Demo:** `plate-field-helmet-v1.png`
- **Status:** Working.

---

<a id="backpack"></a>

## 12. Backpack

Carry kit. A backpack card occupies the **Backpack** slot — [character.md](character.md#46-backpack). One pack at a time.

Two families:

| Family | Job | Levels |
|--------|-----|--------|
| **Traveling Backpack** | Extra rations, extra medkits, extra **Scavenge** cards | 1–60 |
| **Work Pack** | Extra tools | 20–60 |

The Location decides whether **Scavenge** exists. The pack decides how many extra scavenge cards that take can bring. Chop lumber and mining stay the Forest and Mine harvest lines — [location.md](location.md#forest), [location.md](location.md#mine).

Base Rations and Medkit slots stay on the person. A traveling pack adds on top. A work pack does not add Scavenge, rations, or medkits.

<a id="traveling-scale"></a>

### 12.1 Traveling scale

Traveling Backpack scales from **1 to 60**. Bonuses stack. Each decade repeats the same unlock order:

| Step in each decade | Unlock |
|---------------------|--------|
| **x1** | +1 Scavenge |
| **x4** | +1 Ration |
| **x7** | +1 Medkit |
| **x0** | +1 Scavenge |

| Level | Scavenge | Rations | Medkits |
|------:|---------:|--------:|--------:|
| 1 | +1 | — | — |
| 4 | +1 | +1 | — |
| 7 | +1 | +1 | +1 |
| 10 | +2 | +1 | +1 |
| 20 | +4 | +2 | +2 |
| 30 | +6 | +3 | +3 |
| 40 | +8 | +4 | +4 |
| 50 | +10 | +5 | +5 |
| 60 | +12 | +6 | +6 |

**+Scavenge** applies when the wearer works a Location that lists **Scavenge**. Rural, Suburbs, and City are scavenge sites. Forest and Mine keep their harvest Always line, and also have occasional scavenge. Field, Pasture, Smelter, Sawmill, and Workshop do not scavenge.

When a scavenge pays, the pack adds extra cards from that site’s scavenge line. Harvest Always output stays the site’s own yield. Extra cards land on a resource seat for now.

<a id="work-pack-tools"></a>

### 12.2 Work Pack tools

Work Pack is first available at **level 20**. Extra tools sit beside the one Tool slot.

| Level | Extra tools |
|------:|-------------|
| 1–19 | Work Pack unavailable |
| 20–29 | +1 |
| 30–39 | +2 |
| 40–49 | TBD |
| 50–60 | +3 |

Whether extra tools are spare swaps, extra live tools, or a crew bag stays open.

<a id="traveling-backpack"></a>

### 12.3 Traveling Backpack

- **Slot:** Backpack
- **Role:** Trip kit. Extra scavenge take, extra rations, extra medkits.
- **Level:** 1–60. Bonuses from [12.1 Traveling scale](#traveling-scale). Level 1: **+1 Scavenge**.
- **Availability / Frequency / Source:** TBD
- **Demo:** `plate-traveling-backpack-v1.png`
- **Status:** Working.

<a id="work-pack"></a>

### 12.4 Work Pack

- **Slot:** Backpack
- **Role:** Work kit. Extra tools for harvest, craft, and staffing.
- **Level:** 20–60. Extra tools from [12.2 Work Pack tools](#work-pack-tools). Level 20: **+1 Tool**.
- **Availability / Frequency / Source:** TBD
- **Demo:** `plate-work-pack-v1.png`
- **Status:** Working.

---

<a id="notes"></a>

## 13. Notes

<a id="open"></a>

### 13.1 Open

- Craft flow: Workshop makes an Item on the board, then the player equips it **vs** spawn into a free slot (lean: board-then-equip).
- Crowbar dual-tag (tool vs melee).
- Medkit heal job; Helmet vs Armor Defence split.
- Rations slot: which Food-group cards it can hold; meal spends slot, colony Food, or both.
- Ammo slot: how personal ammo packs meet the ammo locker.
- Backpack quality steps; extra-tool swap vs live tools; whether +Scavenge adds cards or raises chance; Work Pack extra tools at 40–49.
- Playtest tune for melee times: Broadsword 0.50 s, Hand Axe 1.00 s, Cudgel 2.00 s, Ragnarok Warblade 0.50 s, Juggernaut Gauntlet 0.75 s, Daggerfang Knife 0.25 s.
- Which modifier each weapon gets, inside -5 to +5. Current set uses 0.
- Minimum HP loss on a connected hit.
- Whether armor is per hit or per second.
- Skill-check formula, and whether a failed check misses or glances.
- Quality wear rate, repair cost, and how wear changes a fight.
- Rarity tiers, find weights, and the size of the rare bonus.
- Level range per ranged weapon, if some guns should not exist at level 1.
- Drop tables beyond the level 36 ± 5 example.
- How weapon level sits next to character skill level, without both feeding the same curve.
- Distinct Time and Damage per ranged weapon. Current set uses Time `1.00`, modifier `0`, and the shared level curve.
- Capacity and Reload for **5.10–5.15**.
- Scorcher Pyrocharge slot.
- Six-Bang Special: revolver or multi-shot pistol.
- Named Food-group cards beyond Meat; feed values; rot lengths; fully rotten outcome.
- Whether two food cards stack only when name, quality, and remaining rot all match.
- First healing cards; heal values; apply times; who applies a healing card.
- Whether a meal spends Rations, colony stock, or both.
- Healing beside rest recovery.
- Further ammo types beyond the starter list, Energy cartridges, .50 BMG, and .44 Magnum.
- Whether ammo level is shared quality or a separate ammo level.
- Exact damage, penetration, and skill-check numbers per ammo level.
- Whether the skill-check bonus is in the first playable.
- Whether any gun spends more than one round per shot.
- Whether a spent pack leaves a recoverable card, or vanishes.
- Whether colony Food stacks stay bulk cards or fold fully into Item consumables — [overview.md](../overview.md#card-types-mvp).

### 13.2 Related

- [character.md](character.md) · [location.md](location.md) · [production.md](../production.md) · [gameplay.md](../gameplay.md) · [logistics.md](../logistics.md)
