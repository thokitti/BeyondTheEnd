# Quest map

Parent: [quest_road.md](quest_road.md) · Cards: [player_drive.md](player_drive.md#quest-cards)

Every quest in the game and how they connect. [quest_road.md](quest_road.md) has the rules, and this is the map.

**Status:** First sketch. Only the floor quest and the endings follow from decisions. All other names are suggestions, and "?" is a hole to fill.

**Spoilers:** the map shows the secret ending.

1. [How to read it](#how-to-read-it)
2. [The whole journey](#the-whole-journey)
3. [Prologue: The night](#prologue-the-night)
4. [Chapter 1: The hunger](#chapter-1-the-hunger)
5. [Quest list](#quest-list)
6. [How to change it](#how-to-change-it)

---

## How to read it

```mermaid
flowchart LR
  a[["Station: must be done"]]:::station
  b["Route quest: pick one way"]:::route
  c("Dead end: its own small story"):::dead
  d{{"Something that happens, no quest card"}}:::event
  e(["Ending"]):::ending
  a --> b --> d --> e
  b -.-> c
  classDef station fill:#c8811a,stroke:#5c3a08,color:#fff
  classDef route fill:#2f6f8f,stroke:#123a4d,color:#fff
  classDef dead fill:#6b6b6b,stroke:#333,color:#fff
  classDef event fill:#8a2f2f,stroke:#451313,color:#fff
  classDef ending fill:#3c7a45,stroke:#173d1d,color:#fff
```

The maps are read from the bottom up: the start is at the bottom and the end at the top. A solid arrow leads onward. A dotted arrow is a side trip or a secret.

---

## The whole journey

```mermaid
flowchart BT
  S0[["PROLOGUE: THE NIGHT<br/>A place to sleep"]]:::station
  S1[["CHAPTER 1: THE HUNGER<br/>ends with: food that lasts"]]:::station
  S2[["CHAPTER 2: THE WINTER<br/>ends with: we made it"]]:::station
  S3[["CHAPTER 3: THE CAMP<br/>ends with: safe at last"]]:::station
  C{"CHAPTER 4<br/>Is this enough?"}:::choice

  S0 --> R1a["Hunt"]:::route --> S1
  S0 --> R1b["Empty houses"]:::route --> S1
  S1 --> R2a["Route ?"]:::route --> S2
  S1 --> R2b["Route ?"]:::route --> S2
  S1 --> R2c["Route ?"]:::route --> S2
  S2 --> R3a["Route ?"]:::route --> S3
  S2 --> R3b["Route ?"]:::route --> S3
  S2 --> R3c["Route ?"]:::route --> S3
  S3 --> C

  C -->|Loud Boys| R4a["Last quests ?"]:::route --> E1(["Dominate"]):::ending
  C -->|Neighbors| R4b["Last quests ?"]:::route --> E2(["Rebuild together"]):::ending
  C -->|Meridian| R4c["Last quests ?"]:::route --> E3(["The machine"]):::ending
  C -->|Ashborn| R4d["Last quests ?"]:::route --> E4(["The quiet life"]):::ending
  C -.->|none of them| R4e["Last quests ?"]:::secret -.-> E5(["The ship"]):::secret

  classDef station fill:#c8811a,stroke:#5c3a08,color:#fff
  classDef route fill:#2f6f8f,stroke:#123a4d,color:#fff
  classDef choice fill:#5b3f8c,stroke:#2b1b49,color:#fff
  classDef ending fill:#3c7a45,stroke:#173d1d,color:#fff
  classDef secret fill:#fff,stroke:#3c7a45,color:#3c7a45,stroke-dasharray:5 4
```

An orange box is the station that ends its chapter. The blue boxes below it are the ways to get there.

Dead ends are left out here, and so are the pieces of the ship. They go on the chapter maps.

---

## Prologue: The night

About 15 minutes, one road, no choices.

```mermaid
flowchart BT
  N0{{"It will get dark"}}:::event
  Q1[["Q1 · A place to sleep"]]:::station
  B1["Blueprint: Wood Floor"]:::reward
  F1["The floor stands"]:::reward
  N1{{"The first night. Something moves out there"}}:::event
  X(["Chapter 1"]):::ending
  N0 --> Q1 --> B1 --> F1 --> N1 --> X

  classDef station fill:#c8811a,stroke:#5c3a08,color:#fff
  classDef route fill:#2f6f8f,stroke:#123a4d,color:#fff
  classDef event fill:#8a2f2f,stroke:#451313,color:#fff
  classDef reward fill:#e8dcc0,stroke:#8a7440,color:#222
  classDef ending fill:#3c7a45,stroke:#173d1d,color:#fff
```

---

## Chapter 1: The hunger

```mermaid
flowchart BT
  N2{{"The food is running out"}}:::event
  Q2["Q2 · Hunt: fast, dangerous"]:::route
  Q3["Q3 · Empty houses: safer, uncertain"]:::route
  D1("D1 · Dead end ?"):::dead
  N3{{"Tracks. Something took the meat"}}:::event
  Q4["Q4 · Follow the tracks"]:::route
  Q5["Q5 · Stay and keep watch"]:::route
  N4{{"The first attack"}}:::event
  Q6["Q6 · ?"]:::route
  Q7[["Q7 · Food that lasts"]]:::station
  X(["Chapter 2: The winter"]):::ending

  N2 --> Q2 --> N3
  N2 --> Q3 --> N3
  Q3 -.-> D1
  N3 --> Q4 --> N4
  N3 --> Q5 --> N4
  N4 --> Q6 --> Q7 --> X

  classDef station fill:#c8811a,stroke:#5c3a08,color:#fff
  classDef route fill:#2f6f8f,stroke:#123a4d,color:#fff
  classDef dead fill:#6b6b6b,stroke:#333,color:#fff
  classDef event fill:#8a2f2f,stroke:#451313,color:#fff
  classDef ending fill:#3c7a45,stroke:#173d1d,color:#fff
```

The player does four quests here: one from each pair, then Q6 and Q7. That matches the [numbers](quest_road.md#numbers).

The other chapters get a map each when we reach them.

---

## Quest list

The map shows how quests connect. This list holds what each one is.

| Id | Quest | Kind | Chapter | After | Leads to | Gives | Status |
|----|-------|------|---------|-------|----------|-------|--------|
| **Q1** | A place to sleep | Station | Prologue | Start | The first night | Blueprint: Wood Floor | Agreed. The demo has an older version |
| **Q2** | Hunt | Route | 1 | Q1 | Tracks | ? | Idea |
| **Q3** | Empty houses | Route | 1 | Q1 | Tracks | ? | Idea |
| **Q4** | Follow the tracks | Route | 1 | Q2 or Q3 | First attack | ? | Idea |
| **Q5** | Stay and keep watch | Route | 1 | Q2 or Q3 | First attack | ? | Idea |
| **Q6** | ? | Route | 1 | First attack | Q7 | ? | Hole |
| **Q7** | Food that lasts | Station | 1 | Q6 | The winter | ? | Idea |
| **D1** | ? | Dead end | 1 | Q3 | Nothing | ? | Hole |

**Status** goes from hole, to idea, agreed, written, and in the demo.

---

## How to change it

- `A --> B` is an arrow, and `A -.-> B` is a dotted one.
- Each box has a short id and a text: `Q2["Q2 · Hunt"]`. The part after `:::` is the color.
- Ids never change, even if the name does.
- Change the map and the list together.
