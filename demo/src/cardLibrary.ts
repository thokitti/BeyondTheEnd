/**
 * Card library: components form templates; cards use a template setup.
 *
 * Face stack for standard series: paper (quality) → plate → punched frame → text.
 * Whitepaper blueprints: shared paper → individual corner caps → text.
 * Older paper blueprint mockups still ship as composed faces.
 */

import {
  CARD_TYPE_COLOR,
  CARD_TYPE_STEPS,
  FRAME_FACE,
  FRAME_LAYOUT,
  QUALITY_STEPS,
  frameSrc,
  paperSrc,
  qualityLabel,
  type CardQuality,
  type CardTypeId,
  type FrameBox,
} from "./cardFrame";
import {
  ARMOR_CRUDE_FRAME_SRC,
  ARMOR_GOOD_FRAME_SRC,
  ARMOR_LAYOUT,
  ARMOR_PLAIN_FRAME_SRC,
  ARMOR_PRISTINE_FRAME_SRC,
  ARMOR_PRISTINE_BACK_FRAME_SRC,
  ARMOR_PRISTINE_STATIC_FRAME_SRC,
  ARMOR_SUPERIOR_FRAME_SRC,
  armorBackFrameSrc,
  armorStaticFrameSrc,
  armorXpFrameSrc,
  armorXpPaperSrc,
  hasArmorXpFrame,
  isArmorSeries,
} from "./armorFrame";
import {
  ironManTypeFromSeries,
  seriesStaticFrameSrc,
  seriesStaticLayout,
  seriesStaticPaperSrc,
} from "./seriesFrame";

export type TemplateSeriesId =
  | "standard.character"
  | "standard.location"
  | "standard.item"
  | "standard.event"
  | "standard.blueprint"
  | "blueprint.cyanotype"
  | "blueprint.whiteprint"
  | "blueprint.whitepaper"
  | "blueprint.found"
  | "blueprint.soft"
  | "character.armor"
  | "location.armor"
  | "item.armor"
  | "event.armor";

export type TemplateCompose = "standard" | "paper-face" | "paper-corners";

export type CornerSeat = "tl" | "tr" | "bl" | "br";
export type WhitepaperMetal = "steel" | "copper" | "silver" | "gold";

export const CORNER_SEATS: CornerSeat[] = ["tl", "tr", "bl", "br"];
export const WHITEPAPER_METALS: WhitepaperMetal[] = [
  "steel",
  "copper",
  "silver",
  "gold",
];

/** Quality only changes the corner metal. Crude stays blank. */
export const WHITEPAPER_QUALITY_METAL: Record<
  CardQuality,
  WhitepaperMetal | null
> = {
  crude: null,
  plain: "steel",
  good: "copper",
  superior: "silver",
  pristine: "gold",
};

export type TemplateSeries = {
  id: TemplateSeriesId;
  name: string;
  family: "standard" | "blueprint-paper" | "character-armor" | "iron-man";
  typeId: CardTypeId;
  compose: TemplateCompose;
  /** Working default for this card type until a series is chosen. */
  liveDefault: boolean;
};

export type GalleryBackground = {
  id: string;
  name: string;
  cssColor: string;
  imageSrc?: string;
};

export type LibraryComponent = {
  id: string;
  name: string;
  kind: "mat" | "paper" | "cornerCap" | "frame";
  src?: string;
  cssColor?: string;
  caption: string;
};

export const TEMPLATE_ASSET_ROOT = "/art/templates";

export const TEMPLATE_SERIES: TemplateSeries[] = [
  {
    id: "standard.character",
    name: "Olive standard",
    family: "standard",
    typeId: "character",
    compose: "standard",
    liveDefault: false,
  },
  {
    id: "standard.location",
    name: "Brown standard",
    family: "standard",
    typeId: "location",
    compose: "standard",
    liveDefault: false,
  },
  {
    id: "standard.item",
    name: "Yellow standard",
    family: "standard",
    typeId: "item",
    compose: "standard",
    liveDefault: false,
  },
  {
    id: "standard.event",
    name: "Rust standard",
    family: "standard",
    typeId: "event",
    compose: "standard",
    liveDefault: false,
  },
  {
    id: "standard.blueprint",
    name: "Blue standard",
    family: "standard",
    typeId: "blueprint",
    compose: "standard",
    liveDefault: false,
  },
  {
    id: "blueprint.cyanotype",
    name: "Blueprint cyanotype paper",
    family: "blueprint-paper",
    typeId: "blueprint",
    compose: "paper-face",
    liveDefault: false,
  },
  {
    id: "blueprint.whiteprint",
    name: "Blueprint whiteprint paper",
    family: "blueprint-paper",
    typeId: "blueprint",
    compose: "paper-face",
    liveDefault: false,
  },
  {
    id: "blueprint.whitepaper",
    name: "Blueprint whitepaper",
    family: "blueprint-paper",
    typeId: "blueprint",
    compose: "paper-corners",
    liveDefault: true,
  },
  {
    id: "blueprint.found",
    name: "Blueprint found cyanotype",
    family: "blueprint-paper",
    typeId: "blueprint",
    compose: "paper-face",
    liveDefault: false,
  },
  {
    id: "blueprint.soft",
    name: "Blueprint soft cyanotype",
    family: "blueprint-paper",
    typeId: "blueprint",
    compose: "paper-face",
    liveDefault: false,
  },
  {
    id: "character.armor",
    name: "Iron Man green",
    family: "character-armor",
    typeId: "character",
    compose: "standard",
    liveDefault: true,
  },
  {
    id: "location.armor",
    name: "Iron Man brown",
    family: "iron-man",
    typeId: "location",
    compose: "standard",
    liveDefault: true,
  },
  {
    id: "item.armor",
    name: "Iron Man yellow",
    family: "iron-man",
    typeId: "item",
    compose: "standard",
    liveDefault: true,
  },
  {
    id: "event.armor",
    name: "Iron Man rust",
    family: "iron-man",
    typeId: "event",
    compose: "standard",
    liveDefault: true,
  },
];

