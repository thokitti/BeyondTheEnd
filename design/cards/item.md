# Card type: Item

Parent: [overview.md](../overview.md) · Gameplay: [gameplay.md](../gameplay.md) · Combat: [combat.md](../combat.md)  
Structure: [_structure.md](_structure.md)

---

<a id="intro"></a>

## 1. Intro

An **Item** is a play card. This document defines Item cards and lists the current roster.

Item cards cover named gear, Food-group cards, healing, ammunition, and bulk goods. **Food** is the resource group for edible cards such as Meat. Named cards sit in the tables below.

Each Item has one **quality**: Crude, Plain, Good, Superior, or Pristine — [production.md](../production.md#progression--quality). Each Item also has a **level**. Working range: **1–60**. Level 1 is the authored card. Live item frames follow item level on the same working bands as characters and locations: **1–12** Crude, **13–24** Plain, **25–36** Good, **37–48** Superior, **49–60** Pristine. Demo melee weapons are one card at the weapon’s first available level; quality follows that level. Other demo weapons and ammo packs stay at level 1. The Iron Man quality-ladder gallery faces keep a fixed tier so every frame can still be judged. The face shows the metal level marker in the top-right corner, overlaying the frame and brushing the card edges. That same marker is the level read for every non-character card. Weapon numbers sit on the card when they exist; otherwise TBD.

A worn or wielded Item can occupy the matching character slot. Slot rules live on the character — [character.md](character.md#4-loadout-slots).

Frame: weapons and ammo wear violet Plasma, food wears turquoise Cryo, bulk goods wear dark Ingot, and other Items stay yellow — [frames.md](../frames.md#item-frames). Name on top, object plate — [overview.md](../overview.md#card-types-mvp), [gui.md](../gui.md#card-chrome-shared).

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

| # | Card | Kind | Level | Frequency | Modifier | Time | Damage | Power | Status |
|---|------|------|-------|-----------|---------:|-----:|-------:|----:|--------|
| 4.10 | [Broadsword](#broadsword) | Quick, lighter cuts | 1–20 | TBD | 0 | 2.00 | 5 | 10 | Working |
| 4.11 | [Hand Axe](#hand-axe) | Average pace, solid hit | 1–20 | TBD | 0 | 4.00 | 10 | 10 | Working |
| 4.12 | [Cudgel](#cudgel) | Slow, heavy, blunt | 1–20 | TBD | 0 | 8.00 | 20 | 10 | Working |
| 4.13 | [Ragnarok Warblade](#ragnarok-warblade) | Vibroblade for close combat | 20–60 | TBD | 0 | 2.00 | 16 | 31 | Working |
| 4.14 | [Juggernaut Gauntlet](#juggernaut-gauntlet) | Kinetic energy melee weapon | 20–60 | TBD | 0 | 3.00 | 23 | 31 | Working |
| 4.15 | [Daggerfang Knife](#daggerfang-knife) | Monofilament blade | 10–60 | TBD | 0 | 1.00 | 5 | 17 | Working |

Modifier stays on the card at every level, from **-5 to +5**. Time is fixed. Damage and Power are values at the weapon’s first available level, after the modifier. Combat fractions round up. Level stays on the **1–60** ladder.

<a id="inventory-ranged"></a>
<a id="tables-ranged"></a>

### 3.2 Ranged

| # | Card | Kind | Level | Frequency | Ammo | Capacity | Reload | Reach | Modifier | Time | Damage | Power | Status |
|---|------|------|-------|-----------|------|---------:|-------:|------:|---------:|-----:|-------:|------:|--------|
| 5.2 | [Rusty Spinner](#rusty-spinner) | Handgun | 1–60 | TBD | .44 Magnum | 6 | 10 | 3 | 0 | 4.00 | 10 | 10 | Named |
| 5.3 | [Six-Bang Special](#six-bang-special) | Revolver or multi-shot pistol | 1–60 | TBD | .44 Magnum | 6 | 5 | 3 | 0 | 4.00 | 10 | 10 | Named |
| 5.4 | [Viper Mk-7](#viper-mk-7) | Compact handgun | 1–60 | TBD | 9mm | 13 | 3 | 3 | 0 | 3.00 | 8 | 10 | Named |
| 5.5 | [Cyclone SMG](#cyclone-smg) | High-RPM submachine gun | 1–60 | TBD | 9mm | 30 | 3 | 3 | 0 | 2.00 | 5 | 10 | Named |
| 5.6 | [Havoc-12](#havoc-12) | Heavy shotgun | 1–60 | TBD | Shotgun shells | 8 | 15 | 2 | 0 | 5.00 | 13 | 10 | Named |
| 5.7 | [Thunderstrike .50](#thunderstrike-50) | Sniper rifle | 1–60 | TBD | .50 BMG | 1 | 5 | 6 | 0 | 8.00 | 20 | 10 | Named |
| 5.8 | [Reaper X9](#reaper-x9) | Assault rifle | 1–60 | TBD | 5.56 | 20 | 3 | 5 | 0 | 4.00 | 10 | 10 | Named |
| 5.9 | [Stormbreaker LMG](#stormbreaker-lmg) | Light machine gun | 1–60 | TBD | 7.62 | 100 | 30 | 4 | 0 | 2.00 | 5 | 10 | Named |
| 5.10 | [Titan Railgun](#titan-railgun) | Electromagnetic long-range weapon | 1–60 | TBD | Energy cartridges | 10 | 6 | 6 | 0 | 8.00 | 20 | 10 | Named |
| 5.11 | [Specter Gauss Rifle](#specter-gauss-rifle) | Silent precision gauss rifle | 1–60 | TBD | Energy cartridges | 10 | 6 | 5 | 0 | 4.00 | 10 | 10 | Named |
| 5.12 | [Nova Plasma Rifle](#nova-plasma-rifle) | High-energy directed weapon | 1–60 | TBD | Energy cartridges | 10 | 6 | 5 | 0 | 4.00 | 10 | 10 | Named |
| 5.13 | [Ion Fang Pistol](#ion-fang-pistol) | Energy sidearm | 1–60 | TBD | Energy cartridges | 10 | 6 | 3 | 0 | 3.00 | 8 | 10 | Named |
| 5.14 | [Helix Beam Carbine](#helix-beam-carbine) | Focused laser weapon | 1–60 | TBD | Energy cartridges | 10 | 6 | 4 | 0 | 2.00 | 5 | 10 | Named |
| 5.15 | [Onyx EMP Launcher](#onyx-emp-launcher) | Electromagnetic pulse launcher | 1–60 | TBD | Energy cartridges | 10 | 6 | 3 | 0 | 6.00 | 15 | 10 | Named |
| 5.16 | [Eclipse Tactical Crossbow](#eclipse-tactical-crossbow) | Advanced crossbow | 1–60 | TBD | Bolts | 1 | 8 | 4 | 0 | 8.00 | 20 | 10 | Named |
| 5.17 | [Makeshift Bow](#makeshift-bow) | Makeshift bow | 1–60 | TBD | Arrows | 1 | 5 | 4 | 0 | 5.00 | 13 | 10 | Named |
| 5.18 | [Nyx Compound Bow](#nyx-compound-bow) | Modern compound bow | 1–60 | TBD | Arrows | 1 | 5 | 5 | 0 | 5.00 | 13 | 10 | Named |

**Ammo** is the pack type. The face shows that type above the stats. **Capacity** is how many of those shots the weapon holds before it needs a reload. A new gun starts empty, with **0** loaded shots. The face paints that empty **0** in red. **Reload** is seconds to fill the gun from ammo packs, up to Capacity. Capacity and Reload stay the same at every level. Modifier stays on the card at every level, from **-5 to +5**. Time is fixed. Damage and Power are values at the weapon’s first available level, after the modifier. Combat fractions round up. Level stays on the **1–60** ladder. **Reach** is the radius, in fields, of the circle the gun can shoot in — [combat.md](../combat.md#ranged). Time and Reach are trial numbers from the combat alpha. Capacity **10** and Reload **6** s for **5.10–5.15** are placeholders.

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
| 11.2 | [Tactical Helmet](#tactical-helmet) | Helmet | 1–60 | 4 | TBD | TBD | Working |
| 11.3 | [Field Helmet](#field-helmet) | Helmet | 1–60 | 4 | TBD | TBD | Working |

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

Working melee times: Broadsword `2.00` s, Hand Axe `4.00` s, Cudgel `8.00` s, Ragnarok Warblade `2.00` s, Juggernaut Gauntlet `3.00` s, Daggerfang Knife `1.00` s. All six use modifier `0`, so they share Power at the same level. The slower weapon lands the heavier hit. Broadsword, Hand Axe, and Cudgel run **1–20**. Daggerfang Knife runs **10–60**. Ragnarok Warblade and Juggernaut Gauntlet run **20–60**.

Shared weapon rules below also apply to [5. Ranged](#ranged).

<a id="level-curve"></a>

### 4.1 Level curve

Working range: **level 1–60**.

The baseline is called **Power**. Weapon damage, health, and armor all follow it, so an even fight lasts about as long at level 60 as at level 1 — [combat.md](../combat.md#power).

```
Power(level, modifier) = 10 * 1.06^(level - 1) * (1 + modifier * 0.02)
```

Each level adds **6%** to the one before. `modifier` runs from **-5 to +5**, and each point is worth **2%** Power at every level. `0` is the plain weapon.

| Level | Power, modifier 0 |
|------:|------------------:|
| 1 | 10 |
| 2 | 11 |
| 3 | 12 |
| 5 | 13 |
| 10 | 17 |
| 20 | 31 |
| 31 | 58 |
| 36 | 77 |
| 41 | 103 |
| 60 | 312 |

The first version of this curve went from 10 to 18,300. Level 1 to 2 alone tripled the damage, so a fight across levels was over before it started. It was replaced with the combat alpha.

<a id="combat-rounding"></a>

**Rounding.** Combat numbers are whole numbers. After the formula, any fraction **rounds up**. Power, Damage, Armor, and Health use that rule. The health lost to one hit is rounded to the nearest whole number, and is at least 1, so fast weapons do not gain from rounding. Time stays in seconds. Formula shares and quality factors stay as written; the combat result they produce still rounds up.

Per-hit damage comes from Power and Time: `Damage = ceil(Power * Time / 4)`. A weapon with a Time of 4 seconds hits for exactly its Power. A slow weapon hits harder. A fast weapon hits softer. Two weapons of the same level deliver the same harm over time and still feel different.

<a id="hit-resolve"></a>

### 4.2 Hit resolve

Full rules: [combat.md](../combat.md#a-hit).

1. **Skill check** — Melee or Shooting against the target’s Movement decides whether the strike connects. 80% between equals.
2. **Hit damage** — the weapon’s Damage at its level, 30% up or down. One hit in ten is critical and does double.
3. **Armor** — takes off a share: `hit damage * Power / (Power + Armor)`. Every weapon loses the same share to the same armor, fast or slow.
4. **Health** — the wound pool. At half health or less a person works at half speed.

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
| Reach | Ranged only. Radius of the circle the gun can shoot in, in fields. Stays the same at every level |
| Damage | Per-hit damage at level 1, after the modifier |
| Power | The level’s strength, after the modifier |
| Flavor hooks | Armor bite, recovery, capacity, reload, reach, skill demand |
| Rarity | How often the weapon or its blueprint appears |
| Quality | Condition and repair, rolled or set when the card is made |

All damage is defined at **level 1**. The same modifier then travels with the weapon through every level.

```
raw = 10 * 1.06^(level - 1) * (1 + modifier * 0.02)
Power(level) = ceil(raw)
Damage(level) = ceil(raw * Time / 4)
```

Level 1 is the authored card. Time does not scale. A slower weapon keeps its longer gap and lands a heavier hit. After the formula, a fraction rounds up — [4.1 Rounding](#combat-rounding).

Example shape:

```
Hand Axe
  slot: Melee
  levels: 1-20
  modifier: 0
  time: 4.00 s
  damage: 10
  power: 10
  hook: average pace, solid hit
```

The face needs the level visible. “Hand Axe” alone is not enough once many levels exist. Level, quality, and condition are the three reads: how strong, how well made, how worn. Every Item face shows that level.

Quality tiers still show on the card. Live item frames follow level as visual bands. The frame says the band. The level says the exact place.

Modifier runs from -5 to +5. Time is seconds between hits. Damage and Power are the level 1 values.

<a id="modifier-at-level-1"></a>

### 4.4 Modifier at level 1

Only the modifier changes. Damage then follows each weapon’s Time.

| Modifier | Raw Power | Power |
|---------:|----------:|------:|
| -5 | 9 | 9 |
| -4 | 9.2 | 10 |
| -3 | 9.4 | 10 |
| -2 | 9.6 | 10 |
| -1 | 9.8 | 10 |
| 0 | 10 | 10 |
| +1 | 10.2 | 11 |
| +2 | 10.4 | 11 |
| +3 | 10.6 | 11 |
| +4 | 10.8 | 11 |
| +5 | 11 | 11 |

<a id="melee-by-level"></a>

### 4.5 Melee by level

Generated from the demo’s code. Modifier stays 0. Time stays fixed. Power follows the curve. Damage is `ceil(raw Power * Time / 4)`. A dash means that weapon does not exist at that level.

| Level | Power | Broadsword damage | Hand Axe damage | Cudgel damage | Daggerfang damage | Ragnarok damage | Juggernaut damage |
|------:|------:|------------------:|----------------:|--------------:|------------------:|----------------:|------------------:|
| 1 | 10 | 5 | 10 | 20 | — | — | — |
| 2 | 11 | 6 | 11 | 22 | — | — | — |
| 3 | 12 | 6 | 12 | 23 | — | — | — |
| 4 | 12 | 6 | 12 | 24 | — | — | — |
| 5 | 13 | 7 | 13 | 26 | — | — | — |
| 6 | 14 | 7 | 14 | 27 | — | — | — |
| 7 | 15 | 8 | 15 | 29 | — | — | — |
| 8 | 16 | 8 | 16 | 31 | — | — | — |
| 9 | 16 | 8 | 16 | 32 | — | — | — |
| 10 | 17 | 9 | 17 | 34 | 5 | — | — |
| 11 | 18 | 9 | 18 | 36 | 5 | — | — |
| 12 | 19 | 10 | 19 | 38 | 5 | — | — |
| 13 | 21 | 11 | 21 | 41 | 6 | — | — |
| 14 | 22 | 11 | 22 | 43 | 6 | — | — |
| 15 | 23 | 12 | 23 | 46 | 6 | — | — |
| 16 | 24 | 12 | 24 | 48 | 6 | — | — |
| 17 | 26 | 13 | 26 | 51 | 7 | — | — |
| 18 | 27 | 14 | 27 | 54 | 7 | — | — |
| 19 | 29 | 15 | 29 | 58 | 8 | — | — |
| 20 | 31 | 16 | 31 | 61 | 8 | 16 | 23 |
| 21 | 33 | — | — | — | 9 | 17 | 25 |
| 22 | 34 | — | — | — | 9 | 17 | 26 |
| 23 | 37 | — | — | — | 10 | 19 | 28 |
| 24 | 39 | — | — | — | 10 | 20 | 29 |
| 25 | 41 | — | — | — | 11 | 21 | 31 |
| 26 | 43 | — | — | — | 11 | 22 | 33 |
| 27 | 46 | — | — | — | 12 | 23 | 35 |
| 28 | 49 | — | — | — | 13 | 25 | 37 |
| 29 | 52 | — | — | — | 13 | 26 | 39 |
| 30 | 55 | — | — | — | 14 | 28 | 41 |
| 31 | 58 | — | — | — | 15 | 29 | 44 |
| 32 | 61 | — | — | — | 16 | 31 | 46 |
| 33 | 65 | — | — | — | 17 | 33 | 49 |
| 34 | 69 | — | — | — | 18 | 35 | 52 |
| 35 | 73 | — | — | — | 19 | 37 | 55 |
| 36 | 77 | — | — | — | 20 | 39 | 58 |
| 37 | 82 | — | — | — | 21 | 41 | 62 |
| 38 | 87 | — | — | — | 22 | 44 | 65 |
| 39 | 92 | — | — | — | 23 | 46 | 69 |
| 40 | 98 | — | — | — | 25 | 49 | 73 |
| 41 | 103 | — | — | — | 26 | 52 | 78 |
| 42 | 110 | — | — | — | 28 | 55 | 82 |
| 43 | 116 | — | — | — | 29 | 58 | 87 |
| 44 | 123 | — | — | — | 31 | 62 | 92 |
| 45 | 130 | — | — | — | 33 | 65 | 98 |
| 46 | 138 | — | — | — | 35 | 69 | 104 |
| 47 | 146 | — | — | — | 37 | 73 | 110 |
| 48 | 155 | — | — | — | 39 | 78 | 116 |
| 49 | 164 | — | — | — | 41 | 82 | 123 |
| 50 | 174 | — | — | — | 44 | 87 | 131 |
| 51 | 185 | — | — | — | 47 | 93 | 139 |
| 52 | 196 | — | — | — | 49 | 98 | 147 |
| 53 | 207 | — | — | — | 52 | 104 | 156 |
| 54 | 220 | — | — | — | 55 | 110 | 165 |
| 55 | 233 | — | — | — | 59 | 117 | 175 |
| 56 | 247 | — | — | — | 62 | 124 | 185 |
| 57 | 262 | — | — | — | 66 | 131 | 196 |
| 58 | 277 | — | — | — | 70 | 139 | 208 |
| 59 | 294 | — | — | — | 74 | 147 | 221 |
| 60 | 312 | — | — | — | 78 | 156 | 234 |

<a id="flavor"></a>
<a id="melee-flavor"></a>

### 4.6 Flavor

The baseline keeps weapons comparable. Flavor makes the choice.

A weapon spends its baseline on a pattern: hit size, speed, recovery, and armor interaction. A small power gap is allowed when the weapon pays for it somewhere else.

Melee has no ammo. Recovery after the swing does the job reload does for a gun.

| Weapon | Time | Hit | Hook |
|--------|-----:|-----|------|
| [Broadsword](#broadsword) | 2.00 | lighter cuts | quick |
| [Hand Axe](#hand-axe) | 4.00 | solid | average pace |
| [Cudgel](#cudgel) | 8.00 | heavy, blunt | slow |
| [Ragnarok Warblade](#ragnarok-warblade) | 2.00 | lighter cuts | Vibroblade for close combat |
| [Juggernaut Gauntlet](#juggernaut-gauntlet) | 3.00 | firm hit | Kinetic energy melee weapon |
| [Daggerfang Knife](#daggerfang-knife) | 1.00 | lightest cuts | Monofilament blade |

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

With modifier 0, Power goes from 58 at level 31 to 103 at level 41. Five levels is about a third more Power.

<a id="broadsword"></a>
<a id="sword"></a>
<a id="71-sword"></a>

### 4.10 Broadsword

- **Slot:** Melee
- **Role:** Quick melee weapon. Lighter cuts, more swings.
- **Time:** `2.00` s between hits.
- **Level:** 1–20. Level 1: Damage 5, Power 10, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-broadsword-v1.png`
- **Status:** Working.

<a id="hand-axe"></a>
<a id="axe"></a>
<a id="72-axe"></a>

### 4.11 Hand Axe

- **Slot:** Melee
- **Role:** Average melee pace. Solid hit, solid recovery.
- **Time:** `4.00` s between hits.
- **Level:** 1–20. Level 1: Damage 10, Power 10, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-hand-axe-v1.png`
- **Status:** Working.

<a id="cudgel"></a>
<a id="club"></a>
<a id="73-club"></a>

### 4.12 Cudgel

- **Slot:** Melee
- **Role:** Slow melee weapon. Larger hit, longer opening after the swing.
- **Time:** `8.00` s between hits.
- **Level:** 1–20. Level 1: Damage 20, Power 10, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-cudgel-v1.png`
- **Status:** Working.

<a id="ragnarok-warblade"></a>
<a id="74-ragnarok-warblade"></a>

### 4.13 Ragnarok Warblade

- **Slot:** Melee
- **Kind:** Vibroblade for close combat
- **Time:** `2.00` s between hits.
- **Level:** 20–60. Level 20: Damage 16, Power 31, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-ragnarok-warblade-v1.png`
- **Status:** Working.

<a id="juggernaut-gauntlet"></a>
<a id="75-juggernaut-gauntlet"></a>

### 4.14 Juggernaut Gauntlet

- **Slot:** Melee
- **Kind:** Kinetic energy melee weapon
- **Time:** `3.00` s between hits.
- **Level:** 20–60. Level 20: Damage 23, Power 31, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-juggernaut-gauntlet-v1.png`
- **Status:** Working.

<a id="daggerfang-knife"></a>
<a id="76-daggerfang-knife"></a>

### 4.15 Daggerfang Knife

- **Slot:** Melee
- **Kind:** Monofilament blade
- **Time:** `1.00` s between hits.
- **Level:** 10–60. Level 10: Damage 5, Power 17, modifier 0 — [4.5 Melee by level](#melee-by-level).
- **Frequency:** TBD
- **Demo:** `plate-daggerfang-knife-v1.png`
- **Status:** Working.

---

<a id="ranged"></a>

## 5. Ranged

Farther targets over multiple fields. Each gun has its own Time and **Reach**, a circle with its radius in fields — [combat.md](../combat.md#ranged). Later levels follow the [4.1 Level curve](#level-curve). Capacity and Reload for **5.10–5.15** are placeholders.

Each ranged weapon has an **Ammo** type, a **Capacity**, and a **Reload**. The face names that ammo type above the stats and leaves the Ranged label off. Capacity is how many shots the weapon can hold. A new gun starts empty, with **0** loaded shots. The face paints that empty **0** in red. After the loaded shots are spent, the weapon needs a reload from the character’s ammo supply — [9. Ammunition](#ammunition). A character with that gun and matching ammo starts the reload when the character ring is free. The reload ring sits on the character, so production on the neighboring Location can keep running. Reload is the seconds that fill takes, up to Capacity. Capacity and Reload stay the same at every level.

Weapon numbers follow the [4.1 Level curve](#level-curve), [4.3 Weapon config](#weapon-config), [4.2 Hit resolve](#hit-resolve), [4.7 Quality and condition](#quality-and-condition), [4.8 Rarity](#rarity), and [4.9 Drops](#drops) in [4. Melee](#melee).

<a id="ranged-flavor"></a>

### 5.1 Flavor

The baseline keeps weapons comparable. Flavor makes the choice.

A ranged weapon spends its baseline on a pattern: hit size, speed, ammo, capacity, reload, and reach. A small power gap is allowed when the weapon pays for it somewhere else.

Ammo, capacity, and reload make ranged flavor easier to read.

A Remington shotgun and a Franchi over/under can sit near the same level and still differ: shell count, reload break, first-shot weight, spread, and close-range behavior. One can fire longer. The other can hit hard twice, then pause.

Ranged shots still spend the ammo slot when that rule is on — [character.md](character.md#49-ammo). Energy and special ranged guns spend [Energy cartridges](#energy-cartridges). Rusty Spinner and Six-Bang Special spend [.44 Magnum](#44-magnum). Viper Mk-7 and Cyclone SMG spend [9mm](#9mm). Havoc-12 spends [Shotgun shells](#shotgun-shells). Reaper X9 spends [5.56](#556). Stormbreaker LMG spends [7.62](#762). Thunderstrike .50 spends [.50 BMG](#50-bmg). Eclipse Tactical Crossbow spends [Bolts](#bolts). Bows spend [Arrows](#arrows). Bows and the Eclipse crossbow hold Capacity **1**. Crossbow Reload is **8** s. Makeshift Bow and Nyx Compound Bow Reload is **5** s. Capacity and Reload for **5.2–5.9** and **5.16–5.18** sit on those cards. Energy guns **5.10–5.15** use placeholders.

<a id="rusty-spinner"></a>
<a id="81-rusty-spinner"></a>

### 5.2 Rusty Spinner

- **Slot:** Ranged
- **Kind:** Handgun
- **Modifier:** 0
- **Time:** `4.00` s between hits.
- **Reach:** 5 fields
- **Level:** 1–60. Level 1: Damage 10, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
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
- **Time:** `4.00` s between hits.
- **Reach:** 5 fields
- **Level:** 1–60. Level 1: Damage 10, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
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
- **Time:** `3.00` s between hits.
- **Reach:** 5 fields
- **Level:** 1–60. Level 1: Damage 8, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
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
- **Time:** `2.00` s between hits.
- **Reach:** 6 fields
- **Level:** 1–60. Level 1: Damage 5, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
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
- **Time:** `5.00` s between hits.
- **Reach:** 4 fields
- **Level:** 1–60. Level 1: Damage 13, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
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
- **Time:** `8.00` s between hits.
- **Reach:** 10 fields
- **Level:** 1–60. Level 1: Damage 20, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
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
- **Time:** `4.00` s between hits.
- **Reach:** 8 fields
- **Level:** 1–60. Level 1: Damage 10, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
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
- **Time:** `2.00` s between hits.
- **Reach:** 7 fields
- **Level:** 1–60. Level 1: Damage 5, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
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
- **Time:** `8.00` s between hits.
- **Reach:** 10 fields
- **Level:** 1–60. Level 1: Damage 20, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** 10
- **Reload:** 6 s
- **Frequency:** TBD
- **Demo:** `plate-titan-railgun-v1.png`
- **Status:** Named card.

<a id="specter-gauss-rifle"></a>
<a id="810-specter-gauss-rifle"></a>

### 5.11 Specter Gauss Rifle

- **Slot:** Ranged
- **Kind:** Silent precision gauss rifle
- **Modifier:** 0
- **Time:** `4.00` s between hits.
- **Reach:** 8 fields
- **Level:** 1–60. Level 1: Damage 10, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** 10
- **Reload:** 6 s
- **Frequency:** TBD
- **Demo:** `plate-specter-gauss-rifle-v1.png`
- **Status:** Named card.

<a id="nova-plasma-rifle"></a>
<a id="811-nova-plasma-rifle"></a>

### 5.12 Nova Plasma Rifle

- **Slot:** Ranged
- **Kind:** High-energy directed weapon
- **Modifier:** 0
- **Time:** `4.00` s between hits.
- **Reach:** 8 fields
- **Level:** 1–60. Level 1: Damage 10, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** 10
- **Reload:** 6 s
- **Frequency:** TBD
- **Demo:** `plate-nova-plasma-rifle-v1.png`
- **Status:** Named card.

<a id="ion-fang-pistol"></a>
<a id="812-ion-fang-pistol"></a>

### 5.13 Ion Fang Pistol

- **Slot:** Ranged
- **Kind:** Energy sidearm
- **Modifier:** 0
- **Time:** `3.00` s between hits.
- **Reach:** 5 fields
- **Level:** 1–60. Level 1: Damage 8, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** 10
- **Reload:** 6 s
- **Frequency:** TBD
- **Demo:** `plate-ion-fang-pistol-v1.png`
- **Status:** Named card.

<a id="helix-beam-carbine"></a>
<a id="813-helix-beam-carbine"></a>

### 5.14 Helix Beam Carbine

- **Slot:** Ranged
- **Kind:** Focused laser weapon
- **Modifier:** 0
- **Time:** `2.00` s between hits.
- **Reach:** 7 fields
- **Level:** 1–60. Level 1: Damage 5, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** 10
- **Reload:** 6 s
- **Frequency:** TBD
- **Demo:** `plate-helix-beam-carbine-v1.png`
- **Status:** Named card.

<a id="onyx-emp-launcher"></a>
<a id="814-onyx-emp-launcher"></a>

### 5.15 Onyx EMP Launcher

- **Slot:** Ranged
- **Kind:** Electromagnetic pulse launcher
- **Modifier:** 0
- **Time:** `6.00` s between hits.
- **Reach:** 5 fields
- **Level:** 1–60. Level 1: Damage 15, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Energy cartridges](#energy-cartridges)
- **Capacity:** 10
- **Reload:** 6 s
- **Frequency:** TBD
- **Demo:** `plate-onyx-emp-launcher-v1.png`
- **Status:** Named card.

<a id="eclipse-tactical-crossbow"></a>
<a id="815-eclipse-tactical-crossbow"></a>

### 5.16 Eclipse Tactical Crossbow

- **Slot:** Ranged
- **Kind:** Advanced crossbow
- **Modifier:** 0
- **Time:** `8.00` s between hits.
- **Reach:** 7 fields
- **Level:** 1–60. Level 1: Damage 20, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
- **Ammo:** [Bolts](#bolts)
- **Capacity:** 1
- **Reload:** 8 s
- **Frequency:** TBD
- **Demo:** `plate-eclipse-tactical-crossbow-v1.png`
- **Status:** Named card.

<a id="makeshift-bow"></a>
<a id="517-makeshift-bow"></a>

### 5.17 Makeshift Bow

- **Slot:** Ranged
- **Kind:** Makeshift bow
- **Modifier:** 0
- **Time:** `5.00` s between hits.
- **Reach:** 6 fields
- **Level:** 1–60. Level 1: Damage 13, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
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
- **Time:** `5.00` s between hits.
- **Reach:** 8 fields
- **Level:** 1–60. Level 1: Damage 13, Power 10, modifier 0 — [4.1 Level curve](#level-curve).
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

Head protection. A helmet card occupies the **Helmet** slot. Armor value sits on the card. A helmet carries 35% of a full set’s armor — [character.md](character.md#42-helmet).

<a id="armor-curve"></a>

### 11.1 Armor curve

Helmet and body Armor follow [Power](#level-curve), like weapons. A full set is worth exactly the Power of its level, and that halves every hit from an equal.

```
armor(level, modifier, share) = ceil(share * Power(level, modifier))
```

| Piece | Share | Level 1 | Level 20 | Level 60 |
|-------|------:|--------:|---------:|---------:|
| Helmet | 0.35 | 4 | 11 | 109 |
| Body armor | 0.65 | 7 | 20 | 203 |

There is no body armor card yet, so in the demo people only have helmets. Modifier works as on weapons. The card face and the kit compare show Armor, not the modifier.

Armor takes off a share of every hit, so it treats fast and slow weapons alike — [4.2 Hit resolve](#hit-resolve).

<a id="tactical-helmet"></a>

### 11.2 Tactical Helmet

- **Slot:** Helmet
- **Role:** Modern army tactical helmet. Head protection.
- **Level:** 1–60. Modifier 0. Level 1 armor **4** — [11.1 Armor curve](#armor-curve).
- **Availability / Frequency / Source:** TBD
- **Demo:** `plate-tactical-helmet-v1.png`
- **Status:** Working.

<a id="field-helmet"></a>

### 11.3 Field Helmet

- **Slot:** Helmet
- **Role:** Old WWII Stahlhelm. Head protection.
- **Level:** 1–60. Modifier -2. Level 1 armor **4** — [11.1 Armor curve](#armor-curve).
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
- Medkit heal job.
- Rations slot: which Food-group cards it can hold; meal spends slot, colony Food, or both.
- Ammo slot: how personal ammo packs meet the ammo locker.
- Backpack quality steps; extra-tool swap vs live tools; whether +Scavenge adds cards or raises chance; Work Pack extra tools at 40–49.
- Playtest tune for melee times: Broadsword 2 s, Hand Axe 4 s, Cudgel 8 s, Ragnarok Warblade 2 s, Juggernaut Gauntlet 3 s, Daggerfang Knife 1 s.
- Which modifier each weapon gets, inside -5 to +5. Current set uses 0.
- Quality wear rate, repair cost, and how wear changes a fight.
- Rarity tiers, find weights, and the size of the rare bonus.
- Level range per ranged weapon, if some guns should not exist at level 1.
- Drop tables beyond the level 36 ± 5 example.
- How weapon level sits next to character skill level, without both feeding the same curve.
- Playtest tune for Time and Reach per ranged weapon.
- Real Capacity and Reload for **5.10–5.15**.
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
