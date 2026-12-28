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

## Size and resolution

These are the targets. Generate to them so rails and XP circles stay light.

| Target | Size | Why |
|--------|------|-----|
| Runtime card master | **768×1024** | Portrait 3:4. DOM, canvas, and 3D mesh use this ratio. Layout boxes are measured here. |
| Board paint | **2×** design pixels | Still measured on the 768×1024 master. |
| Review sheet | **2880×2304** | 5×3 grid. Each slot is **576×768**, true 3:4. |
| GPT Image still | Multiples of 16; aspect 1:3 to 3:1 | 768×1024 and 2880×2304 both fit. |

A single row of five cards on a wide sheet cannot hold 3:4. Use the 5×3 sheet.

Low sheet resolution makes GPT draw thick toy frames and oversized hardware. Generate the overview at **2880×2304**. Judge that sheet first. After the sheet is accepted, production keepers land on the **768×1024** master.

Do not stretch a wrong-aspect frame to 3:4. Circles become ovals. Uniform-scale and pad if a keeper is slightly off ratio.

### Master pixel budget

On the **768×1024** master, width 768:

| Part | Target |
|------|--------|
| Outer rails | Near **5%** of card width, about **38 px** |
| Open picture | Near **90%** of card width, about **691 px** |
| XP housing and static plaque | **17–20%** of card width, about **131–154 px** outer size |
| Name band | Top band, readable when cards are stacked |
| Art window | About **35–36%** of card height. Ends near **53%** of card height, about **y 540** |
| Rules window | About **38–39%** of card height. Starts near **55%** of card height, about **y 563** |
| Split | Near mid-card. The spacer sits just below the middle. Rules stay a little taller than art |
| Corner seat | Top-right. The circle ends at the name band and stays out of the picture window |

On the **576×768** sheet slot, the same budget is about **29 px** rails, about **98–115 px** corner hardware, art ending near **y 407**, and rules starting near **y 422**.

Fat rails, oversized corner hardware, chunky caps, stacked bezels, and large glow slabs eat name, art, and rules space. Quality climbs through wear, metal, and tech. Higher tiers get cleaner and sharper, not thicker.

---

## Face