export const GALLERY_BACKGROUNDS: GalleryBackground[] = [
  { id: "dark", name: "Dark lab", cssColor: "#0e1010" },
  {
    id: "grass",
    name: "Grass",
    cssColor: "#2a3324",
    imageSrc: "/art/mat/ground/grass-v1.webp",
  },
  {
    id: "dirt",
    name: "Dirt",
    cssColor: "#3a2e24",
    imageSrc: "/art/mat/ground/dirt-v1.webp",
  },
  {
    id: "asphalt",
    name: "Asphalt",
    cssColor: "#2c2e30",
    imageSrc: "/art/mat/ground/asphalt-v1.webp",
  },
  {
    id: "apron",
    name: "Ruin apron",
    cssColor: "#3a3834",
    imageSrc: "/art/mat/apron/apron-base-v1.webp",
  },
];

/** Working layout for paper-face series until each master is measured. */
export const PAPER_FACE_LAYOUT = {
  art: { left: 72, top: 188, right: 696, bottom: 548 },
  name: { left: 96, top: 78, right: 672, bottom: 162 },
  rules: { left: 96, top: 620, right: 672, bottom: 930 },
} as const satisfies Record<string, FrameBox>;

export function seriesById(id: TemplateSeriesId): TemplateSeries {
  const series = TEMPLATE_SERIES.find((entry) => entry.id === id);
  if (!series) throw new Error(`Unknown template series ${id}`);
  return series;
}

export function defaultSeriesForType(typeId: CardTypeId): TemplateSeries {
  const series = TEMPLATE_SERIES.find(
    (entry) => entry.liveDefault && entry.typeId === typeId,
  );
  if (!series) throw new Error(`No live template series for ${typeId}`);
  return series;
}

export function paperFaceSrc(
  seriesId: TemplateSeriesId,
  quality: CardQuality,
): string {
  if (seriesId === "blueprint.whitepaper") return whitepaperPaperSrc();
  const slug = seriesId.replace("blueprint.", "");
  return `${TEMPLATE_ASSET_ROOT}/${slug}-${quality}-keyed.webp`;
}

export function whitepaperPaperSrc(): string {
  return `${TEMPLATE_ASSET_ROOT}/whitepaper-keyed.webp`;
}

export function whitepaperMetalForQuality(
  quality: CardQuality,
): WhitepaperMetal | null {
  return WHITEPAPER_QUALITY_METAL[quality];
}

export function whitepaperCornerSrc(
  metal: WhitepaperMetal,
  seat: CornerSeat,
): string {
  return `${TEMPLATE_ASSET_ROOT}/whitepaper-corner-${metal}-${seat}.webp`;
}

export function whitepaperCornerCropSrc(
  metal: WhitepaperMetal,
  seat: CornerSeat,
): string {
  return `${TEMPLATE_ASSET_ROOT}/whitepaper-corner-${metal}-${seat}-crop.webp`;
}

export function whitepaperCornerSrcs(quality: CardQuality): string[] {
  const metal = whitepaperMetalForQuality(quality);
  if (!metal) return [];
  return CORNER_SEATS.map((seat) => whitepaperCornerSrc(metal, seat));
}

