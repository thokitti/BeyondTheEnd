import type { CardQuality, FrameBox } from "./cardFrame";
import {
  PAINTED_BACK_FIELD,
  PAINTED_BACK_PAPER_SRC,
  PAINTED_LAYOUT,
  PAINTED_PAPER_SRC,
  PAINTED_WELL,
} from "./paintedFrame";
import {
  seriesBackField,
  seriesBackFrameSrc,
  seriesBackPaperSrc,
  seriesStaticFrameSrc,
  seriesStaticLayout,
  seriesStaticPaperSrc,
  seriesStaticWell,
} from "./seriesFrame";

/** Painted Location frames. Green ones are out there, amber ones are ours. */
export type LocationFrameId = "contours" | "anomaly" | "reactor" | "blastdoor";

export const LOCATION_FRAMES: readonly {
  id: LocationFrameId;
  label: string;
  use: "external" | "building";
}[] = [
  { id: "contours", label: "Living contours", use: "external" },
  { id: "anomaly", label: "Anomaly", use: "external" },
  { id: "reactor", label: "Reactor", use: "building" },
  { id: "blastdoor", label: "Blast door", use: "building" },
];

/** What a card needs to pick its frame. Without `frame` it keeps Iron Man brown. */
export type LocationFrameKey = { quality: CardQuality; frame?: LocationFrameId };

export function locationFrameSrc({ quality, frame }: LocationFrameKey): string {
  return frame
    ? `/art/frame/location-${frame}-${quality}-front.webp`
    : seriesStaticFrameSrc("location", quality);
}

export function locationPaperSrc({ quality, frame }: LocationFrameKey): string {
  return frame ? PAINTED_PAPER_SRC : seriesStaticPaperSrc("location", quality);
}

export function locationLayout({
  quality,
  frame,
}: LocationFrameKey): Record<"name" | "art" | "rules" | "theme" | "io", FrameBox> {
  return frame ? PAINTED_LAYOUT : seriesStaticLayout("location", quality);
}

export function locationWell({ quality, frame }: LocationFrameKey): { cx: number; cy: number } {
  return frame ? PAINTED_WELL : seriesStaticWell("location", quality);
}

export function locationBackFrameSrc({ quality, frame }: LocationFrameKey): string {
  return frame
    ? `/art/frame/location-${frame}-${quality}-back.webp`
    : seriesBackFrameSrc("location", quality);
}

export function locationBackPaperSrc({ quality, frame }: LocationFrameKey): string {
  return frame ? PAINTED_BACK_PAPER_SRC : seriesBackPaperSrc("location", quality);
}

export function locationBackField({ quality, frame }: LocationFrameKey): FrameBox {
  return frame ? PAINTED_BACK_FIELD : seriesBackField("location", quality);
}
