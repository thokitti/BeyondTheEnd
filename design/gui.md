# Menu / HUD / GUI

Parent: [overview.md](overview.md)

Presentation and interface — not board rules (those are [gameplay.md](gameplay.md)).

---

## Feel

- **Cards on living ground** first; HUD supports, doesn’t dominate. The ground is a real place seen from above — [terrain.md](terrain.md).
- Avoid busy RTS chrome.
- **Name on top.** Shared mat frame; type currently reads from painted body color; short rules text readable at card size. Every play card shows one **quality**: Crude, Plain, Good, Superior, or Pristine.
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
| **Stockpile bar** | Food, Meat, Wood, Plank, Iron ore, Iron bar, Fabric, Power Cells totals | Optional read of bulk cards in stacks + storage. **Food** is the resource-group total. Food-group cards still need feed value and remaining rot readable on the card — [cards/item.md](cards/item.md#10-food) |
| **Hand / staging** | Unplaced cards (cap ~3–5) | Scarce blueprints, new characters, spare Items, finished Locations — [gameplay.md](gameplay.md#hand--staging-working) |
| **Clock / pause** | Play / pause; **Day 1 Hour 1** on a 24-hour day; **Space** toggles | Make jobs, wounds, and stalled chains readable while time runs. 1 real minute = 1 colony hour. Timed jobs carry the shared radial overlay on the card picture — [clock.md](clock.md) |
| **Leader capacity** | How much board you can run | Tied to leader [character](cards/character.md) |
| **Alerts** | Blocked recipes, full output stack, full storage, starved chain, fridge unpowered, low hunger | Prefer spatial cues on board + light HUD toast. A blocked Location work ring stays on the picture, turns red, holds time, and names the problem on hover — [clock.md](clock.md#timed-job-overlay) |

**Not in HUD:** Local goods (e.g. Raw Power) — shown on/between adjacent cards, not as a global counter.  
**Board seats:** show **4** worker seats and **8** resource seats on producing Locations. Stacks of **1–6** must be countable. Open storage like an open character. Open **Field** and **Pasture** to see up to **9** nested crop or animal cards — [cards/location.md](cards/location.md#nested).
**Open:** Schematics tray separate from hand; neighbor standing UI.

### Debug menu

Testing tools are not part of the game's interface, so none of them sit on the screen. In the demo, **right-click the mat** to open them. Holding the right button and dragging still moves the view.

- **Spawn card, Combat, Add quest.** A card chosen by click lands in the free space nearest the right-click. It can also be dragged to a space.
- **Light, Speed, XP, Stack cap, Ground, Contribution.** Each click steps to the next value, and the menu stays open.
- **Stats** is off until chosen, then stays on screen.
- A click outside the menu or **Esc** closes it.
- Right-click on a card that has a level opens that card's own debug panel instead.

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

**Demo status:** Main menu is live in [`demo/`](../demo/) (New game / Continue / Settings, no Exit). **New game** runs the **10 intro story cards** with **6 question cards** in between, then the character builder ([character_builder.md](character_builder.md)) (massive A3-portrait card: heading + landscape image + text; click slides to next), then the mat. Settings **Skip intro** bypasses to the board. Continue stays disabled until a JSON save exists (`savedAt` shown when present). Escape from intro or board **Menu** returns to main menu.

**Not on web main menu:** Exit / Quit.

If we ever ship a desktop wrap (Electron/Tauri), Quit can appear there only — still omit on pure browser.

### Other screens

| Screen | Purpose | Status |
|--------|---------|--------|
| **Intro story** | 10 story cards before first board ([cards/story.md](cards/story.md)) | Skip option open |
| Leave run | Resume later / abandon run (back to main). Clock pause stays on the mat — [clock.md](clock.md) | Minimal |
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
| Write timing | On pause, on leaving the run, and on a short autosave interval |

**Envelope shape (intent):**

```json
{
  "schemaVersion": 1,
  "savedAt": "2026-12-18T10:44:00.000Z",
  "run": { }
}
```

`run` holds the character, clock, cards, work, fights, and the land. The format is built and tested; autosave and Continue come next — [ARCHITECTURE.md](../demo/ARCHITECTURE.md#the-run).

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

Frame chrome is the source of truth. Character / Item / Event / Location / Blueprint mat cards share this ratio and the same master silhouette. Intro story “A3” layouts are an exception (not mat cards). Frame creation guidance lives in [frames.md](frames.md).

**Shared mat frame (working):**

- **Name on top** — the band a stack still shows.
- One blank master for every mat type. Type currently reads from **painted body color** on that shared frame. Per-type silhouette differences can come later.
- Working type colors: Character by side (enemy red, friend blue, neutral bone — [frames.md](frames.md#character-sides)), Location by use (external green, building amber — [frames.md](frames.md#location-frames)), Item by use (armory violet, food turquoise, bulk dark metal, the rest yellow — [frames.md](frames.md#item-frames)), Event rust red, Blueprint blue.
- **Quality** uses the same five steps on every play card. Wear, corner metal, and paper carry the mark so it still reads when cards are stacked. Paper is a separate layer under the punched frame:
  - Crude — taped / scavenged, no corner caps
  - Plain — steel corners
  - Good — bronze corners
  - Superior — silver corners, more tech
  - Pristine — gold corners, highest finish
- Color and icon stay loose pieces. The type mark is not baked into a unique silhouette yet.
- Mid: art.
- Lower face: short text, order / job affordances, type-specific readouts.
- Distinct **leader** treatment vs other Characters; **open Character** loadout: nine kit slots, 3×3 — Medkit, Helmet, Rations / Tool, Armor, Backpack / Melee, Ranged, Ammo. Equipped Items nest in those slots. Unequipped Items can sit on the mat — [cards/item.md](cards/item.md).
- Character **hunger bar** readable on the person. Carried Rations stay a separate kit read — [cards/character.md](cards/character.md#33-hunger).
- Healing cards show **heal value** and **apply time**. No rot readout on healing — [cards/item.md](cards/item.md#11-healing).
- **Open storage** (Granary, locker, fridge): cards inside, fill count, fridge power state.
- **Open Field / Pasture:** up to nine nested crop or animal cards, empty slots visible — [cards/location.md](cards/location.md#nested).
- **Open production seats:** production buildings show the same 3×3 open mark as a character. The closed mark stays white and static. The faceplate splits vertically: a compact upper 3×3 puts the building in the middle, and each surrounding field toggles Both, In, Out, or None with arrows or a none icon. Three reserved card slots sit below for later blueprint and upgrade use. Hovering the closed building on the mat lights the ground around it, one small warm glow centered on each goods mark. Idle marks share one pale color. Side and corner marks share one shape, turned to face their seat. Every seat’s marks sit equally close to the card edge. The person and goods mark of one side form a tight pair on a shared center line, centered on that side, and each corner mark hugs its corner. Pale marks in the gaps show the full setup: a chevron pointing away from the building for Out, one pointing at it for In, both for Both, and a faint flat bar with no glow for None. A small person marks the four worker seats. The light fades in, and neighboring cards cover the glow but not the marks. While a production building is held, its marks stay hidden, except where the aimed slot puts it next to a card that would contribute: a free worker on a side seat, or an item its recipe uses on an In or Both seat. That one icon then lights up green on the held card’s edge. The same icon lights on a production building on the mat when a held card is aimed at a seat where it would contribute, also when it would join a stack there. Blocked slots light nothing. Explore locations and blueprints show the same marks from their own rules: an explore location has a person on each side and Out on every seat, and a blueprint has a person on each side and In on every seat. A blueprint that needs no goods shows only the people. A blueprint material that is already filled no longer lights. On hover, icons in play are green: the person where someone on that seat can work there, and the In arrow where an item the card uses lies on that seat. On a Both seat only the inward arrow turns green. An Out arrow is red where finished goods cannot land now: a person or another card is in the way, the stack there is full, or the cell is off the mat. On a Both seat only the outward arrow turns red. The building’s own input on a Both seat does not count as in the way. The light stays on while the seat faceplate is open. Moving chevrons stay on live contribution.

### Frame inherit

Cards store **type + quality**. They do not own a private frame file.

Runtime catalog: [`demo/src/cardFrame.ts`](../demo/src/cardFrame.ts).

| What lives in the catalog | Why |
|---------------------------|-----|
| Frame set id and keyed asset pattern `type-{type}-{quality}-keyed.png` | One swap point for art |
| Paper pattern `paper-{quality}-keyed.png` | Quality papers sit under the punched frame |
| Layout boxes for art, name, rules, Location theme, Location icons | DOM and canvas paint read the same boxes |
| Type and quality lists | Templates, Items, and Locations resolve the same way |

To replace the frames later: drop the new keyed set and matching papers, remeasure the layout boxes on the 768×1024 master, and leave card data unchanged. Location faces, Item faces, templates, gallery, pick, and the board all inherit that catalog.

Review copies of the current array: `art/review/templates/type-mock-sheet-v1.png`. Papers: `art/review/templates/paper-mock-sheet-v1.png`. Runtime copies: `demo/art-src/frame/type-*-keyed.png` and `demo/art-src/frame/paper-*-keyed.png`.

### Mat faces (runtime assembly)

Cards are **data + layers**, not baked per-variant art:

| Layer | Source |
|-------|--------|
| Paper | Shared catalog: quality → keyed paper PNG |
| Frame | Shared catalog: type + quality → punched keyed PNG |
| Plate | Per card art, when the face has a picture |
| Icons | Shared Food / Wood / Plank / Iron ore / Iron bar / Fabric / Cells / `?` on Location recipes |
| Rules | Recipe data or type-specific text. Item faces print slot, group, or remaining count. Template faces print quality. |

Location demo faces now use the shared Location color frame: name on the top band, art in the middle window, theme and recipe icons on the lower parchment.

**Layout:** if the recipe spends inputs → centered input chips | solid **➜** | outputs; if free (no inputs) → **outputs only** (no blank slot, no arrow). Face budget **3 icons total**. Independent **chance** outs collapse to one dotted **?** chip; full `%` list is in the tooltip. No Never row — absence from OUT is enough.

**Frame regions (separate boxes, not one scroll stack):**

| Region | Content |
|--------|---------|
| Art window | Plate only (`FRAME_LAYOUT.art`) |
| Name rail | Card title on the **top** band (`FRAME_LAYOUT.name`) — no tooltip. Item and Location faces show the metal level marker in the top-right well. Other non-character cards use that same marker when they carry a level. Character faces show that marker with a wrapped cyan XP ring that fills radially. The character kit-open mark is a 3×3 dot grid on the top-right of the portrait: white for an empty kit slot, blue halo when that slot is filled. Production buildings show the same 3×3 mark on the art window: the center is the building, and each surrounding dot is colored by seat role. Character content uses two rows of weapon-style icons: Health and Armor, then Melee, Ranged, and Ammo |
| Theme band | Location flavour text (`FRAME_LAYOUT.theme`) — upper parchment |
| Icon band | Recipe chips + arrow (`FRAME_LAYOUT.io`) — fixed Y on every Location card |
| Rules band | Item / template readout (`FRAME_LAYOUT.rules`) |

Pixel boxes live in `demo/src/cardFrame.ts` and drive both DOM % layout and canvas paint.

**Type on Location faces:** **Bebas Neue** (name rail) + **Titillium Web** (theme / labels / badges), self-hosted OFL under `demo/public/fonts/` (source zip also in repo `fonts/`). Ink tokens: `CARD_INK` / `--card-ink-*` — near-black on parchment for mat contrast.

**Tooltips / hot zones:** Every icon on a card face has a tooltip with the details and the calculation behind its number: character stats, health bar, and kit mark; weapon stats; Location recipe chips and seat mark; blueprint goods. Items in the open character kit show the same tips. Hovering the level number on a card shows that card’s stats: level, type, quality, and the other numbers printed on the face. Name rail stays without a tooltip. Board canvas faces use the same level and icon tips as the gallery, with live values.

Per-type notes in [cards/](cards/).

---

## Interaction cues (prototype → game)

- Lift / drag / drop on mat ([`demo/`](../demo/)). Illegal stack drops shoot the card back to a dashed origin marker. Double-click a stack to cycle the top card to the bottom. Click a card to flip it. Hold a card to lift it for a move. Hover a closed production card to see its seats lit on the ground: worker seats on the four sides, and resource direction on all eight seats. The light stays on while that card’s seat faceplate is open. Click the seat mark on a production card to open its resource-field faceplate, then click a surrounding field to cycle Both, In, Out, and None. Drop a held Item onto a closed character to equip it in the matching empty kit slot: the Item flies into the character. Drop a held Item onto that character’s open inventory plane to equip it in the matching slot: the Item drops into the slot. Hold a kit Item over a character whose matching slot is already filled to compare the two cards’ stats. The equipped card is marked (equipped). A missing stat compares as 0 and is colored from that. Dropping onto that filled slot swaps the Items: the Item that was inside slides straight out to the held Item’s start position, and once it is clear of the character or the open slot the held Item drops in. Same-caliber ammo dropped onto a character that already holds 1 or 2 packs of that caliber stacks in the Ammo slot instead of swapping, up to **3** packs.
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
