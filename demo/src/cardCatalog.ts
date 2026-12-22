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
      kind: "template";
      template: TemplateCard;
    };

export const CATALOG_CARDS: CatalogCard[] = [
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
  ...TEMPLATE_CARDS.map(
    (template): CatalogCard => ({
      id: template.id,
      name: template.name,
      group: `Templates — ${template.typeLabel}`,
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
