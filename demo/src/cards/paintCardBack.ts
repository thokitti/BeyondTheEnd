import {
  FRAME_FACE,
  FRAME_LAYOUT,
  frameSrc,
  paperSrc,
} from "../cardFrame";
import type { CatalogCard } from "../cardCatalog";
import { catalogQuality } from "../cardCatalog";
import {
  layoutForSeries,
  seriesById,
  templatePaperSrc,
  whitepaperCornerSrcs,
  whitepaperPaperSrc,
} from "../cardLibrary";
import {
  ironManTypeFromSeries,
  seriesBackField,
  seriesBackFrameSrc,
  seriesBackPaperSrc,
} from "../seriesFrame";
import { locationBackField, locationBackFrameSrc, locationBackPaperSrc } from "../locationFrame";
import { itemBackField, itemBackFrameSrc, itemBackPaperSrc } from "../itemFrame";
import { paintCardTitle } from "./paintCardTitle";
import { paintQuestBack } from "./paintQuestFace";
import {
  FACE_PAINT_SCALE,
  bleedTransparentRgb,
  ensureCardFonts,
} from "./paintLocationFace";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;
const cq = (n: number) => (FACE_W * n) / 100;

const imageCache = new Map<string, HTMLImageElement>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const hit = imageCache.get(src);
  if (hit?.complete && hit.naturalWidth > 0) return Promise.resolve(hit);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
    imageCache.set(src, img);
  });
}

/** Quests paint their own back. */
type FramedCard = Exclude<CatalogCard, { kind: "quest" }>;

function catalogIronManType(entry: FramedCard) {
  if (entry.kind === "template") return ironManTypeFromSeries(entry.template.seriesId);
  if (entry.kind === "item") return "item" as const;
  if (entry.kind === "location") return "location" as const;
  return null;
}

function catalogBackFrameSrc(entry: FramedCard): string {
  if (entry.kind === "location") return locationBackFrameSrc(entry.location);
  if (entry.kind === "item") return itemBackFrameSrc(entry.item);
  const ironType = catalogIronManType(entry);
  if (ironType) return seriesBackFrameSrc(ironType, catalogQuality(entry));
  if (entry.kind === "template") return entry.template.frameSrc;
  if (entry.kind === "blueprint") {
    return whitepaperPaperSrc();
  }
  return frameSrc("character", entry.character.quality);
}

function catalogBackLayout(entry: FramedCard) {
  if (entry.kind === "template") {
    return layoutForSeries(seriesById(entry.template.seriesId), entry.template.quality);
  }
  return FRAME_LAYOUT;
}

function catalogBackUsesPaper(entry: FramedCard): boolean {
  if (entry.kind === "blueprint") return true;
  return entry.kind !== "template" || entry.template.compose === "standard";
}

function fillArtParchment(
  ctx: CanvasRenderingContext2D,
  paper: HTMLImageElement,
  dest: { left: number; top: number; right: number; bottom: number },
): void {
  const src = FRAME_LAYOUT.rules;
  ctx.save();
  ctx.beginPath();
  ctx.rect(
    dest.left,
    dest.top,
    dest.right - dest.left,
    dest.bottom - dest.top,
  );
  ctx.clip();
  ctx.drawImage(
    paper,
    src.left,
    src.top,
    src.right - src.left,
    src.bottom - src.top,
    dest.left,
    dest.top,
    dest.right - dest.left,
    dest.bottom - dest.top,
  );
  ctx.restore();
}

function catalogBackLightInk(entry: FramedCard): boolean {
  if (entry.kind !== "template") return false;
  return (
    entry.template.seriesId === "blueprint.cyanotype" ||
    entry.template.seriesId === "blueprint.found" ||
    entry.template.seriesId === "blueprint.soft"
  );
}

/** Paint a mat-card back with the same keyed frame silhouette as the front. */
export async function paintCardBack(
  entry: CatalogCard,
  label: string,
  canvas?: HTMLCanvasElement,
): Promise<HTMLCanvasElement> {
  if (entry.kind === "quest") return paintQuestBack(entry.quest);
  const c = canvas ?? document.createElement("canvas");
  c.width = FACE_W * FACE_PAINT_SCALE;
  c.height = FACE_H * FACE_PAINT_SCALE;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const quality = catalogQuality(entry);
  const ironType = catalogIronManType(entry);
  const blueprintBack = entry.kind === "blueprint";
  const framePromise = loadImage(catalogBackFrameSrc(entry));
  const paperPromise = catalogBackUsesPaper(entry)
    ? loadImage(
        blueprintBack
          ? whitepaperPaperSrc()
          : entry.kind === "location"
            ? locationBackPaperSrc(entry.location)
          : entry.kind === "item"
            ? itemBackPaperSrc(entry.item)
          : ironType
            ? seriesBackPaperSrc(ironType, quality)
            : entry.kind === "template"
              ? templatePaperSrc(seriesById(entry.template.seriesId), quality)
              : paperSrc(quality),
      )
    : Promise.resolve(null);
  const cornerPromise = blueprintBack
    ? Promise.all(whitepaperCornerSrcs(quality).map((src) => loadImage(src)))
    : Promise.resolve([]);
  const [, frame, paper, corners] = await Promise.all([
    ensureCardFonts(),
    framePromise,
    paperPromise,
    cornerPromise,
  ]);

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  if (blueprintBack && paper) {
    const layout = layoutForSeries(seriesById("blueprint.whitepaper"), quality);
    ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
    for (const corner of corners) {
      ctx.drawImage(corner, 0, 0, FACE_W, FACE_H);
    }
    paintCardTitle(
      ctx,
      label,
      (layout.name.left + layout.name.right) / 2,
      (layout.name.top + layout.name.bottom) / 2,
      layout.name.right - layout.name.left,
      cq(7.4),
    );
  } else if (ironType && paper) {
    const field =
      entry.kind === "location"
        ? locationBackField(entry.location)
        : entry.kind === "item"
        ? itemBackField(entry.item)
        : seriesBackField(ironType, quality);
    ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
    ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
    paintCardTitle(
      ctx,
      label,
      (field.left + field.right) / 2,
      (field.top + field.bottom) / 2,
      field.right - field.left,
      cq(7.4),
    );
  } else {
    const layout = catalogBackLayout(entry);
    if (paper) {
      ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
      fillArtParchment(ctx, paper, layout.art);
    }
    ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
    paintCardTitle(
      ctx,
      label,
      (layout.name.left + layout.name.right) / 2,
      (layout.name.top + layout.name.bottom) / 2,
      layout.name.right - layout.name.left,
      cq(7.4),
      catalogBackLightInk(entry) ? "#e8f2f6" : undefined,
    );
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}
