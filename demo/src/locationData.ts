/** Location cards — mirrors design/cards/location.md */

import type { CardQuality } from "./cardFrame";

export {
  FRAME_ART_BOX,
  FRAME_FACE,
  FRAME_IO_BOX,
  FRAME_NAME_BOX,
  FRAME_RULES_BOX,
  FRAME_THEME_BOX,
  frameBoxCss,
} from "./cardFrame";

export type StarterLocationId =
  | "location.external.rural"
  | "location.external.suburbs"
  | "location.external.city";

export type BuildingLocationId = "location.building.smelter";

export type LocationCardId = StarterLocationId | BuildingLocationId;

export type ResourceIconId = "food" | "metal" | "fabric" | "cells" | "item";

export type RecipeOutput = {
  icon: ResourceIconId;
  count: number;
  /** Tooltip title */
  title: string;
  /** Tooltip detail */
  detail: string;
};

/** Independent chance each work cycle — not a mutually exclusive 100% table. */
export type ChanceOutput = {
  /** 0–100 chance this output spawns that cycle (independent of other chances). */
  chance: number;
  icon: ResourceIconId;
  count: number;
  title: string;
  detail: string;
};

export type StarterLocation = {
  id: LocationCardId;
  name: string;
  cardLabel: string;
  theme: string;
  pickLine: string;
  prefer: string;
  /** Plate file under /art/plates/ (without path) */
  plate: string;
  /**
   * Spend to work. Empty = free (scavenge).
   * Face budget: 3 icon slots total (e.g. 1 IN + 2 OUT). See faceRecipeSlots().
   * Buildings like Smelter may later expose alternate recipes; face shows the
   * active combination (live layer / picker TBD).
   */
  inputs: RecipeOutput[];
  always: RecipeOutput[];
  /** Shown on the OUT row with a % badge; independent rolls. */
  chances: ChanceOutput[];
  faceBg: string;
  faceFg: string;
  /** Play-card quality. Frame art is resolved from type + this step. */
  quality: CardQuality;
};

export const ICON_META: Record<
  ResourceIconId,
  { label: string; src: string }
> = {
  food: { label: "Food", src: "/art/icons/food.png" },
  metal: { label: "Metal", src: "/art/icons/metal.png" },
  fabric: { label: "Fabric", src: "/art/icons/fabric.png" },
  cells: { label: "Power Cells", src: "/art/icons/cells.png" },
  item: { label: "Random Item", src: "/art/icons/item.png" },
};

/** Card face type — Bebas Neue (titles) + Titillium Web (body). Self-hosted OFL. */
export const CARD_FONTS = {
  display: "Bebas Neue",
  body: "Titillium Web",
  files: {
    display: "/fonts/BebasNeue-Regular.ttf",
    bodySemi: "/fonts/TitilliumWeb-SemiBold.ttf",
    bodyBold: "/fonts/TitilliumWeb-Bold.ttf",
    bodyBlack: "/fonts/TitilliumWeb-Black.ttf",
  },
} as const;

/** High-contrast ink on parchment (mat-readable). */
export const CARD_INK = {
  title: "#0a0705",
  theme: "#16110c",
  label: "#1a100a",
  /** Soft brown — sits on parchment without competing with icons. */
  arrow: "#6e5540",
  empty: "#3a2a18",
  /** Count numeral — dark ink; dusty parchment halo on icon art. */
  badge: "#16110c",
  badgeStroke: "#c6b08a",
} as const;

export const STARTER_LOCATIONS: StarterLocation[] = [
  {
    id: "location.external.rural",
    name: "Rural",
    cardLabel: "RURAL",
    theme: "Orchards, game, timber. Eat well, poor tech.",
    pickLine: "Calories first",
    prefer: "Farming, Labor",
    plate: "plate-rural-krea-style-v1.png",
    inputs: [],
    always: [
      {
        icon: "food",
        count: 2,
        title: "Food ×2",
        detail: "Always — every successful work.",
      },
    ],
    chances: [
      {
        chance: 15,
        icon: "fabric",
        count: 1,
        title: "Fabric ×1",
        detail: "15% chance this cycle (independent).",
      },
      {
        chance: 15,
        icon: "item",
        count: 1,
        title: "Random Item",
        detail: "15% chance a random Item (?) this cycle (independent).",
      },
    ],
    faceBg: "#2a3d2e",
    faceFg: "#c8e0c4",
    quality: "plain",
  },
  {
    id: "location.external.suburbs",
    name: "Suburbs",
    cardLabel: "SUBURBS",
    theme: "Houses, sheds, garage. Flexible start.",
    pickLine: "Balanced + gear spice",
    prefer: "Labor, light Crafting",
    plate: "plate-suburbs-krea-style-v1.png",
    inputs: [],
    always: [
      {
        icon: "food",
        count: 1,
        title: "Food ×1",
        detail: "Always — every successful work.",
      },
      {
        icon: "fabric",
        count: 1,
        title: "Fabric ×1",
        detail: "Always — every successful work.",
      },
    ],
    chances: [
      {
        chance: 15,
        icon: "food",
        count: 1,
        title: "Food ×1",
        detail: "15% chance extra Food this cycle (independent).",
      },
      {
        chance: 15,
        icon: "metal",
        count: 1,
        title: "Metal ×1",
        detail: "15% chance Metal this cycle (independent).",
      },
      {
        chance: 15,
        icon: "item",
        count: 1,
        title: "Random Item",
        detail: "15% chance a random Item (?) this cycle (independent).",
      },
    ],
    faceBg: "#3d3428",
    faceFg: "#e8d4b0",
    quality: "plain",
  },
  {
    id: "location.external.city",
    name: "City",
    cardLabel: "CITY",
    theme: "Wrecks and shops. Metal rich, hungry.",
    pickLine: "Metal / kit. Stay hungry",
    prefer: "Labor, Crafting",
    plate: "plate-city-krea-style-v1.png",
    inputs: [],
    always: [
      {
        icon: "metal",
        count: 2,
        title: "Metal ×2",
        detail: "Always — every successful work.",
      },
    ],
    chances: [
      {
        chance: 15,
        icon: "metal",
        count: 1,
        title: "Metal ×1",
        detail: "15% chance extra Metal this cycle (independent).",
      },
      {
        chance: 15,
        icon: "food",
        count: 1,
        title: "Food ×1",
        detail: "15% chance Food this cycle (independent).",
      },
      {
        chance: 10,
        icon: "cells",
        count: 1,
        title: "Power Cell ×1",
        detail: "10% chance a Power Cell this cycle (independent).",
      },
      {
        chance: 10,
        icon: "item",
        count: 1,
        title: "Random Item",
        detail: "10% chance a random Item (?) this cycle (independent).",
      },
    ],
    faceBg: "#2a3038",
    faceFg: "#b8c4d0",
    quality: "plain",
  },
];

