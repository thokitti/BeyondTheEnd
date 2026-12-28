# Card doc structure

Shared layout for every file under [`design/cards/`](.). Consumables, ammunition, and weapons live in [item.md](item.md). Location cards, including Field, Pasture, crop, and animal cards, live in [location.md](location.md).

Inventory docs:

1. **Title** and parent links  
2. **Intro**  
3. **TOC** with full numbering  
4. **Tables** by category  
5. **Category**, then again for each next category:  
   - Intro and necessary descriptions and instructions  
   - A numbered segment for each item in that category  
6. **Notes**

Headings and TOC entries use the same numbers (`## 4. Melee`, `### 4.10 Broadsword`).

Other card docs keep a numbered catalog when they have no card table:

```
1. Group name
  1.1 Card name
  1.2 Card name
2. Next group
  2.1 Card name
```

Write-ups then use the same numbers as headings (`## 1. Group`, `### 1.1 Card`).

Example (filled): [story.md](story.md).

**Playtest:** card write-ups need **name + rules/text**; art fields optional until we leave text-only mode ([gui.md](../gui.md#playtest-art-policy)).
