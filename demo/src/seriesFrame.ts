import type { CardQuality, CardTypeId, FrameBox } from "./cardFrame";

/** Iron Man color series for Location, Item, and Event. Blueprints stay on paper frames. */
export type IronManTypeId = "location" | "item" | "event";

export const IRON_MAN_TYPE_SERIES: Record<
  IronManTypeId,
  { id: `${IronManTypeId}.armor`; name: string; color: string }
> = {
  location: { id: "location.armor", name: "Iron Man brown", color: "brown" },
  item: { id: "item.armor", name: "Iron Man yellow", color: "yellow" },
  event: { id: "event.armor", name: "Iron Man rust", color: "rust" },
};

export function isIronManTypeSeries(seriesId: string): boolean {
  return seriesId === "location.armor" || seriesId === "item.armor" || seriesId === "event.armor";
}

export function ironManTypeFromSeries(seriesId: string): IronManTypeId | null {
  if (seriesId === "location.armor") return "location";
  if (seriesId === "item.armor") return "item";
  if (seriesId === "event.armor") return "event";
  return null;
}

const LOCATION_STATIC_LAYOUT: Record<CardQuality, { name: FrameBox; art: FrameBox; rules: FrameBox; theme: FrameBox; io: FrameBox }> = {
  crude: { name: { left: 54, top: 66, right: 559, bottom: 155 }, art: { left: 46, top: 185, right: 705, bottom: 542 }, rules: { left: 48, top: 591, right: 701, bottom: 960 }, theme: { left: 60, top: 603, right: 689, bottom: 745 }, io: { left: 60, top: 751, right: 689, bottom: 952 } },
  plain: { name: { left: 60, top: 66, right: 560, bottom: 157 }, art: { left: 47, top: 184, right: 719, bottom: 543 }, rules: { left: 55, top: 593, right: 711, bottom: 961 }, theme: { left: 67, top: 605, right: 699, bottom: 748 }, io: { left: 67, top: 754, right: 699, bottom: 953 } },
  good: { name: { left: 59, top: 72, right: 560, bottom: 161 }, art: { left: 46, top: 184, right: 719, bottom: 546 }, rules: { left: 54, top: 590, right: 712, bottom: 963 }, theme: { left: 66, top: 602, right: 700, bottom: 747 }, io: { left: 66, top: 753, right: 700, bottom: 955 } },
  superior: { name: { left: 62, top: 67, right: 560, bottom: 150 }, art: { left: 48, top: 177, right: 720, bottom: 543 }, rules: { left: 56, top: 590, right: 712, bottom: 965 }, theme: { left: 68, top: 602, right: 700, bottom: 748 }, io: { left: 68, top: 754, right: 700, bottom: 957 } },
  pristine: { name: { left: 62, top: 67, right: 560, bottom: 149 }, art: { left: 47, top: 176, right: 720, bottom: 543 }, rules: { left: 56, top: 589, right: 711, bottom: 963 }, theme: { left: 68, top: 601, right: 699, bottom: 746 }, io: { left: 68, top: 752, right: 699, bottom: 955 } },
};

const LOCATION_STATIC_WELL: Record<CardQuality, { cx: number; cy: number }> = {
  crude: { cx: 657.9, cy: 103.91 },
  plain: { cx: 664.62, cy: 105.15 },
  good: { cx: 662.61, cy: 109.8 },
  superior: { cx: 666.37, cy: 103.11 },
  pristine: { cx: 666.38, cy: 104.76 },
};

const LOCATION_BACK_FIELD: Record<CardQuality, FrameBox> = {
  crude: { left: 49, top: 65, right: 716, bottom: 963 },
  plain: { left: 52, top: 65, right: 715, bottom: 962 },
  good: { left: 55, top: 74, right: 712, bottom: 964 },
  superior: { left: 55, top: 69, right: 712, bottom: 965 },
  pristine: { left: 53, top: 63, right: 714, bottom: 965 },
};

