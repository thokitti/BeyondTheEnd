# Create an Item

Use this each time an Item is added. Canon: [item.md](item.md). Structure: [_structure.md](_structure.md).

Ask only when the work cannot start: missing **name**, or missing **category** that cannot be read from the request. Everything else unknown is **TBD**. Do not invent numbers, flavor, sources, or sinks.

## 1. Design

1. Put the card in the matching [item.md](item.md) table: Melee, Ranged, Explosives, Food, Healing, Ammunition, Bulk, Helmet, or Backpack. Armor, tool, and medkit get a matching table when the first named card lands.
2. Add TOC entry, table row, HTML anchors, and a numbered segment. Copy the fields already used by that table and by nearby segments.
3. Fill known fields. Write **TBD** for the rest. Status: `Named` if only the name exists; `Working` when the job is known.
4. Bulk goods: also add the card to [production.md](../production.md#inventory) and the goods lists in [overview.md](../overview.md), [gui.md](../gui.md), [gameplay.md](../gameplay.md), [logistics.md](../logistics.md), and [SPEC.md](../../SPEC.md).

## 2. Art

Sogni only. Load `secrets/sogni.env`. Never print the key.

| Setting | Value |
|---------|--------|
| API | `https://api.sogni.ai` · `POST /v1/creative-agent/workflows` |
| Model | `krea-2-turbo` |
| Billing | `billing_mode: subscription`, `confirm_cost: true` |
| App | `app_source` / `X-App-Source`: `beyond-the-end-art-pipe` |

If Unlimited cannot run, stop and ask before Sparks. No GPT Image, Seedream, Seedance.

**Style:** painterly post-collapse, oil-paint, muted earth, readable object, no frame, no text, no people.

**Refs:** `art/approved/plate-suburbs-krea-style-v1.png`, `demo/public/art/plates/plate-iron-pipe-v1.png`, `plate-wood-v1.png`, `plate-plank-v1.png`, `plate-iron-ore-v1.png`, `plate-iron-bar-v1.png`.

**Plate:** 1024×768, full-bleed object scene. Save review → `art/review/`, keeper → `art/approved/plate-<slug>-v1.png`, runtime → `demo/public/art/plates/`.

**Icon:** only if a Location face must show the good. 1024×1024, one object, chroma `#00FF00`, readable light/contrast. Cut with `_tools/cut_resource_icons.py` into `demo/public/art/icons/`. Inspect; regenerate if dark, extra objects, or bad cut.

## 3. Frame and face

Do not generate frames. Runtime assembly only.

- Face **768×1024** (3:4). Weapons, ammo, food, and bulk goods get their painted frame by themselves (`demo/src/itemFrame.ts`). Other Items stay **yellow** — [frames.md](../frames.md#item-frames).
- Layers: paper → plate → frame → name + rules.
- Catalog: `demo/src/cardFrame.ts`. Quality: Crude, Plain, Good, Superior, Pristine.
- Rules band: `<slot or group>`. Helmet / armor also show the resolved armor for that level. Ammo faces show **Remaining** `remaining/Count`. Quality stays on the frame, paper, and level tooltip. Combat numbers are whole numbers; fractions round up — [item.md](item.md#combat-rounding).
- Level: every Item. Metal level marker in the top-right corner, overlaying the frame and brushing the card edges. Demo cards use the first available level, or level 1 when the card runs from 1. Frame quality follows that level.

## 4. Demo card

1. Add the plate (and icon if needed) to `demo/src/itemData.ts`.
2. Bulk: one card, id `item.bulk.<slug>`. Weapon: one card, id `item.weapon.<slug>`. Helmet: one card, id `item.helmet.<slug>`. Ammo: one card, id `item.ammo.<slug>`. Every demo Item has `level`. Frame quality follows that level. Demo cards use the first available level, or level 1 when the card runs from 1. Helmet armor comes from the armor curve, share `0.15`, modifier `0` unless given. Ammo faces show **Remaining** `remaining/Count`.
3. Gallery, catalog, and spawn already read `BULK_ITEM_CARDS` / `AMMO_CARDS` / `ALL_ITEM_CARDS`. Add a new tree branch only if the category is new.
4. Build with `demo/build.ps1`. Open Library from the main menu and check the new card face.

## Done when

- [item.md](item.md) has table + segment, unknowns TBD
- Plate (and icon if needed) approved and in the demo
- Gallery shows the assembled card
