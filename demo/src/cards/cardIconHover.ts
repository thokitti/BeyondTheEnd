/** Hover zones for the icons painted on card faces. Boxes come from the painters' own layout. */

import type { BlueprintCard } from "../blueprintData";
import type { CatalogCard } from "../cardCatalog";
import { FRAME_FACE } from "../cardFrame";
import type { CharacterCard } from "../characterData";
import {
  characterFaceStats,
  type CharacterFaceStatKey,
  type CharacterFaceVitals,
} from "../characterFace";
import { isWeaponItem, type ItemCard } from "../itemData";
import type { StarterLocation } from "../locationData";
import { locationHasSeatConfig } from "../productionSeats";
import { locationLayout } from "../locationFrame";
import { itemLayout } from "../itemFrame";
import {
  LOCATION_SEATS_TIP,
  blueprintGoodTip,
  characterKitTip,
  characterStatTip,
  locationChanceTip,
  locationInputTip,
  locationOutputTip,
  weaponStatTip,
  type CardIconTip,
} from "./cardIconTips";
import type { OpenMarkBox } from "./openMark";
import { questGoodSpots } from "./paintQuestFace";
import { blueprintGoodsLayout } from "./paintBlueprintFace";
import {
  CHARACTER_OPEN_ICON,
  characterFaceBoxes,
  characterRulesLayout,
  healthBarLayout,
} from "./paintCharacterFace";
import { weaponRulesLayout } from "./paintItemFace";
import { locationChipLayout, locationOpenIconBox } from "./paintLocationFace";

export type FaceBox = { left: number; top: number; right: number; bottom: number };

export type CardIconZone = CardIconTip & { box: FaceBox };

/** Live board values the closed face prints. Gallery cards leave them out. */
export type CardIconState = {
  kit?: readonly (ItemCard | null)[];
  ammoPacks?: readonly ItemCard[];
  vitals?: CharacterFaceVitals;
  goodsHave?: Readonly<Record<string, number>>;
};

const HIT_PAD = 6;

let measureCtx: CanvasRenderingContext2D | null = null;

function measuring(): CanvasRenderingContext2D {
  measureCtx ??= document.createElement("canvas").getContext("2d");
  if (!measureCtx) throw new Error("2D canvas context unavailable");
  return measureCtx;
}

function markBox(mark: OpenMarkBox): FaceBox {
  return {
    left: mark.left,
    top: mark.top,
    right: mark.left + mark.size,
    bottom: mark.top + mark.size,
  };
}

export function itemIconZones(item: ItemCard): CardIconZone[] {
  if (!isWeaponItem(item)) return [];
  const rules = itemLayout(item).rules;
  return weaponRulesLayout(measuring(), item, rules).columns.map(
    ({ stat, box }) => ({ box, ...weaponStatTip(item, stat) }),
  );
}

export function characterIconZones(
  card: CharacterCard,
  state: CardIconState = {},
): CardIconZone[] {
  const { kit = [], ammoPacks = [], vitals } = state;
  const boxes = characterFaceBoxes(card);
  const stats = characterFaceStats(card, kit, ammoPacks, vitals);
  const zones = characterRulesLayout(measuring(), stats, boxes.rules).columns.map(
    ({ stat, box }): CardIconZone => ({
      box,
      ...characterStatTip(stat, card, kit, ammoPacks, vitals),
    }),
  );
  const health = stats.find((stat) => stat.key === "health");
  if (health) {
    zones.push({
      box: healthBarLayout(boxes.art).box,
      ...characterStatTip(health, card, kit, ammoPacks, vitals),
    });
  }
  zones.push({ box: markBox(CHARACTER_OPEN_ICON), ...characterKitTip(kit) });
  return zones;
}