export function cornerCapSrc(
  seriesId: TemplateSeriesId,
  quality: CardQuality,
): string {
  if (seriesId === "blueprint.whitepaper") {
    const metal = whitepaperMetalForQuality(quality);
    return metal
      ? whitepaperCornerCropSrc(metal, "tl")
      : whitepaperPaperSrc();
  }
  if (seriesId.startsWith("blueprint.")) {
    const slug = seriesId.replace("blueprint.", "");
    return `${TEMPLATE_ASSET_ROOT}/${slug}-${quality}-corners.webp`;
  }
  return `${TEMPLATE_ASSET_ROOT}/standard-${quality}-corners.webp`;
}

export function templateFaceSrc(
  series: TemplateSeries,
  quality: CardQuality,
): string {
  if (isArmorSeries(series.id)) {
    if (!hasArmorXpFrame(quality)) {
      throw new Error(`Iron Man green has no ${quality} frame yet`);
    }
    return armorXpFrameSrc(quality);
  }
  const ironType = ironManTypeFromSeries(series.id);
  if (ironType) return seriesStaticFrameSrc(ironType, quality);
  if (series.compose === "paper-face" || series.compose === "paper-corners") {
    return paperFaceSrc(series.id, quality);
  }
  return frameSrc(series.typeId, quality);
}

export function templatePaperSrc(
  series: TemplateSeries,
  quality: CardQuality,
): string {
  if (isArmorSeries(series.id)) return armorXpPaperSrc(quality);
  const ironType = ironManTypeFromSeries(series.id);
  if (ironType) return seriesStaticPaperSrc(ironType, quality);
  return paperSrc(quality);
}

export function layoutForSeries(
  series: TemplateSeries,
  quality: CardQuality = "plain",
): {
  art: FrameBox;
  name: FrameBox;
  rules: FrameBox;
} {
  if (series.compose === "paper-face" || series.compose === "paper-corners") {
    return PAPER_FACE_LAYOUT;
  }
  if (isArmorSeries(series.id)) {
    return {
      art: ARMOR_LAYOUT.art,
      name: ARMOR_LAYOUT.name,
      rules: ARMOR_LAYOUT.rules,
    };
  }
  const ironType = ironManTypeFromSeries(series.id);
  if (ironType) {
    const layout = seriesStaticLayout(ironType, quality);
    return { art: layout.art, name: layout.name, rules: layout.rules };
  }
  return {
    art: FRAME_LAYOUT.art,
    name: FRAME_LAYOUT.name,
    rules: FRAME_LAYOUT.rules,
  };
}

export function backgroundById(id: string): GalleryBackground {
  return (
    GALLERY_BACKGROUNDS.find((entry) => entry.id === id) ?? GALLERY_BACKGROUNDS[0]
  );
}

export const MAT_COMPONENTS: LibraryComponent[] = GALLERY_BACKGROUNDS.map(
  (bg) => ({
    id: `component.background.${bg.id}`,
    name: bg.name,
    kind: "mat",
    src: bg.imageSrc,
    cssColor: bg.cssColor,
    caption: bg.id,
  }),
);

export const PAPER_COMPONENTS: LibraryComponent[] = [
  ...QUALITY_STEPS.map((step) => ({
    id: `component.paper.${step.id}`,
    name: `${step.label} paper`,
    kind: "paper" as const,
    src: paperSrc(step.id),
    caption: `paper-${step.id}`,
  })),
  {
    id: "component.paper.blueprint.whitepaper",
    name: "Whitepaper",
    kind: "paper",
    src: whitepaperPaperSrc(),
    caption: "whitepaper",
  },
];

export const CORNER_CAP_COMPONENTS: LibraryComponent[] = [
  ...QUALITY_STEPS.map((step) => ({
    id: `component.corner.standard.${step.id}`,
    name: `Standard ${step.label}`,
    kind: "cornerCap" as const,
    src: cornerCapSrc("standard.location", step.id),
    caption: qualityLabel(step.id),
  })),
  ...TEMPLATE_SERIES.filter(
    (series) =>
      series.family === "blueprint-paper" && series.id !== "blueprint.whitepaper",
  ).flatMap((series) =>
    QUALITY_STEPS.map((step) => ({
      id: `component.corner.${series.id}.${step.id}`,
      name: `${series.name} · ${step.label}`,
      kind: "cornerCap" as const,
      src: cornerCapSrc(series.id, step.id),
      caption: `${series.id}.${step.id}`,
    })),
  ),
  ...WHITEPAPER_METALS.flatMap((metal) =>
    CORNER_SEATS.map((seat) => ({
      id: `component.corner.blueprint.whitepaper.${metal}.${seat}`,
      name: `Whitepaper ${metal} · ${seat.toUpperCase()}`,
      kind: "cornerCap" as const,
      src: whitepaperCornerCropSrc(metal, seat),
      caption: `whitepaper-${metal}-${seat}`,
    })),
  ),
];

