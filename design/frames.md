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

The backside is its own drawing: a full frame around one open field. It keeps the series look and drops the front splits and level hardware.

---

## Size and resolution

These are the targets. Generate to them so rails and XP circles stay light.

| Target | Size | Why |
|--------|------|-----|
| Runtime card master | **768×1024** | Portrait 3:4. DOM, canvas, and 3D mesh use this ratio. Layout boxes are measured here. |
| Board paint | **2×** design pixels | Still measured on the 768×1024 master. |
| Single-card GPT still | **2448×3264** | Largest true 3:4 GPT Image size. First looks and accepted edits land here. |
| Review sheet | **2880×2304** | Optional later 5×3 grid. Each slot is **576×768**, true 3:4. |
| GPT Image still | Multiples of 16; aspect 1:3 to 3:1 | 768×1024, 2448×3264, and 2880×2304 all fit. |

2448×3264 is exactly 3.1875× the runtime master. Fit an accepted still to **768×1024** by uniform scale.

A single row of five cards on a wide sheet cannot hold 3:4. If a later overview is needed, use the 5×3 sheet.

Low resolution makes GPT draw thick toy frames and oversized hardware. Judge the single-card look first. Production keepers land on the **768×1024** master after that card is accepted.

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
| Back field | One open interior inside the same thin rails. Full card height. No name, art, or rules splits |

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
| Back | Separate full frame. Same outer silhouette, rails, type color, and lights. One continuous interior. No splits, no XP housing, no static plaque. |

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
| Character | By side: enemy red, friend blue, neutral bone |
| Location | External green, building amber on brown — [Location frames](#location-frames) |
| Item | Armory violet, food turquoise, bulk dark metal — [Item frames](#item-frames). Other items yellow |
| Event | Rust red |
| Blueprint | Blue |

The identifier can be a painted body, inner rail, inset, or strong accent. Character frames use the side color as that identifier. Enemy is mostly red; Friend is not all blue.

Keep type color separate from chroma key green `#00FF00`. Frame paint, rails, and lights stay muted or metallic. GPT may return transparent PNG windows, or chroma windows that are punched later.

Watch pairs that sit close in hue: Good copper against Location brown, and Pristine gold against Item yellow. Value, placement, and finish have to keep the type readable.

---

## Character sides

A Character frame shows whose side the person is on. There are three templates, each with five tiers, front and back (31 December 2026). **Our own people use Friend** on the board, in the kit view, and in the character builder. Enemy faces use Enemy. Neutral is ready for travellers and traders. Locations have [their own painted frames](#location-frames). So do [weapons, food, and bulk goods](#item-frames). Other Items, Events, and Blueprints keep theirs.

| Side | Colors | XP ring | Feel |
|------|--------|---------|------|
| Enemy | Red, with black cord and bare metal | Red | Elite killer |
| Friend | Steel white, navy, gold | Blue | Peacekeeper |
| Neutral | Dark silver, black, pale gold | Warm white | Wanderer |

| Tier | What the gear is made of | Cord |
|------|--------------------------|------|
| Crude | Scrap metal, rust, cracked leather or canvas | Torn rag |
| Plain | Worn leather and steel | Rough rope |
| Good | Stitched canvas, leather and aged brass | Tidy cord |
| Superior | Clean armor plates and silver, thin lights | Tight braid |
| Pristine | The full suit with gold and glowing seams | Braid with a clasp |

- **No static plaque.** Side frames only have the XP ring.
- All tiers and sides share one layout, so windows and ring sit in the same place on every card.
- The frame is what the person wears. Items keep the machine look.
- The side color is an accent on Friend and Neutral. **Enemy is mostly red** (1 January 2027): on the board the black version was too hard to tell from your own people. Every frame still has at least two other tones, such as tape, steel, brass, silver, or gold, so it never looks like a color filter.
- A braided cord wraps around the card at the divider. It carries the side color on every tier: a rag on Crude, a cord on Pristine.
- The size budget above is a hard limit. Measure before showing: rails 36–38 px, picture about 90% of card width, outer shape 3:4.
- Good does not use copper on side frames, because it sits too close to enemy red. Use dark aged brass.
- Tried and dropped: an all-blue body, red-white-blue, and leather with a rag at Good tier.

See them in the demo under Library → Templates → Character — Enemy, Friend, or Neutral. 

### How the side frames were made

This is the recipe that worked. Use it for the next frame series before the older GPT steps under [How we work](#how-we-work).

1. **Look first.** Several very different ideas from a clean canvas, one shot per idea, on two or three free models. Put the same portrait in all of them.
2. **Paint from a clean canvas** at 1152×1536 with Flux 3 Klein. Name the materials, not only the tier. Do not paint on top of a flat layout guide: it comes out flat and loses the depth.
3. **Trim in code.** Models draw rails at 70–90 px whatever the prompt says, and thicken them again when asked to clean up edges. Keep the outer part of the painting and cut the windows, lips, and ring groove in code.
4. **Fold in the side color.** On Plain and Good the color sits on the inner band, which the trim removes. The build squeezes a wider band into the rail.
   The Enemy paintings are black. The build lacquers them red and leaves the metal corners as painted (`LACQUER` and `HARDWARE` in the script).
5. **Measure, then show.** A frame outside the size budget is not shown for approval.
6. **Judge on real cards**, large and small, with enemy, friend, and neutral next to each other.

| File | What it is |
|------|------------|
| `art/approved/character-sides/` | The chosen paintings, and where the card sits in each |
| `_tools/build_character_sides.mjs` | Paintings → runtime frames |
| `_tools/measure_character_sides.mjs` | Checks rails, picture width, and 3:4 |
| `demo/public/art/frame/character-side-*.png` | 30 frames, plus one shared paper, one shared ring groove, and three ring lights |

All tiers share the Pristine paper for now, so paper does not show quality on these cards.

---

<a id="location-frames"></a>

## Location frames

A Location frame shows whether the place is **out there** or **ours**. There are four looks, each with five tiers, front and back (31 December 2026). Every Location card wears one of them.

| Look | Use | Light | Cards today | Idea |
|------|-----|-------|-------------|------|
| Living contours | External | Green | Rural, Forest, Mine | Slate with map lines and moss. Nature nobody has mapped |
| Anomaly | External | Green | Suburbs, City | Black stone with something growing through it. Places where people used to live |
| Reactor | Building | Amber | Smelter | Pipes and heat. Buildings that burn, melt, or make power |
| Blast door | Building | Amber | Sawmill, Workbench | Armored plates. Workshops, storage, defense |

External is about **venturing into the unknown**. Buildings show how advanced **our settlement** has become.

### What each tier means

This scale holds for the whole game, not only for Locations.

| Tier | Era | External | Building |
|------|-----|----------|----------|
| Crude | Post-apocalyptic scrap | Broken rock, dead roots, rust | Scrap plate, loose wires, rough welds |
| Plain | Worn but holding | Rough stone, moss, steel clamps | Old pipes, scratched plates |
| Good | Contemporary, present day | Cleanly cut stone, neat lines, no light | Modern machinery, painted steel, no light |
| Superior | Near future | First faint green light | First amber light |
| Pristine | High tech, future tech | Alive and glowing | Running energy |

- **Pristine is future tech, not antique craftsmanship.** Carved wood, brass, lanterns, scrollwork, and leather all turned into a western. Rule them out in the prompt.
- Light belongs to Superior and Pristine only.
- Locations do not earn XP. They have a solid level badge, not a ring.
- **Badge, slot, and number share one center.** Painted badges are never quite round or centered. `cuts.json` holds the outer rim and the hole of each one, and the build pulls both onto the same center. Check them enlarged before showing.
- All looks and tiers share one layout, close to the character side frames. Rails are 39 px, the picture is 89% of the card width, and the outer shape is 3:4.
- Tried and dropped: road sign, guardrail, timber, forge, lantern gate, map case, tool chest, and a white habitat.

| File | What it is |
|------|------------|
| `art/approved/location-frames/` | The 20 chosen paintings, and where to cut each one (`cuts.json`) |
| `_tools/build_card_frames.mjs location` | Paintings → runtime frames |
| `_tools/measure_card_frames.mjs` | Checks rails, picture width, and 3:4 on all Location and Item frames |
| `demo/src/paintedFrame.ts` | The layout that Location and Item frames share |
| `demo/src/locationFrame.ts` | The looks. A card picks its look with `frame` in `locationData.ts` |
| `demo/public/art/frame/location-*.png` | 40 frames and one back paper. Fronts use the character side paper |

See them in the demo under Library → Templates → External or Building.

---

<a id="item-frames"></a>

## Item frames

An Item frame tells what the thing is **for** before the name is read. There are three looks, each with five tiers, front and back (31 December 2026).

| Look | Use | Color | Cards today |
|------|-----|-------|-------------|
| Plasma | Armory | Violet | All weapons and ammo |
| Cryo | Food | Turquoise | Food, Meat |
| Ingot | Bulk goods | Dark metal, thin pale yellow | Wood, Plank, Iron ore, Iron bar, Fabric, Power Cell |

| Tier | Plasma | Cryo | Ingot |
|------|--------|------|-------|
| Crude | Scrap metal, tape, wire, faded paint | Torn tin and chipped enamel | Rusty iron, broken concrete, wire |
| Plain | Old military steel | Old refrigerator door | Rough cast iron |
| Good | Modern rifle parts, no light | Modern cooler box, no light | Rolled steel, ochre line, no light |
| Superior | Titanium, first violet light | Laboratory freezer, first light | Milled steel and carbon, small lights |
| Pristine | Running plasma | Glowing ice glass with frost | Pressed blocks with light in the gaps |

- **Bulk is quiet on purpose.** There will be many of these cards on the table, so they must not compete with people, places, and weapons. A bright yellow container was tried and dropped for that reason.
- The item picks its own look from what it is. New weapons, ammo, food, and bulk goods get the right frame without extra data.
- **Helmets, backpacks, tools, and medkits have no painted frame yet.** They keep the yellow one. The plan is a gear look, and a separate look for medical.
- Tier meaning, layout, badge rule, and size limits are the same as for [Location frames](#location-frames).
- Also tried: weapon case, coilgun, railgun, grow light, ration pack, galley, hover sled, warehouse.

| File | What it is |
|------|------------|
| `art/approved/item-frames/` | The 15 chosen paintings, and where to cut each one (`cuts.json`) |
| `_tools/build_card_frames.mjs item` | Paintings → runtime frames |
| `demo/src/itemFrame.ts` | The looks, and which item wears which |
| `demo/public/art/frame/item-*.png` | 30 frames. Papers are shared with Locations |

See them in the demo under Library → Templates → Armory, Food, or Bulk goods.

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

Runtime draws the cyan XP light and the level number. A filled cyan ring is for judging the look. Production Character frames have that track cut out.

### Static plaque

Used by cards whose level is set, such as Items and other non-character cards that show level.

- Same seat and outer size as the XP housing
- Metal plaque, not a dynamic ring
- Empty dark well for the runtime level number
- No XP groove

---

## Backside

Each series needs a separately drawn back.

- Same outer frame language as the accepted front: silhouette, rail weight, type identifier, lights, and quality finish
- One continuous open field inside the rails
- No name window, no art window, no rules window, no spacer
- No XP housing and no static plaque
- Runtime paints parchment and the back text into that field

Reusing the front frame on the back leaves the XP housing and the front splits showing through. Draw the back as its own card.

---

## How we work

Work one card at a time. Look early. Stop for approval before optimizing, wiring, or climbing the next variant.

GPT Image is allowed for these frame jobs. Prefer Unlimited. Ask before Sparks — [`art/README.md`](../art/README.md).

Review on a neutral gray ground, RGB **92, 92, 92**. Magenta review hides type color.

GPT follows a reference picture more than a percentage. The first look is text-to-image on a clean canvas, with no conflicting refs. After a card is accepted, the next variant is an image edit of that accepted card.

### Series sequence

Start a new series at the top of the quality ladder, then derive the rest from the accepted Pristine cards.

1. **Pristine Character, XP ring fully filled.** Text-to-image. One true 3:4 card at **2448×3264**. Judge the look, split, rail weight, and circle size.
2. **XP cut.** Image-edit the accepted filled Pristine. Open the black track. Runtime draws the cyan ring.
3. **Static plaque.** Image-edit the accepted Pristine. Same seat and outer size as the XP housing. Metal plaque, empty well, no groove.
4. **Backside.** Image-edit the accepted Pristine into a full frame with no splits and no level hardware.
5. **Wire each accepted keeper into the demo Library** so it can be judged at gallery size. Leave unfinished quality tiers as blank placeholders.
6. **Climb the other qualities** from the accepted Pristine keepers, one card at a time: Crude, then Plain, Good, and Superior. Feed the accepted Pristine picture in and ask for that tier’s wear, metal, and tech.
7. **A 5×3 sheet** can come later, if a full staircase comparison is useful. It is not the first look.

Filled cyan is review-only. Scrap it for production after the cut is accepted.

### Demo check

A series under Templates gets three swimlanes for every quality: front with XP circle, front with static plaque, and backside. The XP fill slider lives in the top bar and drives every drawn XP card below. Static cards ignore that slider.

Judge the wired card in the gallery, including Alt inspect, before treating the series as done.

---

## Generation rules

- Ask for one true 3:4 card at **2448×3264**.
- Ask for the space budget in both percent and master pixels: rails near 5% / about 38 px on 768 width, open picture near 90% / about 691 px, compact corner hardware near 17–20% / about 131–154 px that ends at the name band, one main rail, small caps, quality from wear/metal/tech rather than extra thickness.
- Ask for today’s split: art about 35–36% of card height and ending near 53%, rules about 38–39% of card height and starting near 55%. Rules stay a little taller than art. Do not drop the spacer into the lower half.
- A Pristine prompt has to name the look, not only the tier. Ask for future-tech geometry and finish inspired by Transformers, Iron Man, or Thor: machine paneling, armor-like gold plates, precise small lights. “Future tech” alone lands as polished HUD chrome.
- Keep the layout lock, then spend the rest of the prompt on that look. Layout-only prompts make clean frames that miss the quality climb.
- Name, art, and rules windows are clean punch holes.
- Overview wells stay empty and dark, with no baked number.
- No portraits, names, stats, icons, letters, captions, or watermarks on the frame.
- Ask for transparent PNG windows and background when the model can return alpha.
- A backside prompt keeps the accepted outer frame and asks for one open interior, with the splits and corner hardware removed.
- A static-plaque prompt keeps the accepted front and changes only the corner from ring to plaque.
- An XP-cut prompt keeps the accepted housing and opens only the groove floor.
- Do not stretch a wrong-aspect frame to 3:4. Circles become ovals.

---

## Review sheet

A later comparison lock is a **5×3** sheet: five quality columns, three rows. Sheet size is **2880×2304**.

| Row | Contents | Use |
|-----|----------|-----|
| Top | Same frames with the XP ring fully filled by a cyan neon / lightsaber-like light | Judge the filled read. Scrap this row for production. |
| Middle | Identical frames with the ring empty and dark | Character production frames. Cut the black XP track out after the look is accepted. |
| Bottom | Same design with the static plaque | Set-level production frames. Keep the plaque painted. |

Each column is one design shown three ways. Row 2 matches row 1 except for the fill. Row 3 matches that frame and changes only the corner from ring to plaque.

Use this sheet only after the single-card Pristine look is accepted, and only when a staircase comparison is needed.

---

## Production after a card is accepted

Judge the single-card lookup first. Frame-by-frame production cleanup comes after that card is accepted.

1. Scrap the filled XP review. Runtime draws the cyan ring.
2. Keep the XP-cut front, the static plaque, and the backside.
3. Fit each keeper to **768×1024** without stretching.
4. Name, art, and rules windows, and the backside interior, must be transparent. Transparent windows do not mean the XP track is already cut.
5. Cut the black XP track on the empty Character frames. Image edit does this cut.
6. Keep the static plaques painted, with an empty well and no groove. If GPT opens the well, runtime fills a dark well behind the plaque.
7. Build paper from the frame silhouette so parchment sits under the rails and in the punched windows. Clear enclosed holes that are not content windows.
8. Measure layout boxes, the XP well, and the back field on the 768×1024 master.
9. Place the XP track plate and cyan fill under the punched lips. Build that overlay from the punched groove, not from a guessed circle.

The XP track is a painted recess. The depth is shadow, highlight, and worn metal. Around the well there is a bright inner lip, a dark fall into the groove, a mottled floor, a dark outer rise, and a bright outer lip. Lip shadow is often as dark as the groove floor.

A geometric circle or a pixel punch cannot open that recess cleanly. It either leaves a leftover dark rim, eats the lip shadows, or replaces the painted walls with a perfect ring.

Image edit keys or opens only the groove floor. The painted lips, rivets, well, and contact shadows stay on the frame. Local code may then turn that key into transparency and place the track plate and cyan fill under the punched lips.

---

## Open after a card lands

Judge the card against this document: aspect, split, remaining face space, rail and corner weight, quality climb, type identifier, XP track, plaque, backside, and cutouts. Stop here if the lookup is not worth proceeding. Production cleanup and the next variant wait until that card is accepted.
