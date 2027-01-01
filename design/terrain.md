# Terrain

The ground is a **real place seen from above**, not a playing mat or a strategy table. Cards lie on it. It starts calm and bare, and **the land earns its richness through play**.

**Status:** second try, live in the demo for every start. Code: [`demo/src/liveTerrain.ts`](../demo/src/liveTerrain.ts). The earlier concrete mat is still behind **Ground** in the [debug menu](gui.md#debug-menu).

---

## Rules

- **At the start, the cards are the most interesting thing on screen.** No fire, wrecks, mist or loose litter.
- **Ground is darker and duller than the cards**, by day and by night.
- **Change is earned.** What people do wears the ground. Nothing decorative pops up by itself.
- **You never catch it moving.** You look back, and something is different.
- **Sharp up close.** Everything on the ground is painted. No soft patches made in code.
- **Cards are never covered.**
- **No board lines.** The spaces show only while a card is in hand.
- **Green edge = belongs here.** It lights up while a card for a place outside the camp is in hand.

## Starting land

**In the story this is a green patch,** rare land that can be lived on in a world of ash — [quest_road.md](quest_road.md#how-it-begins). That is why the camp is here, and why others want it.

One rectangle of **11 × 7 spaces** (77), all free. One kind of ground, never two:

| Start | Ground |
|-------|--------|
| Rural, Suburbs | Trampled dirt with an uneven edge |
| City | Worn concrete with a broken lip |

Beyond the edge the grass lies in shade by day and fades into the dark at night. Plants grow at the edges and scattered out in the grass. Two corners stay bare, so it never reads as a frame.

## Life

Small things, always quieter than the cards and always under them.

- **Gusts** roll over the land one after another. Plants lean, tips more than roots, and the grass turns its paler side up.
- **Dust** runs low over bare ground, only inside a gust. Thin enough to miss.
- **Dry leaves**, seven at most, lie still and skip along now and then.
- **Fireflies** glow slowly over the grass at night.


## New land

Ground that people build, such as a wood floor, has its own rules — [ground.md](ground.md).

Land grows by engineering a **Clear Land** blueprint — [blueprints.md](blueprints.md#31-clear-land).

- It opens the side with the fewest spaces between the card and the edge: **two columns** to the left or right, or **one row** at the far or near side.
- A yellow dashed strip shows the land it will open, while the card is in hand and while it lies on the ground.
- The edge creeps outwards as the work goes on. Cards can lie there once the work is done.
- Plants give way and come up again along the new edge.
- There is no upper limit yet.

## Paths out

[External](cards/location.md#camp-edge) places lie outside the camp, so their cards belong at its edge.

- A card in the outermost row of spaces gets a **trodden dirt path** out through the grass. It treads out in under two seconds and winds its own way.
- In a corner the path leads out diagonally.
- Plants in the way give way.
- **The path hints at where it leads.** It starts as plain dirt and turns into the other place a little way out. A few small things lie beside it, never inside the camp. It stays quieter than the cards.

| Place | Path | Beside it |
|-------|------|-----------|
| Rural | Two wheel tracks with grass between them | Straw, fence board, horseshoe, rope, bucket |
| Suburbs | Old paving slabs | Ball, flowerpots, garden hose, can |
| City | Cracked asphalt | Concrete, brick, glass, rebar, hubcap |
| Forest | Dark soil with pine needles | Cones, twigs, branches, a log |
| Mine | Grey gravel | Rock, ore, planks, rail, spike, pickaxe |

- Move the card and the grass closes in on the old path from both sides. It gets thinner and thinner, breaks up, and is gone after about ten seconds.
- When the camp grows past a place, its path stays and runs across the new land.
- While such a card is in hand, the edge of the camp glows **green**, and the aimed space turns green when it is an edge space.
- At most 12 paths at once.

## The view

- You cannot scroll off into the wild. At most about a fifth of the screen shows wilderness on the side you scroll towards.
- Zoomed all the way out, the whole camp just fits.
- When the camp grows, so does how far you can scroll and zoom out. A view that was all the way out follows along by itself.

## Worn ground

Buildings where **people work** wear the ground around them. Places people only visit (Rural, Suburbs, City, Forest, Mine) leave nothing, and neither do people and goods.

| Building | Ground |
|----------|--------|
| Sawmill | Wood shavings and chips, then sawdust |
| Smelter | Coal and slag, then ash and soot. A little smoke and warm light while someone works |
| Workbench | Bolts, nuts and shavings, then a little sawdust |
| Others | Nothing, until they get their own |

- **Work drives it, not time.** An idle or blocked building leaves no more marks. Pause holds it.
- **First sign** after about **1½–2 hours** of work (as many real minutes at normal speed). A few loose pieces land right by the card.
- **Fully worn** after **48 hours** of work. Pieces first, then grains, closest to the card first.
- **The ground remembers.** When the building moves, its mark stays and fades. A full mark takes **72 hours** to go.
- At most 10 marks at once.

## Light and weather

- Light follows the colony clock — [clock.md](clock.md#colony-clock). A new game always starts on a **bright, sunny morning** at **09:00**. Dusk comes around Hour 11 and full night from about Hour 13 to Hour 21.
- Night is blue and dim, never black. Cards lose at most 16 % brightness. A card in hand keeps full light.
- Cards, plants and loose pieces cast sun shadows that turn and stretch through the day. Cloud shadows are faint.
- **Pause stills everything**: clock, light, wear, wind, dust, leaves, smoke, clouds, fireflies, and fights in progress. The wind dies down in a moment instead of stopping dead. Cards and the camera still move.
- Night has **no gameplay effect** yet.

## Debug

Both are in the [debug menu](gui.md#debug-menu).

- **Ground:** live terrain, or the layers of the earlier mat.
- **Light:** clock, fast (a whole day in a minute, and the ground wears as fast), or hold morning, day, evening or night.

## Art

Paintings are in `art/approved/terrain/`. Loose things are painted on plain white, sawdust on black. `node _tools/build_terrain_art.mjs` makes the grounds seamless, cuts out every loose piece on its own and packs them into one sheet in `demo/public/art/terrain/`.

## Open

- Whether new land brings obstacles, finds or the other kind of ground, and whether each strip should cost more than the last.
- Own ground for Suburbs.
- A crop field for a real Field card — [farming.md](farming.md).
- Whether night should affect play.
