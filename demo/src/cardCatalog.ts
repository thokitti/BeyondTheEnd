import {
  BLUEPRINT_CARDS,
  withBlueprintLevel,
  type BlueprintCard,
} from "./blueprintData";
import {
  frameSrc,
  qualityForLevel,
  qualityLabel,
  type CardQuality,
} from "./cardFrame";
import {
  CHARACTER_CARDS,
  withCharacterLevel,
  type CharacterCard,
} from "./characterData";
import { ENEMY_CARDS, withEnemyLevel } from "./enemyData";
import {
  ALL_ITEM_CARDS,
  KEEPSAKE_CARDS,
  MELEE_WEAPON_LEVEL_RANGES,
  TRAVELING_BACKPACK_CARD,
  WORK_PACK_CARD,
  type ItemCard,
} from "./itemData";
import {
  HELMET_ARMOR_SHARE,
  armorValue,
  formatCombatNumber,
  formatTravelingBackpackSlot,
  formatWorkPackSlot,
} from "./itemLevel";
import {
  EXTERNAL_LOCATIONS,
  PRODUCTION_LOCATIONS,
  withLocationLevel,
  type StarterLocation,
} from "./locationData";
import { TEMPLATE_CARDS, type TemplateCard } from "./templateData";
import { QUEST_CARDS, type QuestCard } from "./questData";
import { PLAYER_CHARACTER_ID, playerCard } from "./playerCharacter";

export type CardLevelRange = {
  min: number;
  max: number;
};