/** Built Locations — gallery / board tests (not in starter pick yet). */
export const BUILDING_LOCATIONS: StarterLocation[] = [
  {
    id: "location.building.smelter",
    name: "Smelter",
    cardLabel: "SMELTER",
    theme: "Camp fire and scrap. Melt down, pour bars. More recipes later.",
    pickLine: "Metal ×2 → Metal ×1",
    prefer: "Crafting, Labor",
    plate: "plate-smelter-krea-style-v1.png",
    inputs: [
      {
        icon: "metal",
        count: 2,
        title: "Metal ×2",
        detail: "Spend from Stockpile to work this recipe.",
      },
    ],
    always: [
      {
        icon: "metal",
        count: 1,
        title: "Metal ×1",
        detail: "Always — refined bar from the melt (2→1).",
      },
    ],
    chances: [],
    faceBg: "#3a2820",
    faceFg: "#e8c4a0",
    quality: "plain",
  },
];

/** All Location faces for Cards gallery / art preload. */
export const ALL_LOCATIONS: StarterLocation[] = [
  ...STARTER_LOCATIONS,
  ...BUILDING_LOCATIONS,
];

export function plateSrc(loc: StarterLocation): string {
  return `/art/plates/${loc.plate}`;
}

export function locationById(id: string | undefined): StarterLocation | undefined {
  if (!id) return undefined;
  return ALL_LOCATIONS.find((l) => l.id === id);
}

/** Max icon chips on a Location face (IN + OUT combined). */
export const FACE_ICON_BUDGET = 3;

export type FaceOutSlot =
  | { kind: "always"; out: RecipeOutput }
  /** One face chip for all chance rolls; dotted border; list lives in tooltip. */
  | { kind: "chancePool"; chances: ChanceOutput[] };

/**
 * Pick IN/OUT chips for the face.
 * Free recipes (no inputs): no blank IN / arrow on face — full budget for outs.
 * OUT: Always chips first, then at most one chance-pool chip (random/? art)
 * if the Location has any independent chance outputs.
 */
export function faceRecipeSlots(loc: StarterLocation): {
  inputs: RecipeOutput[];
  emptyIn: boolean;
  outs: FaceOutSlot[];
} {
  const maxIn = Math.min(loc.inputs.length, FACE_ICON_BUDGET - 1);
  const inputs = loc.inputs.slice(0, Math.max(maxIn, 0));
  const emptyIn = inputs.length === 0;
  const inSlots = emptyIn ? 0 : inputs.length;
  const outBudget = Math.max(0, FACE_ICON_BUDGET - inSlots);
  const hasChances = loc.chances.length > 0;
  const alwaysBudget = hasChances
    ? Math.max(0, outBudget - 1)
    : outBudget;
  const outs: FaceOutSlot[] = loc.always
    .slice(0, alwaysBudget)
    .map((out) => ({ kind: "always" as const, out }));
  if (hasChances && outs.length < outBudget) {
    outs.push({ kind: "chancePool", chances: loc.chances });
  }
  return { inputs, emptyIn, outs };
}

/** Tooltip body for the chance-pool chip. */
export function chancePoolTooltipDetail(chances: ChanceOutput[]): string {
  return chances
    .map((ch) => {
      const label = ICON_META[ch.icon].label;
      const count =
        ch.icon === "item" ? "" : ch.count > 1 ? ` ×${ch.count}` : "";
      return `${ch.chance}% ${label}${count}`;
    })
    .join("\n");
}
