# Quest map

Parent: [quest_road.md](quest_road.md) · Cards: [player_drive.md](player_drive.md#quest-cards) · Food: [farming.md](farming.md)

Every quest in the game and how they connect. [quest_road.md](quest_road.md) has the rules, and this is the map.

**Status:** Every box is filled, and **almost all of them are placeholders**: suggestions to change, swap, or throw out. What is agreed says so in its table.

**Spoilers:** the map shows the secret ending.

1. [How to read it](#how-to-read-it)
2. [The whole journey](#the-whole-journey)
3. [Prologue: The night](#prologue-the-night)
4. [Chapter 1: The hunger](#chapter-1-the-hunger)
5. [Chapter 2: A future here?](#chapter-2-a-future-here)
6. [Chapter 3: Good or evil?](#chapter-3-good-or-evil)
7. [Chapter 4: Is this enough?](#chapter-4-is-this-enough)
8. [Count](#count)
9. [How to change it](#how-to-change-it)

---

## How to read it

```mermaid
flowchart LR
  a[["Must be done"]]:::station
  b["Route: pick one way"]:::route
  c("Dead end: its own small story"):::dead
  d{{"Something happens, no quest card"}}:::event
  f("Dead end with a piece of the ship"):::piece
  e(["Ending"]):::ending

  a --> b --> d --> e
  b -.-> c
  b -.-> f

  classDef station fill:#c8811a,stroke:#5c3a08,color:#fff
  classDef route fill:#2f6f8f,stroke:#123a4d,color:#fff
  classDef dead fill:#6b6b6b,stroke:#333,color:#fff
  classDef event fill:#8a2f2f,stroke:#451313,color:#fff
  classDef piece fill:#6b6b6b,stroke:#7fe08f,color:#fff,stroke-width:3px,stroke-dasharray:5 4
  classDef ending fill:#3c7a45,stroke:#173d1d,color:#fff
```

The maps are read from the bottom up: the start is at the bottom and the end at the top. A solid arrow leads onward. A dotted arrow is a side trip or a secret. 🌾 marks the visits to the farm.

---

## The whole journey

```mermaid
flowchart BT
  S0[["PROLOGUE: THE NIGHT<br/>A place to sleep"]]:::station
  R1a["Hunt"]:::route
  R1b["Empty houses"]:::route
  S1[["CHAPTER 1: THE HUNGER<br/>ends with: 🌾 the first field"]]:::station
  R2a["Fix the old mill"]:::route
  R2b["Borrow from Meridian"]:::route
  R2c["Take it from the Loud Boys"]:::route
  S2[["CHAPTER 2: A FUTURE HERE?<br/>ends with: 🌾 it runs by itself"]]:::station
  R3a["Meridian’s machine"]:::route
  R3b["Share with the neighbors"]:::route
  R3c["Ride with the Loud Boys"]:::route
  S3[["CHAPTER 3: GOOD OR EVIL?<br/>ends with: safe at last"]]:::station
  C{"CHAPTER 4<br/>🌾 The harvest feast<br/>Is this enough?"}:::choice
  E1(["Dominate"]):::ending
  E2(["Rebuild together"]):::ending
  E3(["The machine"]):::ending
  E4(["The quiet life"]):::ending
  E5["The ship"]:::secret

  S0 --> R1a & R1b --> S1
  S1 --> R2a & R2b & R2c --> S2
  S2 --> R3a & R3b & R3c --> S3
  S3 --> C
  C -->|Loud Boys| E1
  C -->|Neighbors| E2
  C -->|Meridian| E3
  C -->|Ashborn| E4
  C -.->|none of them| E5

  classDef station fill:#c8811a,stroke:#5c3a08,color:#fff
  classDef route fill:#2f6f8f,stroke:#123a4d,color:#fff
  classDef choice fill:#5b3f8c,stroke:#2b1b49,color:#fff
  classDef ending fill:#3c7a45,stroke:#173d1d,color:#fff
  classDef secret fill:#fff,stroke:#3c7a45,color:#2c6a35,stroke-dasharray:5 4
```

An orange box is the station that ends its chapter. The blue boxes below it are some of the ways to get there.

**Food is the thread.** Each chapter ends or begins at the farm, and the question grows: *can I grow it, does it run by itself, can it feed everyone, is that enough?*

---

## Prologue: The night

One colony day, about 24 minutes. One road, no choices.

```mermaid
flowchart BT
  N0{{"Alone on the green patch. It will get dark"}}:::event
  Q1[["Q1 · A place to sleep"]]:::station
  B1["Blueprint: Wood Floor"]:::reward
  F1["The floor stands"]:::reward
  N1{{"Night. Something moves out there"}}:::event
  Q8[["Q8 · Something to hold"]]:::station
  N5{{"The first fight"}}:::event
  G1["🌾 A few seeds in its pocket"]:::reward
  N6{{"Sunrise"}}:::event
  X(["Chapter 1"]):::ending

  N0 --> Q1 --> B1 --> F1 --> N1 --> Q8 --> N5 --> G1 --> N6 --> X

  classDef event fill:#8a2f2f,stroke:#451313,color:#fff
  classDef station fill:#c8811a,stroke:#5c3a08,color:#fff
  classDef reward fill:#e8dcc0,stroke:#8a7440,color:#222
  classDef ending fill:#3c7a45,stroke:#173d1d,color:#fff
```

| Id | Quest | Kind | What it is | Gives | Status |
|----|-------|------|------------|-------|--------|
| **Q1** | A place to sleep | Station | Find wood and build before dark | Blueprint: Wood Floor | Agreed. The demo has an older version |
| **Q8** | Something to hold | Station | Find a weapon and equip it, before whatever is out there comes closer | A weapon | Agreed. The name is a suggestion |

The seeds have no use yet. They are the question that chapter 1 answers.

---

## Chapter 1: The hunger

Four quests played, six made.

```mermaid
flowchart BT
  N2{{"The food is running out"}}:::event
  Q2["Q2 · Hunt"]:::route
  Q3["Q3 · Empty houses"]:::route
  D1("D1 · A truck for sale, cheap"):::dead
  N3{{"Tracks. Something took the meat"}}:::event
  Q4["Q4 · Follow the tracks"]:::route
  Q5["Q5 · Stay and keep watch"]:::route
  N4{{"It is a person"}}:::event
  Q6[["Q6 · The first companion"]]:::station
  N7{{"The neighbors come by. Good or bad?"}}:::event
  Q7[["Q7 · 🌾 The first field"]]:::station
  X(["Chapter 2"]):::ending

  N2 --> Q2 & Q3 --> N3
  Q3 -.-> D1
  N3 --> Q4 & Q5 --> N4
  N4 --> Q6 --> N7 --> Q7 --> X

  classDef event fill:#8a2f2f,stroke:#451313,color:#fff
  classDef route fill:#2f6f8f,stroke:#123a4d,color:#fff
  classDef dead fill:#6b6b6b,stroke:#333,color:#fff
  classDef station fill:#c8811a,stroke:#5c3a08,color:#fff
  classDef ending fill:#3c7a45,stroke:#173d1d,color:#fff
```

| Id | Quest | Kind | What it is | Gives | Status |
|----|-------|------|------------|-------|--------|
| **Q2** | Hunt | Route | Fast and dangerous. Something else is hunting here too | Meat, and hide | Placeholder |
| **Q3** | Empty houses | Route | Safer, but nobody knows what is inside. Some families are still at the table | Food and odd things | Placeholder |
| **Q4** | Follow the tracks | Route | Go out and find the thief before they come back | Meets them on their ground | Placeholder |
| **Q5** | Stay and keep watch | Route | Put out meat as bait, and wait in the dark | Meets them at home | Placeholder |
| **Q6** | The first companion | Station | The thief was starving. **Feed them or chase them off.** Chased off, they come back later, hurt, and ask once more | The first companion. Calder is the suggestion | Agreed that one comes. The rest is a placeholder |
| **Q7** | The first field | Station | Two people, a few seeds, and one question: will anything grow? | Field and Potatoes | Placeholder |
| **D1** | A truck for sale, cheap | Dead end | A friendly man sells the same truck to everyone | A good laugh, and a wheel | Placeholder |

---

## Chapter 2: A future here?

Six quests played, ten made.

```mermaid
flowchart BT
  N8{{"More people. Potatoes are not enough"}}:::event
  Q9[["Q9 · 🌾 The smell of bread"]]:::station
  Q10["Q10 · The old mill"]:::route
  Q11["Q11 · Sign here, please"]:::route
  Q12["Q12 · The Loud Boys have one"]:::route
  D2("D2 · The tablecloth"):::piece
  Q13[["Q13 · 🌾 The first bread"]]:::station
  N9{{"Word gets around"}}:::event
  Q14["Q14 · The map in the flour sack"]:::route
  Q15["Q15 · Bread for the neighbors"]:::route
  Q16["Q16 · Visitors who say nothing"]:::route
  D3("D3 · Something big"):::piece
  Q17[["Q17 · Half of everything"]]:::station
  Q18[["Q18 · 🌾 Three days without hands"]]:::station
  X(["Chapter 3"]):::ending

  N8 --> Q9 --> Q10 & Q11 & Q12 --> Q13
  Q12 -.-> D2
  Q13 --> N9 --> Q14 & Q15 & Q16 --> Q17
  Q15 -.-> D3
  Q17 --> Q18 --> X

  classDef event fill:#8a2f2f,stroke:#451313,color:#fff
  classDef station fill:#c8811a,stroke:#5c3a08,color:#fff
  classDef route fill:#2f6f8f,stroke:#123a4d,color:#fff
  classDef piece fill:#6b6b6b,stroke:#7fe08f,color:#fff,stroke-width:3px,stroke-dasharray:5 4
  classDef ending fill:#3c7a45,stroke:#173d1d,color:#fff
```

| Id | Quest | Kind | What it is | Gives | Status |
|----|-------|------|------------|-------|--------|
| **Q9** | The smell of bread | Station | A baker who has not baked for twenty years asks for one thing: a mill | The baker, and Blueprint: Bakery | Placeholder |
| **Q10** | The old mill | Route | Do it alone. Find the ruin, clear it, and carry the stones home | Mill, owed to nobody | Placeholder |
| **Q11** | Sign here, please | Route | Meridian lends out a new mill, with a contract of forty pages | Mill at once, and a debt to Meridian | Placeholder |
| **Q12** | The Loud Boys have one | Route | They use the millstone as a dance floor. Fight, trick, or flatter them | Mill, and they remember it | Placeholder |
| **Q13** | The first bread | Station | Run the chain from grain to bread, and share the first one | Grain, and the camp becomes known | Placeholder |
| **Q14** | The map in the flour sack | Route | A treasure hunt, far out | Strange loot, and a new location | Placeholder |
| **Q15** | Bread for the neighbors | Route | A cart, a bad road, and someone waiting in the ditch | Trust from a neighbor camp | Placeholder |
| **Q16** | Visitors who say nothing | Route | The Ashborn stand at the edge of the field for a whole day. What do they want? | Trust from the Ashborn, and Goats | Placeholder |
| **Q17** | Half of everything | Station | The Loud Boys want half, but cannot agree on what half is. **Pay, fight, or do the math for them** | Peace, fear, or a new enemy | Placeholder |
| **Q18** | Three days without hands | Station | Nobody moves any food for three days, and the camp must still eat | Blueprint: Pasture, and time for bigger things | Placeholder |
| **D2** | The tablecloth | Dead end, piece | A party with the Loud Boys. Their tablecloth is an old navy chart | A hangover | Placeholder |
| **D3** | Something big | Dead end, piece | An old welder tells of a ship built inside a mountain. Nobody believes them | A good worker | Placeholder |

---

## Chapter 3: Good or evil?

Eight quests played, sixteen made.

```mermaid
flowchart BT
  N10{{"Twenty people. The food is short again"}}:::event
  Q19[["Q19 · 🌾 Too many mouths"]]:::station
  Q20["Q20 · The machine that plants"]:::route
  Q21["Q21 · The small print"]:::route
  Q22["Q22 · One table, two camps"]:::route
  Q23["Q23 · Their bad year"]:::route
  Q24["Q24 · Ride along"]:::route
  Q25["Q25 · The empty barn"]:::route
  D4("D4 · The part that fits nothing"):::piece
  Q26[["Q26 · This should not exist"]]:::station
  Q27["Q27 · Show Meridian"]:::route
  Q28["Q28 · Where it came from"]:::route
  Q29["Q29 · Bury it"]:::route
  Q30["Q30 · The night walk"]:::route
  Q31["Q31 · Tell nobody"]:::route
  Q32["Q32 · Someone talked"]:::route
  D5("D5 · Why they guard it"):::piece
  D6("D6 · A knock from the vault"):::dead
  Q33[["Q33 · Everyone at the gate"]]:::station
  Q34[["Q34 · Safe at last"]]:::station
  X(["Chapter 4"]):::ending

  N10 --> Q19
  Q19 --> Q20 --> Q21 --> Q26
  Q19 --> Q22 --> Q23 --> Q26
  Q19 --> Q24 --> Q25 --> Q26
  Q21 -.-> D4
  Q26 --> Q27 --> Q28 --> Q33
  Q26 --> Q29 --> Q30 --> Q33
  Q26 --> Q31 --> Q32 --> Q33
  Q30 -.-> D5
  Q32 -.-> D6
  Q33 --> Q34 --> X

  classDef event fill:#8a2f2f,stroke:#451313,color:#fff
  classDef station fill:#c8811a,stroke:#5c3a08,color:#fff
  classDef route fill:#2f6f8f,stroke:#123a4d,color:#fff
  classDef piece fill:#6b6b6b,stroke:#7fe08f,color:#fff,stroke-width:3px,stroke-dasharray:5 4
  classDef dead fill:#6b6b6b,stroke:#333,color:#fff
  classDef ending fill:#3c7a45,stroke:#173d1d,color:#fff
```

| Id | Quest | Kind | What it is | Gives | Status |
|----|-------|------|------------|-------|--------|
| **Q19** | Too many mouths | Station | Count the stores. They last nine days. **What now: a machine, a friend, or a raid?** | Sets the route | Placeholder |
| **Q20** | The machine that plants | Route | Meridian’s machine works the fields at night | Much more food, fast | Placeholder |
| **Q21** | The small print | Route | The machine has started to decide what is grown, and for whom | Future tech, or freedom from the contract | Placeholder |
| **Q22** | One table, two camps | Route | Join the food with a neighbor camp | Shared fields, shared trouble | Placeholder |
| **Q23** | Their bad year | Route | Now they are the hungry ones. Keep the promise or not? | A friend for life, or a full store | Placeholder |
| **Q24** | Ride along | Route | The Loud Boys know a barn that is full | A lot of food, tonight | Placeholder |
| **Q25** | The empty barn | Route | The player sees who lived from what was taken. **Give it back, or look away** | A conscience, or a reputation | Placeholder |
| **Q26** | This should not exist | Station | Someone digs up a thing that is far too advanced. It is warm | Future tech, and Strange seeds | Placeholder |
| **Q27** | Show Meridian | Route | They know exactly what it is, and pretend not to | Trust from Meridian | Placeholder |
| **Q28** | Where it came from | Route | Follow the serial number to a place that is on no map | A far location | Placeholder |
| **Q29** | Bury it | Route | The Ashborn ask for it to go back into the ground | Trust from the Ashborn | Placeholder |
| **Q30** | The night walk | Route | Walk with them to where they bury such things | A look at what they guard | Placeholder |
| **Q31** | Tell nobody | Route | Keep it, use it, and hope | The thing itself | Placeholder |
| **Q32** | Someone talked | Route | One of the camp’s own people sold the secret. Who, and why? | A hard choice about a friend | Placeholder |
| **Q33** | Everyone at the gate | Station | All of them come for it at once. **Fight, bargain, or set them against each other** | Shows who trusts the player | Placeholder |
| **Q34** | Safe at last | Station | Mend the camp, bury or bless, and see that it stands | The camp is safe | Placeholder |
| **D4** | The part that fits nothing | Dead end, piece | Meridian has a reactor part that belongs to none of their machines | A strange part on a shelf | Placeholder |
| **D5** | Why they guard it | Dead end, piece | An Ashborn elder knew the old woman by the stove | A name, and a warning | Placeholder |
| **D6** | A knock from the vault | Dead end | The food in the vault has run out. They are at the door. **Let them in?** | Odd new people, or silence | Placeholder |

---

## Chapter 4: Is this enough?

Five quests played, twenty-one made: the feast, and four for each ending.

```mermaid
flowchart BT
  Q35[["Q35 · 🌾 The harvest feast"]]:::station
  C{"Is this enough?"}:::choice
  Q36["Q36 · Take the crown"]:::route
  Q37["Q37 · One flag"]:::route
  Q38["Q38 · Everyone pays"]:::route
  Q39["Q39 · The last free camp"]:::route
  E1(["Dominate"]):::ending
  Q40["Q40 · Invite them all"]:::route
  Q41["Q41 · Old grudges"]:::route
  Q42["Q42 · The road between us"]:::route
  Q43["Q43 · One town"]:::route
  E2(["Rebuild together"]):::ending
  Q44["Q44 · Wake it up"]:::route
  Q45["Q45 · It is hungry too"]:::route
  Q46["Q46 · Its first order"]:::route
  Q47["Q47 · The lights come on"]:::route
  E3(["The machine"]):::ending
  Q48["Q48 · Give it away"]:::route
  Q49["Q49 · Those who want to leave"]:::route
  Q50["Q50 · Bury the last machine"]:::route
  Q51["Q51 · A quiet evening"]:::route
  E4(["The quiet life"]):::ending
  Q52["Q52 · The old woman’s door"]:::secret
  Q53["Q53 · What they built"]:::secret
  Q54["Q54 · A hundred beds"]:::secret
  Q55["Q55 · Open water"]:::secret
  E5["The ship"]:::secret

  Q35 --> C
  C -->|Loud Boys| Q36 --> Q37 --> Q38 --> Q39 --> E1
  C -->|Neighbors| Q40 --> Q41 --> Q42 --> Q43 --> E2
  C -->|Meridian| Q44 --> Q45 --> Q46 --> Q47 --> E3
  C -->|Ashborn| Q48 --> Q49 --> Q50 --> Q51 --> E4
  C -.->|none of them| Q52 -.-> Q53 -.-> Q54 -.-> Q55 -.-> E5

  classDef station fill:#c8811a,stroke:#5c3a08,color:#fff
  classDef choice fill:#5b3f8c,stroke:#2b1b49,color:#fff
  classDef route fill:#2f6f8f,stroke:#123a4d,color:#fff
  classDef ending fill:#3c7a45,stroke:#173d1d,color:#fff
  classDef secret fill:#fff,stroke:#3c7a45,color:#2c6a35,stroke-dasharray:5 4
```

| Id | Quest | Kind | What it is | Gives | Status |
|----|-------|------|------------|-------|--------|
| **Q35** | The harvest feast | Station | Everyone is full, for the first time in twenty years. Someone asks: *is this enough?* | The offers, and the last choice | Placeholder |
| **Q36** | Take the crown | Dominate | Beat the woman with the crown of forks, or make her bow | The Loud Boys | Placeholder |
| **Q37** | One flag | Dominate | Every camp gets a visit | Fear | Placeholder |
| **Q38** | Everyone pays | Dominate | Now the player decides what half means | More than can be eaten | Placeholder |
| **Q39** | The last free camp | Dominate | One camp says no. It is the one that helped first | The ending | Placeholder |
| **Q40** | Invite them all | Rebuild together | Get every camp to one table | The first meeting | Placeholder |
| **Q41** | Old grudges | Rebuild together | Two camps will not sit beside each other, for a good reason | Peace, or one chair less | Placeholder |
| **Q42** | The road between us | Rebuild together | Build a road everyone uses, and everyone guards | Trade that runs by itself | Placeholder |
| **Q43** | One town | Rebuild together | Pull down the fence | The ending | Placeholder |
| **Q44** | Wake it up | The machine | Meridian has found the old AI, and needs someone who can build | It says hello, by name | Placeholder |
| **Q45** | It is hungry too | The machine | It needs more power than the whole camp makes | Light in every window | Placeholder |
| **Q46** | Its first order | The machine | It is right. It is always right. **Obey?** | Nobody is cold or hungry | Placeholder |
| **Q47** | The lights come on | The machine | They can be seen from very far away | The ending | Placeholder |
| **Q48** | Give it away | The quiet life | The future tech goes, and the camp must do without | Trust, and silence | Placeholder |
| **Q49** | Those who want to leave | The quiet life | Not everyone wants to live simply. Let them go? | A smaller, calmer camp | Placeholder |
| **Q50** | Bury the last machine | The quiet life | It was the one that helped the most | The Ashborn stay close | Placeholder |
| **Q51** | A quiet evening | The quiet life | Nothing happens, and that is the point | The ending | Placeholder |
| **Q52** | The old woman’s door | The ship | The player has stood here before. This time they have everything they need | The door opens | Placeholder |
| **Q53** | What they built | The ship | Nearly finished, and waiting for twenty years | The tool chest of the old world | Placeholder |
| **Q54** | A hundred beds | The ship | Who comes along? Every friend made on the way matters now | A crew | Placeholder |
| **Q55** | Open water | The ship | We cannot save the world from here | The true ending, never named so | Placeholder |

Q52 to Q55 show no sign of a secret ending on the card. They look like any other quest — [quest_road.md](quest_road.md#the-ship).

---

## Count

| Part | Played in a run | Made | Dead ends |
|------|-----------------|------|-----------|
| Prologue | 2 | 2 | 0 |
| 1. The hunger | 4 | 6 | 1 |
| 2. A future here? | 6 | 10 | 2 |
| 3. Good or evil? | 8 | 16 | 3 |
| 4. Is this enough? | 5 | 21 | 0 |
| **Total** | **25** | **55** | **6** |

It fits the [numbers](quest_road.md#numbers). For a first version, the prologue and chapter 1 are eight quests and one dead end.

---

## How to change it

- `A --> B` is an arrow, and `A -.-> B` is a dotted one.
- Each box has a short id and a text: `Q2["Q2 · Hunt"]`. The part after `:::` is the color.
- Ids never change, even if the name does, and a deleted id is not used again.
- Change the map and the table below it together.

**Status** goes from placeholder, to agreed, written, and in the demo.