/** Which stat icon on a character's front is under this spot. */
export function characterStatAtUv(
  card: CharacterCard,
  u: number,
  v: number,
  { kit = [], ammoPacks = [], vitals }: CardIconState,
): CharacterFaceStatKey | null {
  const x = u * FRAME_FACE.width;
  const y = (1 - v) * FRAME_FACE.height;
  const stats = characterFaceStats(card, kit, ammoPacks, vitals);
  const hit = characterRulesLayout(
    measuring(),
    stats,
    characterFaceBoxes(card).rules,
  ).columns.find(
    ({ box }) =>
      x >= box.left - HIT_PAD &&
      x <= box.right + HIT_PAD &&
      y >= box.top - HIT_PAD &&
      y <= box.bottom + HIT_PAD,
  );
  return hit?.stat.key ?? null;
}

export function locationIconZones(loc: StarterLocation): CardIconZone[] {
  const { inputs, outs, chip } = locationChipLayout(
    loc,
    locationLayout(loc).io,
  );
  const chipBox = (x: number, y: number): FaceBox => ({
    left: x,
    top: y,
    right: x + chip,
    bottom: y + chip,
  });
  const zones: CardIconZone[] = [
    ...inputs.map(({ input, x, y }) => ({
      box: chipBox(x, y),
      ...locationInputTip(input),
    })),
    ...outs.map(({ slot, x, y }) => ({
      box: chipBox(x, y),
      ...(slot.kind === "always"
        ? locationOutputTip(slot.out)
        : locationChanceTip(slot.chances)),
    })),
  ];
  if (locationHasSeatConfig(loc.id)) {
    zones.push({ box: markBox(locationOpenIconBox(loc)), ...LOCATION_SEATS_TIP });
  }
  return zones;
}

export function blueprintIconZones(
  card: BlueprintCard,
  goodsHave: Readonly<Record<string, number>> = {},
): CardIconZone[] {
  return blueprintGoodsLayout(measuring(), card, goodsHave).columns.map(
    ({ good, have, box }) => ({ box, ...blueprintGoodTip(good, have) }),
  );
}

/** Where one good's icon sits on the face, in face pixels. */
export function blueprintGoodIconSpot(
  card: BlueprintCard,
  itemId: string,
  goodsHave: Readonly<Record<string, number>> = {},
): { cx: number; cy: number; size: number } | null {
  const { columns, iconSize } = blueprintGoodsLayout(measuring(), card, goodsHave);
  const column = columns.find(({ good }) => good.itemId === itemId);
  if (!column) return null;
  return {
    cx: (column.box.left + column.box.right) / 2,
    cy: column.box.top + iconSize / 2,
    size: iconSize,
  };
}

export function iconTipAt(
  zones: readonly CardIconZone[],
  x: number,
  y: number,
): CardIconTip | null {
  return (
    zones.find(
      ({ box }) =>
        x >= box.left - HIT_PAD &&
        x <= box.right + HIT_PAD &&
        y >= box.top - HIT_PAD &&
        y <= box.bottom + HIT_PAD,
    ) ?? null
  );
}

export function catalogIconTipUv(
  entry: CatalogCard,
  u: number,
  v: number,
  state: CardIconState = {},
): CardIconTip | null {
  let zones: CardIconZone[] = [];
  if (entry.kind === "item") zones = itemIconZones(entry.item);
  if (entry.kind === "character") zones = characterIconZones(entry.character, state);
  if (entry.kind === "location") zones = locationIconZones(entry.location);
  if (entry.kind === "blueprint") {
    zones = blueprintIconZones(entry.blueprint, state.goodsHave);
  }
  if (entry.kind === "quest" && !entry.quest.done) {
    zones = questGoodSpots(entry.quest).map(({ good, cx, cy, size }) => ({
      box: {
        left: cx - size / 2,
        top: cy - size / 2,
        right: cx + size / 2,
        bottom: cy + size / 2 + 40,
      },
      ...blueprintGoodTip(good, state.goodsHave?.[good.itemId] ?? 0),
    }));
  }
  return iconTipAt(zones, u * FRAME_FACE.width, (1 - v) * FRAME_FACE.height);
}
