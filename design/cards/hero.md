# Card type: Hero

Parent: [overview.md](../overview.md) · Gameplay: [gameplay.md](../gameplay.md)  
Structure: [_structure.md](_structure.md)

---

## Intro

Player identity on the board. Starts in play. Losing the hero is a **lose** condition (working). Influences **capacity** and can buff neighbors.

Not a container for attached soldier stacks — units are separate ([unit.md](unit.md)).

---

## Catalog

1. Core  
  1.1 Player hero  
2. Attributes *(system notes)*  
  2.1 Four attributes  

---

## 1. Core

### 1.1 Player hero

- **Id:** `hero.player`
- **Role:** Starts in play; capacity; optional special; can attack/defend; adjacency buffs.
- **Status:** Template — concrete named heroes / creation flow later.

---

## 2. Attributes

### 2.1 Four attributes

From prior design (`Old/hero-leadership-mechanics/`):

| Attribute | Linked to |
|-----------|-----------|
| **Combat** | Fighting |
| **Survival** | Endure / scavenge / crises |
| **Leadership** | Manage others; capacity |
| **Engineering** | Build / production |

UI: compact numbers on hero chrome — [gui.md](../gui.md).  
**MVP depth TBD:** capacity-only vs all four with small ranges.

---

## Notes

### Open

- Capacity formula; level-up; creation via cards.

### Related

- [unit.md](unit.md) · [item.md](item.md) · [gui.md](../gui.md)
