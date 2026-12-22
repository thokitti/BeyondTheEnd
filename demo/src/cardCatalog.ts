import { IRON_PIPE_CARDS, type WeaponItem } from "./itemData";
import {
  ART_PATHS,
  BUILDING_LOCATIONS,
  STARTER_LOCATIONS,
  type StarterLocation,
} from "./locationData";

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
      kind: "frame";
      frameSrc: string;
      backLabel: string;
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
  {
    id: "character",
    name: "Character",
    group: "Characters",
    kind: "frame",
    frameSrc: ART_PATHS.characterKeyed,
    backLabel: "CHARACTER",
  },
  {
    id: "item",
    name: "Item",
    group: "Items",
    kind: "frame",
    frameSrc: ART_PATHS.itemKeyed,
    backLabel: "ITEM",
  },
  ...IRON_PIPE_CARDS.map(
    (item): CatalogCard => ({
      id: item.id,
      name: item.name,
      group: "Items — Iron Pipe",
      kind: "item",
      item,
    }),
  ),
  {
    id: "event",
    name: "Event",
    group: "Events",
    kind: "frame",
    frameSrc: ART_PATHS.eventKeyed,
    backLabel: "EVENT",
  },
  {
    id: "blueprint",
    name: "Blueprint",
    group: "Blueprints",
    kind: "frame",
    frameSrc: ART_PATHS.blueprintKeyed,
    backLabel: "BLUEPRINT",
  },
];

export function catalogCardById(id: string): CatalogCard | undefined {
  return CATALOG_CARDS.find((card) => card.id === id);
}