const ITEM_STATIC_LAYOUT: Record<CardQuality, { name: FrameBox; art: FrameBox; rules: FrameBox; theme: FrameBox; io: FrameBox }> = {
  crude: { name: { left: 54, top: 66, right: 559, bottom: 155 }, art: { left: 46, top: 185, right: 705, bottom: 542 }, rules: { left: 48, top: 591, right: 701, bottom: 960 }, theme: { left: 60, top: 603, right: 689, bottom: 745 }, io: { left: 60, top: 751, right: 689, bottom: 952 } },
  plain: { name: { left: 60, top: 66, right: 560, bottom: 155 }, art: { left: 47, top: 183, right: 719, bottom: 542 }, rules: { left: 55, top: 593, right: 712, bottom: 960 }, theme: { left: 67, top: 605, right: 700, bottom: 747 }, io: { left: 67, top: 753, right: 700, bottom: 952 } },
  good: { name: { left: 59, top: 72, right: 560, bottom: 161 }, art: { left: 47, top: 184, right: 720, bottom: 547 }, rules: { left: 54, top: 591, right: 712, bottom: 964 }, theme: { left: 66, top: 603, right: 700, bottom: 748 }, io: { left: 66, top: 754, right: 700, bottom: 956 } },
  superior: { name: { left: 61, top: 66, right: 560, bottom: 151 }, art: { left: 47, top: 178, right: 721, bottom: 545 }, rules: { left: 56, top: 590, right: 712, bottom: 966 }, theme: { left: 68, top: 602, right: 700, bottom: 748 }, io: { left: 68, top: 754, right: 700, bottom: 958 } },
  pristine: { name: { left: 61, top: 67, right: 560, bottom: 150 }, art: { left: 48, top: 177, right: 719, bottom: 544 }, rules: { left: 56, top: 590, right: 711, bottom: 963 }, theme: { left: 68, top: 602, right: 699, bottom: 747 }, io: { left: 68, top: 753, right: 699, bottom: 955 } },
};

const ITEM_STATIC_WELL: Record<CardQuality, { cx: number; cy: number }> = {
  crude: { cx: 657.92, cy: 103.9 },
  plain: { cx: 664.89, cy: 105.26 },
  good: { cx: 662.39, cy: 110.31 },
  superior: { cx: 666.69, cy: 102.86 },
  pristine: { cx: 665.97, cy: 105.02 },
};

const ITEM_BACK_FIELD: Record<CardQuality, FrameBox> = {
  crude: { left: 49, top: 64, right: 716, bottom: 963 },
  plain: { left: 51, top: 65, right: 715, bottom: 964 },
  good: { left: 54, top: 73, right: 713, bottom: 965 },
  superior: { left: 55, top: 69, right: 713, bottom: 965 },
  pristine: { left: 53, top: 63, right: 714, bottom: 966 },
};

const EVENT_STATIC_LAYOUT: Record<CardQuality, { name: FrameBox; art: FrameBox; rules: FrameBox; theme: FrameBox; io: FrameBox }> = {
  crude: { name: { left: 54, top: 66, right: 559, bottom: 155 }, art: { left: 46, top: 185, right: 705, bottom: 542 }, rules: { left: 48, top: 591, right: 701, bottom: 960 }, theme: { left: 60, top: 603, right: 689, bottom: 745 }, io: { left: 60, top: 751, right: 689, bottom: 952 } },
  plain: { name: { left: 59, top: 67, right: 560, bottom: 156 }, art: { left: 46, top: 184, right: 720, bottom: 543 }, rules: { left: 54, top: 592, right: 712, bottom: 961 }, theme: { left: 66, top: 604, right: 700, bottom: 747 }, io: { left: 66, top: 753, right: 700, bottom: 953 } },
  good: { name: { left: 58, top: 71, right: 560, bottom: 161 }, art: { left: 46, top: 184, right: 721, bottom: 548 }, rules: { left: 54, top: 590, right: 713, bottom: 964 }, theme: { left: 66, top: 602, right: 701, bottom: 747 }, io: { left: 66, top: 753, right: 701, bottom: 956 } },
  superior: { name: { left: 61, top: 66, right: 560, bottom: 151 }, art: { left: 47, top: 177, right: 721, bottom: 544 }, rules: { left: 56, top: 589, right: 712, bottom: 965 }, theme: { left: 68, top: 601, right: 700, bottom: 747 }, io: { left: 68, top: 753, right: 700, bottom: 957 } },
  pristine: { name: { left: 62, top: 68, right: 560, bottom: 150 }, art: { left: 47, top: 178, right: 720, bottom: 543 }, rules: { left: 56, top: 591, right: 711, bottom: 963 }, theme: { left: 68, top: 603, right: 699, bottom: 747 }, io: { left: 68, top: 753, right: 699, bottom: 955 } },
};

