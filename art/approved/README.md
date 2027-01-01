# Approved art

Tracked in git. Promote keepers here from `art/work/` after review.

## Terrain

`terrain/` holds the painted grounds, sawdust, ash, plants and loose pieces for the living terrain. The `path-*` paintings are the paths out of the camp and the things lying beside them. Trees, car, boulder, pond, campfire, `earth1`, `meadow2` and `slab` are from the first try. They are not in the game now and are kept for land that opens later. Build with `node _tools/build_terrain_art.mjs`. Rules: [design/terrain.md](../../design/terrain.md).

## Frames

Working mat set: one shared quality master, type by painted body color, quality by wear, corner metal, and paper. Papers are separate layers under punched frames. Review copies stay under `art/review/templates/`. Demo faces resolve frames and papers from [`demo/src/cardFrame.ts`](../../demo/src/cardFrame.ts) and load `demo/public/art/frame/type-{type}-{quality}-keyed.png` plus `paper-{quality}-keyed.png`. Dark-iron type chrome below is the previous try.

| File | Notes |
|------|--------|
| `art/review/templates/type-mock-sheet-v1.png` | **Working review.** Type × quality array on the shared master. |
| `art/review/templates/paper-mock-sheet-v1.png` | **Working review.** Quality papers, Crude–Pristine. |
| `demo/public/art/frame/type-{type}-{quality}-keyed.png` | **Runtime.** Punched frames. Character / Location / Item / Event / Blueprint × Crude–Pristine. |
| `demo/public/art/frame/paper-{quality}-keyed.png` | **Runtime.** Quality papers under the frames. |
| `frame-dark-iron-character-v1.png` | Previous try. Character. Person mark on the top name band. |
| `frame-dark-iron-location-v1.png` | Previous try. Location. Place mark, heavier corner plates, blank rules parchment. |
| `frame-dark-iron-item-v1.png` | Previous try. Item. Object/pouch mark, slightly tighter picture window. |
| `frame-dark-iron-event-v1.png` | Previous try. Event. Burst mark, slightly sharper corners. |
| `frame-dark-iron-blueprint-v1.png` | Previous try. Blueprint. Plan mark, drafting-grid wash on the parchment. |
| `frame-dark-iron-*-v1-keyed.png` | Previous keyed overlays. Black outside + black art window. |
| `frame-weathered-metal-v2.png` | Previous Location demo chrome. Shorter art window (~42% height), mid name rail. Outside **#00FF00**; art window **#0000FF**. |
| `frame-weathered-metal-v2-keyed.png` | Green/blue keyed transparent for runtime overlay. |
| `frame-weathered-metal-v2-source.png` | Same as v2 pre-promote copy. |
| `frame-weathered-metal-v1.png` | Older taller art window — kept for reference. |
| `frame-weathered-metal-v1-source.png` | Pre-key style reference (full bake-off #01). |

**Plates:** keep full-bleed scenes; runtime **cover-crops** into the art window (mask/clip). New plate art only if composition must be framed for the shorter window.

## Location art plates (Krea style lock)

Same painterly post-collapse look; full-bleed (no frame/text). Suburbs = T2I `krea-2-turbo`; rural/city = `krea-general-edit` from suburbs.

| File | Site |
|------|------|
| `plate-suburbs-krea-style-v1.png` | Suburbs |
| `plate-rural-krea-style-v1.png` | Rural |
| `plate-city-krea-style-v1.png` | City |
| `plate-smelter-krea-style-v1.png` | Smelter |
| `plate-forest-krea-style-v1.png` | Forest |
| `plate-mine-krea-style-v1.png` | Mine |
| `plate-sawmill-krea-style-v1.png` | Sawmill |

## Item art plates

| File | Card |
|------|------|
| `plate-iron-ore-v1.png` | Iron ore |
| `plate-iron-bar-v1.png` | Iron bar |
| `plate-wood-v1.png` | Wood |
| `plate-plank-v1.png` | Plank |
| `plate-tactical-helmet-v1.png` | Tactical Helmet |
| `plate-field-helmet-v1.png` | Field Helmet |
| `plate-traveling-backpack-v1.png` | Traveling Backpack |
| `plate-work-pack-v1.png` | Work Pack |
| `plate-broadsword-v1.png` | Broadsword |
| `plate-hand-axe-v1.png` | Hand Axe |
| `plate-cudgel-v1.png` | Cudgel |
| `plate-ragnarok-warblade-v1.png` | Ragnarok Warblade |
| `plate-juggernaut-gauntlet-v1.png` | Juggernaut Gauntlet |
| `plate-daggerfang-knife-v1.png` | Daggerfang Knife |
| `plate-rusty-spinner-v1.png` | Rusty Spinner |
| `plate-six-bang-special-v1.png` | Six-Bang Special |
| `plate-viper-mk-7-v1.png` | Viper Mk-7 |
| `plate-cyclone-smg-v1.png` | Cyclone SMG |
| `plate-havoc-12-v1.png` | Havoc-12 |
| `plate-thunderstrike-50-v1.png` | Thunderstrike .50 |
| `plate-reaper-x9-v1.png` | Reaper X9 |
| `plate-stormbreaker-lmg-v1.png` | Stormbreaker LMG |
| `plate-titan-railgun-v1.png` | Titan Railgun |
| `plate-specter-gauss-rifle-v1.png` | Specter Gauss Rifle |
| `plate-nova-plasma-rifle-v1.png` | Nova Plasma Rifle |
| `plate-ion-fang-pistol-v1.png` | Ion Fang Pistol |
| `plate-helix-beam-carbine-v1.png` | Helix Beam Carbine |
| `plate-onyx-emp-launcher-v1.png` | Onyx EMP Launcher |
| `plate-eclipse-tactical-crossbow-v1.png` | Eclipse Tactical Crossbow |
| `plate-makeshift-bow-v1.png` | Makeshift Bow |
| `plate-nyx-compound-bow-v1.png` | Nyx Compound Bow |
| `plate-arrows-v1.png` | Arrows |
| `plate-bolts-v1.png` | Bolts |
| `plate-shotgun-shells-v1.png` | Shotgun shells |
| `plate-9mm-v1.png` | 9mm |
| `plate-556-v1.png` | 5.56 |
| `plate-762-v1.png` | 7.62 |
| `plate-50-bmg-v1.png` | .50 BMG |
| `plate-energy-cartridges-v1.png` | Energy cartridges |
| `plate-44-magnum-v1.png` | .44 Magnum |

Runtime copies (+ keyed frame / cut icons) live under `demo/public/art/` and are assembled in the demo — not baked per card.

**App source for Sogni:** always `beyond-the-end-art-pipe`.  
**Billing:** Unlimited / `subscription` when possible.

## Character sides, faces, and intro (December 2026)

| File | Notes |
|------|--------|
| `character-sides/*.webp`, `cuts.json` | Paintings behind the Enemy, Friend, and Neutral frames. Built by `_tools/build_character_sides.mjs`. |
| `location-frames/*.webp`, `cuts.json` | Paintings behind the four Location looks. Built by `_tools/build_card_frames.mjs location`. |
| `item-frames/*.webp`, `cuts.json` | Paintings behind the Armory, Food, and Bulk goods looks. Built by `_tools/build_card_frames.mjs item`. |
| `job-icons/*.png` | Black-on-white icons for the job ring. Cut by `_tools/cut_job_icons.py`. |
| `portrait-{id}-wide-v*.png` | Wide portrait masters, 1344×720. Tags are in [`design/faces.md`](../../design/faces.md). |
| `enemy-{group}-{name}-v1.png` | Enemy portrait masters. |
| `intro-q*.png` | Pictures for the story questions. |
| `quest-{quest}-{page}-v1.png` | Story pages of a quest. The first one is also the front of the card. |
| `plate-brothers-club`, `-fathers-wrench`, `-first-aid-tin`, `-hiking-pack` | The items a player can bring. |

Only the version in use belongs here. Replaced versions go back to `art/work/`.