Every play card is portrait **3:4** (width ÷ height = **0.75**). Master size is **768×1024**. DOM, canvas, and 3D mesh use the same ratio — [gui.md](gui.md#face-aspect-game-wide).

| Region | Rule |
|--------|------|
| Name | Top band. Must stay readable when cards are stacked. |
| Art | Middle window. About **35–36%** of card height. |
| Rules | Lower window. Substantial, not a thin strip. About **38–39%** of card height. |
| Split | Near mid-card. Art ends near **53%** of card height. Rules start near **55%**. Rules stay a little taller than art. |
| Rails | Thin and sharp. Outer rails near **5%** of card width. Open picture width near **90%**. |
| Corner | Top-right, overlaying the frame and brushing the card edges. Same seat and outer size on every tier. XP housing and static plaque stay compact, about **17–20%** of card width. The circle ends at the name band and stays out of the picture window. |

Shared silhouette across types. Type currently reads from color, not from a unique outline.

The frame is supposed to look cool. It also has to leave the face open.

- Quality climbs through wear, metal, and tech. Higher tiers get cleaner and sharper, not thicker.
- Use small corner caps. One main rail is enough. Extra bevels and stacked frames stay narrow.
- Put detail in material, edge, and light. Bulk is not the quality climb.
- Crude wear lives in surface damage, tape, and rust. The Crude frame stays as thin as the later tiers.
- Future-tech detail is fine geometry and small lights, not bulky armor.
- The XP housing and static plaque stay compact. They may overlap the name band. They end at the name band and leave the picture window alone.
- Judge a mockup by the remaining picture and rules area, then by how cool the frame looks.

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

Keep type color separate from chroma key green `#00FF00`. Frame paint, rails, and lights stay muted or metallic. Overview sheets may return transparent PNG windows, or chroma windows that are punched later.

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
- One thin inner lip, one recessed groove, one thin outer lip
- The housing stays inside the 17–20% outer size. Extra stacked rings make it heavy.

Runtime draws the cyan XP light and the level number. Overview row 2 may still show the empty painted track. Production Character frames have that track cut out.

### Static plaque

Used by cards whose level is set, such as Items and other non-character cards that show level.

- Same seat and outer size as the XP housing
- Metal plaque, not a dynamic ring
- Empty dark well for the runtime level number
- No XP groove

---

## Review sheet

A generation lock is a **5×3** sheet: five quality columns, three rows. Sheet size is **2880×2304**.

| Row | Contents | Use |
|-----|----------|-----|
| Top | Same frames with the XP ring fully filled by a cyan neon / lightsaber-like light | Judge the filled read. Scrap this row for production. |
| Middle | Identical frames with the ring empty and dark | Character production frames. Cut the black XP track out after the sheet is accepted. |
| Bottom | Same design with the static plaque | Set-level production frames. Keep the plaque painted. |

Each column is one design shown three ways. Row 2 matches row 1 except for the fill. Row 3 matches that frame and changes only the corner from ring to plaque.

Review on a neutral gray ground, RGB **92, 92, 92**. Magenta review hides type color.

The first deliverable is this 5×3 lookup. Judge whether the design is worth proceeding. Polish, slice, and production cleanup wait until the sheet is accepted.

---

## Generation rules

- GPT Image is allowed for these frame jobs.
- Work one card at a time. The first look is a single Pristine Character frame with the XP ring fully filled, text-to-image on a clean canvas. Image edit comes after that card is accepted.
- Ask for one true 3:4 card at the largest size the model allows. **2448×3264** is that size for GPT Image.
- A 5×3 sheet can come later, after the single-card look is accepted.
- Ask for the space budget in both percent and master pixels: rails near 5% / about 38 px on 768 width, open picture near 90% / about 691 px, compact corner hardware near 17–20% / about 131–154 px that ends at the name band, one main rail, small caps, quality from wear/metal/tech rather than extra thickness.
- Ask for today’s split: art about 35–36% of card height and ending near 53%, rules about 38–39% of card height and starting near 55%. Rules stay a little taller than art. Do not drop the spacer into the lower half.
- A Pristine prompt has to name the look, not only the tier. Ask for future-tech geometry and finish inspired by Transformers, Iron Man, or Thor: machine paneling, armor-like gold plates, precise small lights. “Future tech” alone lands as polished HUD chrome.
- Keep the layout lock, then spend the rest of the prompt on that look. Layout-only prompts make clean frames that miss the quality climb.
- Name, art, and rules windows are clean punch holes.
- Overview wells stay empty and dark, with no baked number.
- No portraits, names, stats, icons, letters, captions, or watermarks on the frame sheet.
- Ask for transparent PNG windows and background when the model can return alpha.
- Do not stretch a wrong-aspect frame to 3:4. Circles become ovals.

---

## Production after a sheet is accepted

Judge the 5×3 lookup first. Frame-by-frame production cleanup comes after the sheet is accepted.

1. Scrap the filled top row. Runtime draws the cyan ring.
2. Keep the empty middle row and the static bottom row.
3. Slice those keepers. Fit each one to **768×1024** without stretching.
4. Name, art, and rules windows must be transparent. Transparent windows do not mean the XP track is already cut.
5. Cut the black XP track on the empty Character frames. Image edit does this cut.
6. Keep the static plaques painted, with an empty well and no groove.

The XP track is a painted recess. The depth is shadow, highlight, and worn metal. Around the well there is a bright inner lip, a dark fall into the groove, a mottled floor, a dark outer rise, and a bright outer lip. Lip shadow is often as dark as the groove floor.

A geometric circle or a pixel punch cannot open that recess cleanly. It either leaves a leftover dark rim, eats the lip shadows, or replaces the painted walls with a perfect ring.

Image edit keys or opens only the groove floor. The painted lips, rivets, well, and contact shadows stay on the frame. Local code may then turn that key into transparency and place the track plate and cyan fill under the punched lips.

---

## Open after a sheet lands

Judge the sheet against this document: aspect, split, remaining face space, rail and corner weight, quality climb, type identifier, XP track, plaque, cutouts, and column consistency. Stop here if the 5×3 lookup is not worth proceeding. Production cleanup waits until the sheet is accepted.
