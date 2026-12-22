# Menu / HUD / GUI

Parent: [overview.md](overview.md)

Presentation and interface — not board rules (those are [gameplay.md](gameplay.md)).

---

## Feel

- **Tabletop / felt mat** first; HUD supports, doesn’t dominate.
- Avoid busy RTS chrome.
- **Name on top.** Frame **shape / material by card type**; subtype icon; short rules text readable at card size. Every play card shows one **quality**: Crude, Plain, Good, Superior, or Pristine.
- Art direction (later): post-apocalyptic, readable; AI art OK as intent only.

### Playtest art policy

**For now we only plan art — we playtest without it.**  
Cards are **text + type chrome** (name on top, rules, type frame). No portraits, no story illustrations required to validate adjacency / loop / UI.

- Keep art notes and story image archives as **reference / backlog**, not blockers.
- Intro story can be **text cards / plain screens** until art is scheduled.
- Tech demo juice (flip glow, etc.) is optional polish, not a substitute for missing card art.

Tech demo reference: [`demo/`](../demo/) — 3D mat, pick/drop, flip FX (not final UI).

---

## In-run HUD (MVP intent)

| Element | Shows | Notes |
|---------|--------|------|
| **Stockpile bar** | Food, Metal, Fabric, Power Cells totals | Optional read of bulk cards in stacks + storage — [logistics.md](logistics.md) |
| **Hand / staging** | Unplaced cards (cap ~3–5) | Scarce blueprints, new colonists, spare Items, finished Locations — [gameplay.md](gameplay.md#hand--staging-working) |
| **Round / phase** | Whose step; fight vs production clarity | Make “fight before production” readable |
| **Leader capacity** | How much board you can run | Tied to leader [colonist](cards/colonist.md) |
| **Alerts** | Blocked recipes, full output stack, full storage, starved chain, fridge unpowered | Prefer spatial cues on board + light HUD toast |

**Not in HUD:** Local goods (e.g. Raw Power) — shown on/between adjacent cards, not as a global counter.  
**Board seats:** show **4** worker seats and **8** resource seats on producing Locations. Stacks of **1–5** must be countable. Open storage like an open colonist.
**Open:** Schematics tray separate from hand; neighbor standing UI.

---

## Menus

### Main menu (browser)

Web build: **no Exit**. Closing the tab/window is how you leave; an Exit button that tries to `window.close()` is unreliable and feels broken.

| Entry | Behavior |
|-------|----------|
| **New game** | Start a run → [intro story](cards/story.md) (unless skipped) → board |
| **Continue** | Resume last save if one exists; hidden or disabled when none |
| **Settings** | Audio, skip-intro toggle, etc. (minimal MVP) |
| **Credits** | Optional later |

**Demo status:** Main menu is live in [`demo/`](../demo/) (New game / Continue / Settings, no Exit). **New game** runs the **10 intro story cards** (massive A3-portrait card: heading + landscape image + text; click slides to next), then the mat. Settings **Skip intro** bypasses to the board. Continue stays disabled until a JSON save exists (`savedAt` shown when present). Escape from intro or board **Menu** returns to main menu.

**Not on web main menu:** Exit / Quit.

If we ever ship a desktop wrap (Electron/Tauri), Quit can appear there only — still omit on pure browser.

### Other screens

| Screen | Purpose | Status |
|--------|---------|--------|
| **Intro story** | 10 story cards before first board ([cards/story.md](cards/story.md)) | Skip option open |
| Pause | Resume / abandon run (back to main) | Minimal |
| End screen | Win/lose summary | Tie to [gameplay.md](gameplay.md#win--lose-first-scenario-working) |

Faction / scenario pick on New game: deferred for MVP (one default scenario).

---

## Saves (early / solo + testers)

Audience for now: **you + early testers** — keep it simple, not cloud accounts.

| Decision | Working choice |
|----------|----------------|
| Format | **JSON** document of logical run state (not Three.js meshes) |
| Persistence | **Browser-local** (`localStorage` is fine while small; move to IndexedDB if size bites) — survives refresh/close tab on that browser/origin |
| Slots | Start with **one primary slot** for Continue; may keep a short list later |
| Timestamps | Every save records **`savedAt`** (ISO-8601 UTC) and show it on Continue / load UI |
| Version | Include **`schemaVersion`** so we can migrate later |
| Write timing | At least **end of round** + when pausing / leaving the run |

**Envelope shape (intent):**

```json
{
  "schemaVersion": 1,
  "savedAt": "2026-12-18T10:44:00.000Z",
  "run": { }
}
```

`run` holds board, stockpile, round, intro flags, etc. (filled out when we implement).

**Out of scope for now:** accounts, cloud sync, encrypted saves. Optional later: “Download JSON” for backup between machines.

**New game** with an existing slot: confirm overwrite. **Continue**: disabled/hidden if no valid JSON; label can show `savedAt`.

---

## Card chrome (shared)

### Face aspect (game-wide)

**Portrait 3:4** — width ÷ height = **0.75**.

| Surface | Must match |
|---------|------------|
| Frame / face art | e.g. **768×1024** (or any 3:4 export) |
| DOM cards | `aspect-ratio: 3 / 4` |
| 3D mat mesh | e.g. **1.5 × 2.0** world units (thickness separate) |
| Canvas paint | Same 3:4 buffer; 1:1 UV, no stretch. Board texture is painted at **2×** design pixels (layout still measured on 768×1024). |

Frame chrome is the source of truth. Character / Item / Event / Location / Blueprint mat cards share this ratio; only chrome and inner layout differ. Intro story “A3” layouts are an exception (not mat cards).

**New mat frame (working):**

- **Name on top** — the band a stack still shows.
- Type reads from **frame character** (shape, rails, material), not from color. Per-type notes: [overview.md](overview.md#card-types-mvp).
- **Quality** uses the same five steps on every play card. The mark has to read even when cards are stacked. Color and icon stay loose pieces on the shared frame.
- Mid: art.
- Lower face: short text, activate affordances, type-specific readouts.
- Distinct **leader** treatment vs other Characters; **open Character** loadout: 1 melee + 1 ranged + 2 tools + 4 wear (cards in cards).
- **Open storage** (Granary, locker, fridge): cards inside, fill count, fridge power state.

Location demo faces now use the dark-iron Location frame: name on the top band, art in the middle window, rules on the lower parchment.

### Location faces (runtime assembly)

Cards are **data + layers**, not baked per-variant art:

| Layer | Source |
|-------|--------|
| Frame | Dark-iron Location chrome (`demo/public/art/frame/frame-dark-iron-location-v1-keyed.png`) |
| Plate | Per Location art |
| Icons | Shared Food / Metal / Fabric / Cells / `?` |
| Rules | Recipe data (Always + chance % on OUT) |

**Layout:** if the recipe spends inputs → centered input chips | solid **➜** | outputs; if free (no inputs) → **outputs only** (no blank slot, no arrow). Face budget **3 icons total**. Independent **chance** outs collapse to one dotted **?** chip; full `%` list is in the tooltip. No Never row — absence from OUT is enough.

**Frame regions (separate boxes, not one scroll stack):**

| Region | Content |
|--------|---------|
| Art window | Plate only (`FRAME_ART_BOX`) |
| Name rail | Card title on the **top** band (`FRAME_NAME_BOX`) — no tooltip |
| Theme band | Flavour text (`FRAME_THEME_BOX`) — upper parchment |
| Icon band | Recipe chips + arrow (`FRAME_IO_BOX`) — fixed Y on every card |

Pixel boxes live in `demo/src/locationData.ts` and drive both DOM % layout and canvas paint.

**Type on Location faces:** **Bebas Neue** (name rail) + **Titillium Web** (theme / labels / badges), self-hosted OFL under `demo/public/fonts/` (source zip also in repo `fonts/`). Ink tokens: `CARD_INK` / `--card-ink-*` — near-black on parchment for mat contrast.

**Tooltips / hot zones:** productive only — IN empty, Always/chance icons. Not on the name. Board paints the same face to a canvas texture (no 3D hot zones yet).

Per-type notes in [cards/](cards/).

---

## Interaction cues (prototype → game)

- Lift / drag / drop on mat ([`demo/`](../demo/)).
- Flip / reveal FX as juice — not required for rules.
- Hold-up glow/sparkle = juice only unless we later tie to “activated” or “powered.”

---

## Open

- Exact layout wireframes.
- How Local links are visualized (beam, icon, edge highlight).
- Mobile/touch later; mouse/browser first.

---

## Related

- [gameplay.md](gameplay.md) — what the HUD must communicate
- [overview.md](overview.md) — index
