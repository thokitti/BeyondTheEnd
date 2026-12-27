# Card doc structure

Shared layout for every file under [`design/cards/`](.). Item-tree branch docs such as [consumables.md](consumables.md) and [ammunition.md](ammunition.md), and nested-production docs such as [farming.md](farming.md), use the same catalog and write-up shape.

1. **Title** — `Card type: …` + parent links  
2. **Intro** — what this type is / is not (short)  
3. **Catalog** — numbered hierarchy only:

```
1. Group name
  1.1 Card name
  1.2 Card name
2. Next group
  2.1 Card name
```

4. **Card write-ups** — same numbers as headings (`## 1. Group`, `### 1.1 Card`)  
5. **Notes** — open questions + related links  

Example (filled): [story.md](story.md).

**Playtest:** card write-ups need **name + rules/text**; art fields optional until we leave text-only mode ([gui.md](../gui.md#playtest-art-policy)).
