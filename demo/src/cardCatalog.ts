import { BLUEPRINT_CARDS, type BlueprintCard } from "./blueprintData";
import type { CardQuality } from "./cardFrame";
import { CHARACTER_CARDS, type CharacterCard } from "./characterData";
import { IRON_PIPE_CARDS, type WeaponItem } from "./itemData";
import {
  BUILDING_LOCATIONS,
  STARTER_LOCATIONS,
  type StarterLocation,
} from "./locationData";
import { TEMPLATE_CARDS, type TemplateCard } from "./templateData";

/** Cards that exist in the demo today — gallery + board faces. */
export type CatalogCard =
  | {
      id: string;
      name: string;
      group: string;
      kind: "location";
      location: StarterLocation;
    }
  | {
      id: string;
      name: string;
      group: string;
      kind: "item";
      item: WeaponItem;
    }
  | {
      id: string;
      name: string;
      group: string;
      kind: "blueprint";
      blueprint: BlueprintCard;
    }
  | {
      id: string;
      name: string;
      group: string;
      kind: "template";
      template: TemplateCard;
    }
  | {
      id: string;
      name: string;
      group: string;
      kind: "character";
      character: CharacterCard;
    };

export const CATALOG_CARDS: CatalogCard[] = [
  ...CHARACTER_CARDS.map(
    (character): CatalogCard => ({
      id: character.id,
      name: character.name,
      group: "Characters",
      kind: "character",
      character,
    }),
  ),
  ...STARTER_LOCATIONS.map(
    (location): CatalogCard => ({
      id: location.id,
      name: location.name,
      group: "Locations — external",
      kind: "location",
      location,
    }),
  ),
  ...BUILDING_LOCATIONS.map(
    (location): CatalogCard => ({
      id: location.id,
      name: location.name,
      group: "Locations — buildings",
      kind: "location",
      location,
    }),
  ),
  ...BLUEPRINT_CARDS.map(
    (blueprint): CatalogCard => ({
      id: blueprint.id,
      name: blueprint.name,
      group: "Blueprints — stack size",
      kind: "blueprint",
      blueprint,
    }),
  ),
  ...TEMPLATE_CARDS.map(
    (template): CatalogCard => ({
      id: template.id,
      name: template.name,
      group: `Templates — ${template.seriesName}`,
      kind: "template",
      template,
    }),
  ),
  ...IRON_PIPE_CARDS.map(
    (item): CatalogCard => ({
      id: item.id,
      name: item.name,
      group: "Items — Iron Pipe",
      kind: "item",
      item,
    }),
  ),
];

export function catalogCardById(id: string): CatalogCard | undefined {
  return CATALOG_CARDS.find((card) => card.id === id);
}

export function catalogQuality(entry: CatalogCard): CardQuality {
  if (entry.kind === "location") return entry.location.quality;
  if (entry.kind === "item") return entry.item.quality;
  if (entry.kind === "blueprint") return entry.blueprint.quality;
  if (entry.kind === "character") return entry.character.quality;
  return entry.template.quality;
}

export function catalogCardLabel(entry: CatalogCard): string {
  if (entry.kind === "location") return entry.location.cardLabel;
  if (entry.kind === "item") return entry.item.cardLabel;
  if (entry.kind === "blueprint") return entry.blueprint.cardLabel;
  if (entry.kind === "character") return entry.character.cardLabel;
  return entry.template.cardLabel;
}

export function catalogBackLabel(entry: CatalogCard): string {
  if (entry.kind === "location") return "LOCATION";
  if (entry.kind === "item") return "ITEM";
  if (entry.kind === "blueprint") return "BLUEPRINT";
  if (entry.kind === "character") return entry.character.cardLabel;
  return entry.template.cardLabel;
}