const EVENT_STATIC_WELL: Record<CardQuality, { cx: number; cy: number }> = {
  crude: { cx: 657.92, cy: 103.91 },
  plain: { cx: 664.99, cy: 105.53 },
  good: { cx: 662.5, cy: 109.87 },
  superior: { cx: 666.46, cy: 102.46 },
  pristine: { cx: 666.24, cy: 105.08 },
};

const EVENT_BACK_FIELD: Record<CardQuality, FrameBox> = {
  crude: { left: 49, top: 65, right: 716, bottom: 963 },
  plain: { left: 53, top: 65, right: 714, bottom: 962 },
  good: { left: 53, top: 72, right: 712, bottom: 965 },
  superior: { left: 55, top: 68, right: 712, bottom: 965 },
  pristine: { left: 54, top: 62, right: 713, bottom: 965 },
};

const STATIC_LAYOUT = {
  location: LOCATION_STATIC_LAYOUT,
  item: ITEM_STATIC_LAYOUT,
  event: EVENT_STATIC_LAYOUT,
} as const;

const STATIC_WELL = {
  location: LOCATION_STATIC_WELL,
  item: ITEM_STATIC_WELL,
  event: EVENT_STATIC_WELL,
} as const;

const BACK_FIELD = {
  location: LOCATION_BACK_FIELD,
  item: ITEM_BACK_FIELD,
  event: EVENT_BACK_FIELD,
} as const;

export function seriesStaticFrameSrc(typeId: IronManTypeId, quality: CardQuality): string {
  return `/art/frame/series-${typeId}-${quality}-static.webp`;
}

export function seriesStaticPaperSrc(typeId: IronManTypeId, quality: CardQuality): string {
  return `/art/frame/series-${typeId}-${quality}-static-paper.webp`;
}

export function seriesBackFrameSrc(typeId: IronManTypeId, quality: CardQuality): string {
  return `/art/frame/series-${typeId}-${quality}-back.webp`;
}

export function seriesBackPaperSrc(typeId: IronManTypeId, quality: CardQuality): string {
  return `/art/frame/series-${typeId}-${quality}-back-paper.webp`;
}

export function seriesStaticLayout(typeId: IronManTypeId, quality: CardQuality) {
  return STATIC_LAYOUT[typeId][quality];
}

export function seriesStaticWell(typeId: IronManTypeId, quality: CardQuality) {
  return STATIC_WELL[typeId][quality];
}

export function seriesBackField(typeId: IronManTypeId, quality: CardQuality) {
  return BACK_FIELD[typeId][quality];
}

export function isIronManLiveType(typeId: CardTypeId): typeId is IronManTypeId {
  return typeId === "location" || typeId === "item" || typeId === "event";
}

export function seriesWellBox(
  well: { cx: number; cy: number },
  half = 46,
): FrameBox {
  return {
    left: well.cx - half,
    top: well.cy - half,
    right: well.cx + half,
    bottom: well.cy + half,
  };
}

