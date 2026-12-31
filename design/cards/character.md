# Card type: Character

Parent: [overview.md](../overview.md) · Gameplay: [gameplay.md](../gameplay.md)  
Structure: [_structure.md](_structure.md)

---

## Intro

Named people on the mat — RimWorld-shaped. **Scarce.** The player should know each inhabitant; faceless worker/soldier stacks are out.

**Character** is the card type. **Colonist** was an older name for every person; that term is retired.

Characters are the **staffing currency** for production: a Location runs when a living character is **adjacent** (and recipes otherwise satisfied). Place them on the farm → food. Move them to the wall → the farm idles. Wound them → chain suffers. Lose them → a hole in the colony and the story.

**Same card type for everyone.** “Hero / leader” is a **tag** (or the starting character), not a separate species. Other characters are **sibling cards on the board** — never tucked into the leader as retinue.

**Cards in cards:** open a character to see gear slots. An equipped [Item](item.md) sits in that person’s matching slot. Unequipped Items can stay on the mat, in hand, or in a haul stack — [item.md](item.md). A held Item can also drop onto a closed character and equip into the matching empty slot: the Item flies into the character. Dropping onto the open inventory plane equips the same way, and the Item drops into the matching slot. Hold a kit Item over a character whose matching slot is already filled to compare the two cards’ stats. The equipped card is marked (equipped). A missing stat compares as 0 and is colored from that. Dropping onto that filled slot swaps the Items: the Item that was inside slides straight out to the held Item’s start position, and once it is clear of the character or the open slot the held Item drops in. Same-caliber ammo is the exception: if the Ammo slot already holds 1 or 2 packs of that caliber, the drop stacks instead of swapping, up to **3** packs. **Field** and **Pasture** also open and hold up to **9** nested production cards — [location.md](location.md#nested). Other people stay flat on the mat.

Frame: by side and tier ([frames.md](../frames.md#character-sides)); our own people use Friend, portrait window, name on top. The portrait window is wide (about 1.86:1), so portraits are shot for it: **1344×720**, head and shoulders, face centered, a little air above the hair, and a dark blurred background that hints at who they are. Status mark (Leader / wanderer / …) can sit on that band later. Quality uses the same five steps as every other play card — [production.md](../production.md#progression--quality), [gui.md](../gui.md#card-chrome-shared). Live character frames follow character level. Working bands on the **1–60** ladder: **1–12** Crude, **13–24** Plain, **25–36** Good, **37–48** Superior, **49–60** Pristine. The Iron Man quality-ladder gallery faces keep a fixed tier so every frame can still be judged.

Each character has a **level**. The face shows the metal level marker in the top-right corner, overlaying the frame and brushing the card edges. The metal housing wraps a cyan XP ring. The ring fills clockwise from the top as XP moves toward the next level. XP comes from work, and the curve is a working one — [skills.md](../skills.md). The four spawnable test characters pick frame quality from their authored levels. The kit-open mark is a larger 3×3 dot grid on the top-right of the portrait window. Each dot is one kit slot in the same order as the open plane: white when that slot is empty, blue halo when it is filled.

The lower parchment is two rows of weapon-style stats: icon above, number below. Top row: **Health** and **Armor**. Bottom row: **Melee damage**, **Ranged damage**, and **Ranged ammo** while a ranged weapon is equipped. Health is `40 + (Brawns + Health) × 5`. Armor is the sum of armor on every equipped item. Melee and ranged damage come from the equipped weapon in that slot, or 0 when the slot is empty. Ranged ammo shows the gun’s loaded shots as `loaded/capacity`, then the remaining rounds of packs that gun can fire, in parentheses. Packs of another caliber do not count. An empty loaded count or empty pack reserve paints that **0** in red.

---

## Catalog

1. Core  
  1.1 Character  
  1.2 Leader (tag)  
2. Parameters *(every character)*  
  2.1 Skills  
  2.2 Growth  
3. Vitals & combat output *(not parameters)*  
  3.1 HP  
  3.2 Damage  
  3.3 Hunger  
4. Loadout slots *(open character)*  
  4.1 Medkit  
  4.2 Helmet  
  4.3 Rations  
  4.4 Tool  
  4.5 Armor  
  4.6 Backpack  
  4.7 Melee  
  4.8 Ranged  
  4.9 Ammo  

---

## 1. Core

### 1.1 Character

- **Id:** `character.person` (concrete ids per named character later, e.g. `character.maya`). Older `colonist.*` ids are the same type.
- **Role:** Staff adjacent Locations, explore, engineer blueprints, and/or fight; carry Items in personal slots.
- **Rules:**
  - **Placement = job.** On a Location’s **worker seat** (4 orthogonal) → can staff it. Adjacent to an unknown Event / Location → can explore. Next to a Cart / Pickup → can drive it. Elsewhere → guard, idle, or other board roles.
  - **Order to fight, explore, or use a special**; **stay on a worker seat, free to work**, to produce while the clock runs.
  - Personal timed jobs such as attack, reload, healing apply time, and rest recovery show the shared radial overlay on the character picture — [clock.md](../clock.md#timed-job-overlay).
  - **One job at a time:** work, fight, explore, or engineer a plan. Moving them is the assignment.
  - **Explore:** stand adjacent until the timer finishes. Leaving the seat **resets** the timer — [gameplay.md](../gameplay.md#board-verbs).
  - **Ranged** can reach over multiple fields; **melee** is adjacent — [gameplay.md](../gameplay.md#board-verbs).
  - Shared staffing: one character between two buildings may staff both; fragile if wounded/downed.
  - Wounded ≈ half staffing; downed = 0 for production while down.
  - Recovery (MVP): wounded recovers after a **short rest duration** if still on board and not downed — see [gameplay.md](../gameplay.md).
  - Healing cards can restore HP. Each card has **heal value** and **apply time**, and does not rot — [item.md](item.md#11-healing).
- **Status:** Canon.

### 1.2 Leader (tag)

- **Id:** tag on a character (working: starting character is leader)
- **Role:** Player identity / lose anchor; influences **capacity** (how much board you can run); may buff neighbors via adjacency / leadership.
- **Rules:** Losing the **leader** is a **lose** condition (working). Other characters are precious but not automatic game-over unless scenario says so.
- **Status:** Working — exact capacity formula TBD.

---

## 2. Parameters

Ratings on every character — **not** HP/damage. They grow from use and have no cap. Skill gives soft bonuses. Decisions and open questions live in [skills.md](../skills.md).

UI: compact on chrome or open-character panel — [gui.md](../gui.md).

### 2.1 Skills

Six groups with three skills each. **Score = group + skill.**

| Brawns | Reflexes | Survival | Crafting | Brains | Social |
|--------|----------|----------|----------|--------|--------|
| Labor | Movement | Farming | Smithing | Engineering | Leadership |
| Melee | Driving | Animals | Repair | Medicine | Diplomacy |
| Health | Shooting | Scavenging | Tailoring | Electronics | Trading |

**Engineering** finishes blueprints. It is both a **verb** and a **skill**. **Research** is out. What each skill covers: [skills.md](../skills.md#skill-list).

**Defence** was a parameter of its own. Working lean: armor and Movement cover it. Older text that says **Ranged** as a parameter means **Shooting**.

### 2.2 Growth

Work feeds three separate tracks: the skill used, its group, and the character level. Each has its own next goal, and there are no points to hand out — [skills.md](../skills.md#growth). The back of the card shows a progress bar behind every skill and group name, filling from left to right.

---

## 3. Vitals & combat output

Outside the named parameters.

### 3.1 HP

- Current / max pool. Wounded / downed thresholds drive staffing and lose checks.
- Max HP is `40 + (Brawns + Health) × 5`, so everyone has a solid base and points add a little. The closed face prints that pool as **Health**.
- Not a “build” param like Melee; it changes in play.
- Optional later: max HP nudged by traits or gear — not required for MVP.
- Healing cards restore HP by **heal value** after **apply time** — [item.md](item.md#11-healing). Rest recovery stays the current wounded rule until a later call joins the two.

### 3.2 Damage

- How hard an attack hits — **resolved in combat**, not a fixed character param.
- **Primary driver: equipped [Item](item.md)** in the matching weapon slot. Unarmed / improvised = weak baseline. Weapon level and damage live on the card — [item.md](item.md#melee).
- Conflict params **modify** effectiveness (ranged weapon × **Ranged**; melee weapon × **Melee**). Defence + wear reduce incoming damage — they are not the damage stat.
- Quality formulas sit on the shared ladder — [production.md](../production.md#quality-formulas).

### 3.3 Hunger

- Each character has a **hunger bar**. Hunger is personal: one bar per person.
- Vital, like HP. It changes in play. It is not a build param.
- The bar drains while the realtime clock runs. **Pause** stops the drain — [gameplay.md](../gameplay.md#hunger).
- A meal refills that person’s bar by the eaten Food-group card’s **feed value**. Those cards also rot on a timer — [item.md](item.md#10-food). Colony Food-0 remains a lose.
- Carried **Rations** stay the personal food slot — [§4.3 Rations](#43-rations). Whether a meal spends Rations, colony Food, or both is open.
- Drain rate, refill amount, and what a low or empty bar does stay open for playtest.

---

## 4. Loadout slots

Open the character → nine [Item](item.md) slots, 3×3. Empty slots are normal (scarcity). An Item enters a slot when equipped. Dropping a held Item onto the closed character equips it into the matching empty slot: the Item flies into the character. Dropping a held Item onto the open inventory plane equips it into the matching slot: the Item drops into that slot. Hold a kit Item over a character whose matching slot is already filled to compare the two cards’ stats. The equipped card is marked (equipped). A missing stat compares as 0 and is colored from that. Dropping onto that filled slot swaps the Items: the Item that was inside slides straight out to the held Item’s start position, and once it is clear of the character or the open slot the held Item drops in. Same-caliber ammo stacks in the Ammo slot instead of swapping, up to **3** packs. The closed-mat cue is the 3×3 kit-open mark on the portrait: white for an empty slot, blue halo for a filled one. Slot rules live here. Matching Item cards live in [item.md](item.md).

**Gear limit:** a person can equip items of their own level or lower. A held Item above that is refused, and a tooltip names the level it needs.

| | | |
|--|--|--|
| **Medkit** | **Helmet** | **Rations** |
| **Tool** | **Armor** | **Backpack** |
| **Melee** | **Ranged** | **Ammo** |

### 4.1 Medkit

Personal medical slot and kit type. A medkit card fits here. Working heal / stabilize job. Empty is legal. Exact heal numbers TBD.

### 4.2 Helmet

Head slot and kit type, separate from Armor. A helmet card fits here. Head protection and fight / explore identity. Defence split TBD.

### 4.3 Rations

Personal Food slot on the person. Rations is the slot. The resource group is Food. This slot holds carried Food-group cards. Colony Food stays stock. Hunger itself is the per-person bar — [§3.3 Hunger](#33-hunger). Whether a meal spends this slot, colony Food, or both is open.

### 4.4 Tool

One work tool. Soft-links to work skills when staffing matching Locations. Engineering is locked as a skill — [§2.2 Work skills](#22-work-skills-under-revision). Dual-tag tool / weapon rules TBD.

### 4.5 Armor

Body protection. Feeds **Defence** and survival flavor. Helmet stays its own slot.

### 4.6 Backpack

One pack. **Traveling Backpack** adds rations, medkits, and scavenge take. **Work Pack** adds extra tools and is first available at level 20 — [item.md](item.md#backpack).

### 4.7 Melee

Adjacent / close fight. Named melee cards fit this slot — [item.md](item.md#melee).

Combat picks the weapon slot from **range/context** when the character is ordered to strike — no dual-wield menu. Missing the needed weapon → weak improvised or cannot attack that way (tune later).

### 4.8 Ranged

Farther targets over multiple fields. Named ranged cards fit this slot — [item.md](item.md#ranged).

### 4.9 Ammo

Holds ammunition packs for the equipped ranged weapon. The slot stacks up to **3** packs of the same caliber. Dropping a matching pack onto 1 or 2 of that caliber stacks it instead of swapping. A different caliber still swaps the packs already in the slot. If a ranged weapon and matching ammo are equipped, the character starts a reload when the character ring is free. The reload ring sits on the character, so neighboring production can keep running. The reload fills the gun from those packs over the gun’s Reload time. If the Ammo slot is empty, matching adjacent packs can supply that reload. The gun itself holds up to its Capacity in loaded shots and starts empty until that reload — [item.md](item.md#ranged), [item.md](item.md#tables-ranged), [item.md](item.md#12-ammunition).

---

## Notes

### Open

- Skill, growth, and level questions: [skills.md](../skills.md).
- How many characters at start; new arrivals → **hand then place** (working lean) — [gameplay.md](../gameplay.md#hand--staging-working).
- Exact damage formula (Item value × param × quality); ranged reach in fields (lean: multiple fields, not automatically the whole mat).
- Hunger drain rate.
- Whether a meal spends personal Rations, colony Food, or both.
- What a low or empty hunger bar does to staffing, HP, and the Food-0 lose.
- Healing apply: self vs another character; whether apply occupies the person; rest recovery beside healing cards.
- Medkit, Helmet, and Ammo numbers. Backpack families live in [item.md](item.md#backpack).
- Which other Locations take nested cards, and which Item slots they use. Field and Pasture nesting lives in [location.md](location.md#nested).

### Related

- [item.md](item.md) · [location.md](location.md) · [gameplay.md](../gameplay.md) · [blueprints.md](../blueprints.md) · [gui.md](../gui.md)