export const FRAME_COMPONENTS: LibraryComponent[] = [
  ...TEMPLATE_SERIES.filter((series) => series.family === "standard").flatMap(
    (series) =>
      QUALITY_STEPS.map((step) => ({
        id: `component.frame.${series.typeId}.${step.id}`,
        name: `${series.name} · ${step.label}`,
        kind: "frame" as const,
        src: frameSrc(series.typeId, step.id),
        caption: `${series.typeId}-${step.id}`,
      })),
  ),
  {
    id: "component.frame.character.armor.pristine",
    name: "Iron Man green · Pristine",
    kind: "frame",
    src: ARMOR_PRISTINE_FRAME_SRC,
    caption: "character-armor-pristine",
  },
  {
    id: "component.frame.character.armor.pristine.static",
    name: "Iron Man green · Pristine static",
    kind: "frame",
    src: ARMOR_PRISTINE_STATIC_FRAME_SRC,
    caption: "character-armor-pristine-static",
  },
  {
    id: "component.frame.character.armor.pristine.back",
    name: "Iron Man green · Pristine back",
    kind: "frame",
    src: ARMOR_PRISTINE_BACK_FRAME_SRC,
    caption: "character-armor-pristine-back",
  },
  {
    id: "component.frame.character.armor.crude",
    name: "Iron Man green · Crude",
    kind: "frame",
    src: ARMOR_CRUDE_FRAME_SRC,
    caption: "character-armor-crude",
  },
  {
    id: "component.frame.character.armor.plain",
    name: "Iron Man green · Plain",
    kind: "frame",
    src: ARMOR_PLAIN_FRAME_SRC,
    caption: "character-armor-plain",
  },
  {
    id: "component.frame.character.armor.good",
    name: "Iron Man green · Good",
    kind: "frame",
    src: ARMOR_GOOD_FRAME_SRC,
    caption: "character-armor-good",
  },
  {
    id: "component.frame.character.armor.superior",
    name: "Iron Man green · Superior",
    kind: "frame",
    src: ARMOR_SUPERIOR_FRAME_SRC,
    caption: "character-armor-superior",
  },
  {
    id: "component.frame.character.armor.crude.static",
    name: "Iron Man green · Crude static",
    kind: "frame",
    src: armorStaticFrameSrc("crude"),
    caption: "character-armor-crude-static",
  },
  {
    id: "component.frame.character.armor.plain.static",
    name: "Iron Man green · Plain static",
    kind: "frame",
    src: armorStaticFrameSrc("plain"),
    caption: "character-armor-plain-static",
  },
  {
    id: "component.frame.character.armor.good.static",
    name: "Iron Man green · Good static",
    kind: "frame",
    src: armorStaticFrameSrc("good"),
    caption: "character-armor-good-static",
  },
  {
    id: "component.frame.character.armor.superior.static",
    name: "Iron Man green · Superior static",
    kind: "frame",
    src: armorStaticFrameSrc("superior"),
    caption: "character-armor-superior-static",
  },
  {
    id: "component.frame.character.armor.crude.back",
    name: "Iron Man green · Crude back",
    kind: "frame",
    src: armorBackFrameSrc("crude"),
    caption: "character-armor-crude-back",
  },
  {
    id: "component.frame.character.armor.plain.back",
    name: "Iron Man green · Plain back",
    kind: "frame",
    src: armorBackFrameSrc("plain"),
    caption: "character-armor-plain-back",
  },
  {
    id: "component.frame.character.armor.good.back",
    name: "Iron Man green · Good back",
    kind: "frame",
    src: armorBackFrameSrc("good"),
    caption: "character-armor-good-back",
  },
  {
    id: "component.frame.character.armor.superior.back",
    name: "Iron Man green · Superior back",
    kind: "frame",
    src: armorBackFrameSrc("superior"),
    caption: "character-armor-superior-back",
  },
  ...(["location", "item", "event"] as const).flatMap((typeId) =>
    QUALITY_STEPS.flatMap((step) => [
      {
        id: `component.frame.${typeId}.armor.${step.id}.static`,
        name: `${typeId === "location" ? "Iron Man brown" : typeId === "item" ? "Iron Man yellow" : "Iron Man rust"} · ${step.label} static`,
        kind: "frame" as const,
        src: seriesStaticFrameSrc(typeId, step.id),
        caption: `${typeId}-armor-${step.id}-static`,
      },
      {
        id: `component.frame.${typeId}.armor.${step.id}.back`,
        name: `${typeId === "location" ? "Iron Man brown" : typeId === "item" ? "Iron Man yellow" : "Iron Man rust"} · ${step.label} back`,
        kind: "frame" as const,
        src: `/art/frame/series-${typeId}-${step.id}-back.webp`,
        caption: `${typeId}-armor-${step.id}-back`,
      },
    ]),
  ),
];


export { CARD_TYPE_COLOR, CARD_TYPE_STEPS, FRAME_FACE, QUALITY_STEPS };
