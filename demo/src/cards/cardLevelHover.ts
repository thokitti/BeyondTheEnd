/** Level-badge hover: hit the painted well and list the card’s face stats. */

import {
  armorStaticWell,
  armorXpWell,
  isArmorStatic,
} from "../armorFrame";
import { BLUEPRINT_LEVEL_WELL, type BlueprintCard } from "../blueprintData";
import type { CatalogCard } from "../cardCatalog";
import { FRAME_FACE, FRAME_LAYOUT, QUALITY_STEPS } from "../cardFrame";
import {
  CHARACTER_SKILL_GROUPS,
  type CharacterCard,
} from "../characterData";
import {
  characterArmorTotal,
  characterFaceStats,
  characterMaxHealth,
  formatCharacterHealth,
  type CharacterFaceVitals,
} from "../characterFace";
import { itemCompareStats } from "../itemCompare";
import type { ItemCard } from "../itemData";
import type { StarterLocation } from "../locationData";
import { seriesStaticWell } from "../seriesFrame";
import { CRUDE_XP_WELL } from "./paintCardLevel";

export type CardLevelTip = {
  title: string;
  detail: string;
};

const WELL_HIT_R = 52;
const CHAR_XP_HIT_R = 76;
const CHAR_BADGE_HIT_R = 78;

function qualityName(
  quality:
    | ItemCard["quality"]
    | StarterLocation["quality"]
    | CharacterCard["quality"]
    | BlueprintCard["quality"],
): string {
  return QUALITY_STEPS.find((step) => step.id === quality)?.label ?? quality;
}

function itemTypeLabel(item: ItemCard): string {
  if (item.id.startsWith("item.helmet.")) return "Helmet";
  if (item.id.startsWith("item.backpack.")) return "Backpack";
  if (item.id.startsWith("item.ammo.")) return "Ammo";
  if (item.id.startsWith("item.bulk.")) return "Bulk";
  if (item.slotLabel === "Ranged") return "Ranged";
  if (item.slotLabel === "Melee") return "Melee";
  return item.slotLabel.split("·")[0]?.trim() || "Item";
}