const DEFAULT_LEVEL_RANGE: CardLevelRange = { min: 1, max: 60 };
const WORK_PACK_LEVEL_RANGE: CardLevelRange = { min: 20, max: 60 };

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
      item: ItemCard;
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
      kind: "quest";
      quest: QuestCard;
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
  ...ENEMY_CARDS.map(
    (character): CatalogCard => ({
      id: character.id,
      name: character.name,
      group: "Enemies",
      kind: "character",
      character,
    }),
  ),
  ...EXTERNAL_LOCATIONS.map(
    (location): CatalogCard => ({
      id: location.id,
      name: location.name,
      group: "Locations — external",
      kind: "location",
      location,
    }),
  ),
  ...PRODUCTION_LOCATIONS.map(
    (location): CatalogCard => ({
      id: location.id,
      name: location.name,
      group: "Locations — production",
      kind: "location",
      location,
    }),
  ),
  ...BLUEPRINT_CARDS.map(
    (blueprint): CatalogCard => ({
      id: blueprint.id,
      name: blueprint.name,
      group: "Blueprints",
      kind: "blueprint",
      blueprint,
    }),
  ),
  ...QUEST_CARDS.map(
    (quest): CatalogCard => ({
      id: quest.id,
      name: quest.name,
      group: "Quests",
      kind: "quest",
      quest,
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
  ...ALL_ITEM_CARDS.map(
    (item): CatalogCard => ({
      id: item.id,
      name: item.name,
      group: KEEPSAKE_CARDS.includes(item)
        ? "Items — Carried from before"
        : item.id.startsWith("item.bulk.")
        ? "Items — Bulk"
        : item.id.startsWith("item.helmet.")
          ? "Items — Helmet"
          : item.id.startsWith("item.backpack.")
            ? "Items — Backpack"
            : item.id.startsWith("item.ammo.")
              ? "Items — Ammo"
              : item.slotLabel === "Ranged"
                ? "Items — Ranged"
                : "Items — Melee",
      kind: "item",
      item,
    }),
  ),
];

export function catalogCardById(id: string): CatalogCard | undefined {
  if (id === PLAYER_CHARACTER_ID) {
    const character = playerCard();
    return character
      ? { id, name: character.name, group: "Characters", kind: "character", character }
      : undefined;
  }
  return CATALOG_CARDS.find((card) => card.id === id);
}

export function catalogQuality(entry: CatalogCard): CardQuality {
  if (entry.kind === "location") return entry.location.quality;
  if (entry.kind === "item") return entry.item.quality;
  if (entry.kind === "blueprint") return entry.blueprint.quality;
  if (entry.kind === "character") return entry.character.quality;
  // Quests have no frame and no quality. Plain has the thinnest edge.
  if (entry.kind === "quest") return "plain";
  return entry.template.quality;
}

export function catalogCardLabel(entry: CatalogCard): string {
  if (entry.kind === "location") return entry.location.cardLabel;
  if (entry.kind === "item") return entry.item.cardLabel;
  if (entry.kind === "blueprint") return entry.blueprint.cardLabel;
  if (entry.kind === "quest") return entry.quest.cardLabel;
  if (entry.kind === "character") return entry.character.cardLabel;
  return entry.template.cardLabel;
}

export function catalogBackLabel(entry: CatalogCard): string {
  if (entry.kind === "location") return "LOCATION";
  if (entry.kind === "item") return "ITEM";
  if (entry.kind === "blueprint") return "BLUEPRINT";
  if (entry.kind === "quest") return "QUEST";
  if (entry.kind === "character") return entry.character.cardLabel;
  return entry.template.cardLabel;
}

export function cloneCatalogCard(entry: CatalogCard): CatalogCard {
  if (entry.kind === "location") {
    return {
      ...entry,
      location: withLocationLevel({ ...entry.location }, entry.location.level),
    };
  }
  if (entry.kind === "item") {
    return { ...entry, item: itemAtLevel({ ...entry.item }, entry.item.level) };
  }
  if (entry.kind === "blueprint") {
    return {
      ...entry,
      blueprint: withBlueprintLevel(
        { ...entry.blueprint, usesLeft: entry.blueprint.usesLeft },
        entry.blueprint.level,
      ),
    };
  }
  if (entry.kind === "character") {
    return {
      ...entry,
      character: withCharacterLevel(
        {
          ...entry.character,
          frontSkills: { ...entry.character.frontSkills },
          groups: { ...entry.character.groups },
          skills: { ...entry.character.skills },
          groupProgress: { ...entry.character.groupProgress },
          skillProgress: { ...entry.character.skillProgress },
        },
        entry.character.level,
      ),
    };
  }
  if (entry.kind === "quest") return { ...entry, quest: { ...entry.quest } };
  return { ...entry, template: { ...entry.template } };
}

export function catalogLevel(entry: CatalogCard): number | null {
  if (entry.kind === "location") return entry.location.level;
  if (entry.kind === "item") return entry.item.level;
  if (entry.kind === "blueprint") return entry.blueprint.level;
  if (entry.kind === "character") return entry.character.level;
  return null;
}

export function catalogLevelRange(entry: CatalogCard): CardLevelRange | null {
  if (catalogLevel(entry) == null) return null;
  if (entry.kind === "item" && entry.item.id === WORK_PACK_CARD.id) {
    return WORK_PACK_LEVEL_RANGE;
  }
  if (entry.kind === "item") {
    const meleeRange = MELEE_WEAPON_LEVEL_RANGES[entry.item.id];
    if (meleeRange) return meleeRange;
  }
  return DEFAULT_LEVEL_RANGE;
}

function itemAtLevel(item: ItemCard, level: number): ItemCard {
  const quality = qualityForLevel(level);
  const next = {
    ...item,
    level,
    quality,
    qualityLabel: qualityLabel(quality),
    frameSrc: frameSrc("item", quality),
  };
  if (item.id.startsWith("item.helmet.")) {
    next.slotLabel = `Helmet · Armor ${formatCombatNumber(
      armorValue(level, HELMET_ARMOR_SHARE, item.modifier ?? 0),
    )}`;
  } else if (item.id === TRAVELING_BACKPACK_CARD.id) {
    next.slotLabel = formatTravelingBackpackSlot(level);
  } else if (item.id === WORK_PACK_CARD.id) {
    next.slotLabel = formatWorkPackSlot(level);
  }
  return next;
}

export function withCatalogLevel(
  entry: CatalogCard,
  level: number,
): CatalogCard {
  if (entry.kind === "location") {
    return { ...entry, location: withLocationLevel(entry.location, level) };
  }
  if (entry.kind === "item") {
    return { ...entry, item: itemAtLevel(entry.item, level) };
  }
  if (entry.kind === "blueprint") {
    return { ...entry, blueprint: withBlueprintLevel(entry.blueprint, level) };
  }
  if (entry.kind === "character") {
    const atLevel =
      entry.character.side === "enemy" ? withEnemyLevel : withCharacterLevel;
    return { ...entry, character: atLevel(entry.character, level) };
  }
  return entry;
}
