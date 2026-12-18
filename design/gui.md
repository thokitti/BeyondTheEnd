# Menu / HUD / GUI

Parent: [overview.md](overview.md)

Presentation and interface — not board rules (those are [gameplay.md](gameplay.md)).

---

## Feel

- **Tabletop / felt mat** first; HUD supports, doesn’t dominate.
- Avoid busy RTS chrome.
- Frame **color by card type**; subtype icon; short rules text readable at card size.
- Art direction (later): post-apocalyptic, readable; AI art OK as intent only.

### Playtest art policy

**For now we only plan art — we playtest without it.**  
Cards are **text + type chrome** (name, rules, frame/color). No portraits, no story illustrations required to validate adjacency / loop / UI.

- Keep art notes and story image archives as **reference / backlog**, not blockers.
- Intro story can be **text cards / plain screens** until art is scheduled.
- Tech demo juice (flip glow, etc.) is optional polish, not a substitute for missing card art.

Tech demo reference: [`demo/`](../demo/) — 3D mat, pick/drop, flip FX (not final UI).

---

## In-run HUD (MVP intent)

| Element | Shows | Notes |
|---------|--------|------|
| **Stockpile bar** | Food, Scrap, Power Cells | Global bankables only — see Local vs Stockpile in [gameplay.md](gameplay.md) |
| **Round / phase** | Whose step; fight vs production clarity | Make “fight before production” readable |
| **Hero capacity** | How much board you can run | Tied to [cards/hero.md](cards/hero.md) |
| **Alerts** | Blocked recipes, full offtaker, starved chain | Prefer spatial cues on board + light HUD toast |

**Not in HUD:** Local goods (e.g. Raw Power) — shown on/between adjacent cards, not as a global counter.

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

- Top: subtype icon; optional attrs / passives (hero attrs if used).
- Mid: art.
- Bottom: name, short text, activate affordances.
- Distinct **hero** treatment vs other characters.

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