function hitCircle(
  x: number,
  y: number,
  cx: number,
  cy: number,
  r: number,
): boolean {
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function formatRows(rows: string[]): string {
  return rows.join("\n");
}

export function itemLevelTooltip(item: ItemCard): CardLevelTip {
  const extras = itemCompareStats(item).filter(
    (stat) => stat.key !== "quality" && stat.key !== "level",
  );
  const rows = [
    `Level: ${item.level}`,
    `Type: ${itemTypeLabel(item)}`,
    `Quality: ${qualityName(item.quality)}`,
  ];
  if (item.id.startsWith("item.bulk.")) {
    rows.push(`Goods: ${item.slotLabel}`);
  }
  if (item.edible) {
    rows.push("Edible");
    rows.push(`Food value: ${item.foodValue ?? 0}`);
  }
  for (const stat of extras) {
    rows.push(`${stat.label}: ${stat.value}`);
  }
  return { title: item.name, detail: formatRows(rows) };
}

export function blueprintLevelTooltip(card: BlueprintCard): CardLevelTip {
  return {
    title: card.name,
    detail: formatRows([
      `Level: ${card.level}`,
      "Type: Blueprint",
      `Quality: ${qualityName(card.quality)}`,
      `Uses: ${card.usesLeft}`,
    ]),
  };
}

export function locationLevelTooltip(loc: StarterLocation): CardLevelTip {
  return {
    title: loc.name,
    detail: formatRows([
      `Level: ${loc.level}`,
      "Type: Location",
      `Quality: ${qualityName(loc.quality)}`,
      `Theme: ${loc.theme}`,
    ]),
  };
}

export function characterLevelTooltip(
  card: CharacterCard,
  kit: readonly (ItemCard | null)[] = [],
  ammoPacks: readonly ItemCard[] = [],
  vitals?: CharacterFaceVitals,
): CardLevelTip {
  const xp = Math.round(Math.max(0, Math.min(1, card.xpProgress)) * 100);
  const stats = characterFaceStats(card, kit, ammoPacks, vitals);
  const maxHealth = vitals?.maxHealth ?? characterMaxHealth(card);
  const health = vitals?.health ?? maxHealth;
  const rows = [
    `Level: ${card.level}`,
    "Type: Character",
    `Quality: ${qualityName(card.quality)}`,
    `XP: ${xp}%`,
    `Can equip: level ${card.level} and below`,
    `Health: ${formatCharacterHealth(health)} / ${formatCharacterHealth(maxHealth)}`,
    `Armor: ${characterArmorTotal(kit)}`,
    ...stats
      .filter((stat) => stat.key !== "health" && stat.key !== "armor")
      .map((stat) => `${stat.label}: ${stat.value}`),
    ...CHARACTER_SKILL_GROUPS.map(
      (group) => `${group.label}: ${card.groups[group.id]}`,
    ),
  ];
  return { title: card.name, detail: formatRows(rows) };
}

export function catalogLevelTooltip(
  entry: CatalogCard,
  kit: readonly (ItemCard | null)[] = [],
  ammoPacks: readonly ItemCard[] = [],
  vitals?: CharacterFaceVitals,
): CardLevelTip | null {
  if (entry.kind === "item") return itemLevelTooltip(entry.item);
  if (entry.kind === "location") return locationLevelTooltip(entry.location);
  if (entry.kind === "blueprint") return blueprintLevelTooltip(entry.blueprint);
  if (entry.kind === "character") {
    return characterLevelTooltip(entry.character, kit, ammoPacks, vitals);
  }
  return null;
}

export function itemLevelHitFace(x: number, y: number, item: ItemCard): boolean {
  const well = seriesStaticWell("item", item.quality);
  return hitCircle(x, y, well.cx, well.cy, WELL_HIT_R);
}

export function locationLevelHitFace(
  x: number,
  y: number,
  loc: StarterLocation,
): boolean {
  const well = seriesStaticWell("location", loc.quality);
  return hitCircle(x, y, well.cx, well.cy, WELL_HIT_R);
}

export function blueprintLevelHitFace(x: number, y: number): boolean {
  return hitCircle(
    x,
    y,
    BLUEPRINT_LEVEL_WELL.cx,
    BLUEPRINT_LEVEL_WELL.cy,
    BLUEPRINT_LEVEL_WELL.r,
  );
}

function characterLevelWell(card: CharacterCard): {
  cx: number;
  cy: number;
  r: number;
} {
  if (card.frameSeries === "character.armor") {
    if (isArmorStatic(card.armorHardware)) {
      const well = armorStaticWell(card.quality);
      return { cx: well.cx, cy: well.cy, r: WELL_HIT_R };
    }
    const well = armorXpWell(card.quality, card.side);
    return { cx: well.cx, cy: well.cy, r: CHAR_XP_HIT_R };
  }
  if (card.quality === "crude") {
    return { cx: CRUDE_XP_WELL.cx, cy: CRUDE_XP_WELL.cy, r: CHAR_XP_HIT_R };
  }
  const box = FRAME_LAYOUT.characterLevel;
  return {
    cx: (box.left + box.right) / 2,
    cy: (box.top + box.bottom) / 2,
    r: CHAR_BADGE_HIT_R,
  };
}

export function characterLevelHitFace(
  x: number,
  y: number,
  card: CharacterCard,
): boolean {
  const well = characterLevelWell(card);
  return hitCircle(x, y, well.cx, well.cy, well.r);
}

export function catalogLevelHitFace(
  entry: CatalogCard,
  x: number,
  y: number,
): boolean {
  if (entry.kind === "item") return itemLevelHitFace(x, y, entry.item);
  if (entry.kind === "location") {
    return locationLevelHitFace(x, y, entry.location);
  }
  if (entry.kind === "blueprint") return blueprintLevelHitFace(x, y);
  if (entry.kind === "character") {
    return characterLevelHitFace(x, y, entry.character);
  }
  return false;
}

export function catalogLevelHitUv(
  entry: CatalogCard,
  u: number,
  v: number,
): boolean {
  return catalogLevelHitFace(
    entry,
    u * FRAME_FACE.width,
    (1 - v) * FRAME_FACE.height,
  );
}

export function canvasFacePoint(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
): { x: number; y: number } | null {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  return {
    x: ((clientX - rect.left) / rect.width) * FRAME_FACE.width,
    y: ((clientY - rect.top) / rect.height) * FRAME_FACE.height,
  };
}

/** DOM hot zones show their own tooltip, so the board leaves them alone. */
export function pointerOverDomHotZone(
  clientX: number,
  clientY: number,
): boolean {
  const el = document.elementFromPoint(clientX, clientY);
  return Boolean(el?.closest(".hotzone"));
}
