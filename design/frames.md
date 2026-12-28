# Card frames

Parent: [gui.md](gui.md#card-chrome-shared) · Quality: [production.md](production.md#progression--quality) · Art: [`art/README.md`](../art/README.md)

Working guidance for generating and judging play-card frames. Runtime assembly stays in [gui.md](gui.md#mat-faces-runtime-assembly).

---

## Job

Frames are the shared chrome for a post-apocalyptic card game. They carry three reads at a glance:

1. **Card type** — Character, Location, Item, Event, Blueprint
2. **Quality** — Crude, Plain, Good, Superior, Pristine
3. **Level hardware** — dynamic XP housing, or a static level plaque

The game assembles the face. Frames do not bake names, stats, portraits, icons, or level numbers.

---

## Face

Every play card is portrait **3:4** (width ÷ height = **0.75**). Master size is **768×1024**. DOM, canvas, and 3D mesh use the same ratio — [gui.md](gui.md#face-aspect-game-wide).

| Region | Rule |
|--------|------|
| Name | Top band. Must stay readable when cards are stacked. |
| Art | Middle window. |
| Rules | Lower window. Substantial, not a thin strip. |
| Split | Near mid-card. Art a little taller than rules. |
| Rails | Thin and sharp. |
| Corner | Top-right, overlaying the frame and brushing the card edges. Same seat and outer size on every tier. |

Shared silhouette across types. Type currently reads from color, not from a unique outline.

---

## Quality climb

Quality rises from terrible scavenged work to pristine perfect work. Wear, material polish, and technology climb together.

| Tier | Wear | Metal relation | Tech |
|------|------|----------------|------|
| **Crude** | Heavily worn, scavenged, failing | No polished metal highlight | Old, outdated |
| **Plain** | Used, still holding | Steel | Simple kit |
| **Good** | Sound, maintained | Copper | Contemporary |
| **Superior** | Well kept, rebuilt | Silver | High tech |
| **Pristine** | Untouched, perfect | Gold | Future tech |

- Crude may use scrap iron, rust, tape, or wire. It has no clean metal highlight, and no nail or rivet border around the outer frame.
- Plain introduces a steel relation.
- Good uses copper. No nails.
- Superior uses silver. A second glow is allowed.
- Pristine uses gold and the highest finish. Future-tech cues may draw on Transformers, Iron Man, or Thor as inspiration for geometry and finish.
- Silver and gold may mix into later frames. Quality metal and type color stay separate jobs.

Quality must still read when cards are stacked: wear, corner metal, and paper carry the mark.

---

## Type color

Category color does not have to cover the whole frame. It must identify the card immediately.

| Type | Color |
|------|--------|
| Character | Green |
| Location | Brown |
| Item | Yellow |
| Event | Rust red |
| Blueprint | Blue |

The identifier can be a painted body, inner rail, inset, or strong accent. Character frames use green or olive as that identifier, not an all-green body.

Keep type color separate from chroma key green `#00FF00`. Frame paint, rails, and lights stay muted or metallic. Punch windows and the outside background use flat chroma.

Watch pairs that sit close in hue: Good copper against Location brown, and Pristine gold against Item yellow. Value, placement, and finish have to keep the type readable.

---

## Level hardware

Some cards level. Some cards have a set level. The frame family stays the same. Only the top-right hardware changes.

### Dynamic XP housing

Used by cards that gain XP, currently Characters.

- Circular metal housing baked into the frame
- Empty dark well for the runtime level number
- Recessed radial track, readable on Crude as well as Pristine
- Track geometry stays the same across the five tiers
- Housing finish follows that card’s quality
- Fill starts at the top and runs clockwise

Runtime draws the cyan XP light and the level number. Production frames leave the track empty.

### Static plaque

Used by cards whose level is set, such as Items and other non-character cards that show level.

- Same seat and outer size as the XP housing
- Metal plaque, not a dynamic ring
- Empty dark well for the runtime level number
- No XP groove

---

## Review sheet

A generation lock is a **5×3** sheet: five quality columns, three rows.

| Row | Contents | Use |
|-----|----------|-----|
| Top | Same frames with the XP ring fully filled by a cyan neon / lightsaber-like light | Judge the filled read |
| Middle | Identical frames with the ring empty | Character production frames |
| Bottom | Same design with the static plaque | Set-level production frames |

Each column is one design shown three ways. Row 2 matches row 1 except for the fill. Row 3 matches that frame and changes only the corner from ring to plaque.

Review on a neutral gray ground. Magenta review hides type color.

---

## Generation rules

- GPT Image is allowed for these frame sheets.
- Ask for true 3:4 cards. A 5×3 sheet can hold that ratio; a single row of five cards on a wide sheet cannot.
- Name, art, and rules windows are clean punch holes.
- Wells are punched or left empty and dark, with no baked number.
- No portraits, names, stats, icons, letters, captions, or watermarks on the frame sheet.
- Keepers can be segmented and upscaled later to the 768×1024 master.
- Do not stretch a wrong-aspect frame to 3:4. Circles become ovals.

---

## Open after a sheet lands

Judge the sheet against this document: aspect, split, quality climb, type identifier, XP track, plaque, cutouts, and column consistency. Frame-by-frame production cleanup comes after the sheet is accepted.
