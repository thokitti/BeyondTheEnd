/** Side-by-side kit-item stats for the occupied-slot compare popup. */

import { QUALITY_STEPS } from "./cardFrame";
import {
  ammoPackSize,
  ammoRemaining,
  isAmmoItem,
  isWeaponItem,
  type ItemCard,
  weaponFaceStats,
} from "./itemData";
import {
  HELMET_ARMOR_SHARE,
  armorValue,
  formatCombatNumber,
  travelingBackpackBonuses,
  workPackExtraTools,
} from "./itemLevel";

export type ItemCompareStat = {
  key: string;
  label: string;
  value: string;
  score: number | null;
};

export type ItemCompareSide = {
  name: string;
  stats: ItemCompareStat[];
};

export type ItemCompareModel = {
  slotLabel: string;
  equipped: ItemCompareSide;
  held: ItemCompareSide;
  rows: {
    key: string;
    label: string;
    equipped: ItemCompareStat | null;
    held: ItemCompareStat | null;
  }[];
};

function qualityScore(quality: ItemCard["quality"]): number {
  return QUALITY_STEPS.findIndex((step) => step.id === quality);
}

function qualityName(item: ItemCard): string {
  return (
    QUALITY_STEPS.find((step) => step.id === item.quality)?.label ??
    item.qualityLabel.replace(/\s+quality$/i, "")
  );
}

function signed(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

export function itemCompareStats(item: ItemCard): ItemCompareStat[] {
  const stats: ItemCompareStat[] = [
    {
      key: "quality",
      label: "Quality",
      value: qualityName(item),
      score: qualityScore(item.quality),
    },
    {
      key: "level",
      label: "Level",
      value: String(item.level),
      score: item.level,
    },
  ];

  if (isAmmoItem(item)) {
    stats.push({
      key: "remaining",
      label: "Remaining",
      value: `${ammoRemaining(item)}/${ammoPackSize(item)}`,
      score: ammoRemaining(item),
    });
    return stats;
  }

  if (isWeaponItem(item)) {
    for (const stat of weaponFaceStats(item)) {
      stats.push({
        key: stat.key,
        label: stat.label,
        value: stat.value,
        score: stat.score,
      });
    }
    return stats;
  }

  if (item.id.startsWith("item.helmet.")) {
    const modifier = item.modifier ?? 0;
    const armor = armorValue(item.level, HELMET_ARMOR_SHARE, modifier);
    stats.push({
      key: "armor",
      label: "Armor",
      value: formatCombatNumber(armor),
      score: armor,
    });
    return stats;
  }

  if (item.id === "item.backpack.traveling-backpack") {
    const bonus = travelingBackpackBonuses(item.level);
    stats.push(
      {
        key: "scavenge",
        label: "Scavenge",
        value: signed(bonus.scavenge),
        score: bonus.scavenge,
      },
      {
        key: "rations",
        label: "Rations",
        value: signed(bonus.rations),
        score: bonus.rations,
      },
      {
        key: "medkits",
        label: "Medkits",
        value: signed(bonus.medkits),
        score: bonus.medkits,
      },
    );
    return stats;
  }

  if (item.id === "item.backpack.work-pack") {
    const extra = workPackExtraTools(item.level);
    stats.push({
      key: "tools",
      label: "Tools",
      value: extra == null ? "TBD" : signed(extra),
      score: extra,
    });
    return stats;
  }

  const bits = item.slotLabel
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean);
  if (bits.length > 1) {
    stats.push({
      key: "slot",
      label: bits[0] ?? "Slot",
      value: bits.slice(1).join(" · "),
      score: null,
    });
  }
  return stats;
}

function slotLabelFor(item: ItemCard): string {
  return item.slotLabel.split("·")[0]?.trim() || "Item";
}

export function buildItemCompare(
  equipped: ItemCard,
  held: ItemCard,
): ItemCompareModel {
  const equippedStats = itemCompareStats(equipped);
  const heldStats = itemCompareStats(held);
  const keys: string[] = [];
  for (const stat of [...equippedStats, ...heldStats]) {
    if (!keys.includes(stat.key)) keys.push(stat.key);
  }
  return {
    slotLabel: slotLabelFor(held) || slotLabelFor(equipped),
    equipped: { name: equipped.cardLabel, stats: equippedStats },
    held: { name: held.cardLabel, stats: heldStats },
    rows: keys.map((key) => {
      const left = equippedStats.find((stat) => stat.key === key) ?? null;
      const right = heldStats.find((stat) => stat.key === key) ?? null;
      return {
        key,
        label: left?.label ?? right?.label ?? key,
        equipped: left,
        held: right,
      };
    }),
  };
}

/** Missing stats ("—" / none) compare as 0. Non-numeric values stay uncolored. */
function compareScore(stat: ItemCompareStat | null): number | null {
  if (!stat) return 0;
  if (stat.score == null || !Number.isFinite(stat.score)) return null;
  return stat.score;
}

export function compareTone(
  equipped: ItemCompareStat | null,
  held: ItemCompareStat | null,
): "better" | "worse" | "same" | "none" {
  const equippedScore = compareScore(equipped);
  const heldScore = compareScore(held);
  if (equippedScore == null || heldScore == null) {
    return "none";
  }
  if (heldScore > equippedScore) return "better";
  if (heldScore < equippedScore) return "worse";
  return "same";
}
