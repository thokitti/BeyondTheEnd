/** Location cards — mirrors design/cards/location.md */

import type { JobIcon } from "./jobIcons";
import type { LocationFrameId } from "./locationFrame";
import { qualityForLevel, type CardQuality } from "./cardFrame";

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

export type ExternalLocationId =
  | StarterLocationId
  | "location.external.forest"
  | "location.external.mine";

export type BuildingLocationId =
  | "location.building.smelter"
  | "location.building.sawmill"
  | "location.building.workbench";

export type LocationCardId = ExternalLocationId | BuildingLocationId;

export type ResourceIconId =
  | "food"
  | "metal"
  | "fabric"
  | "cells"
  | "item"
  | "wood"
  | "ore"
  | "bar"
  | "plank"
  | "meat";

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
  /** 0–100 chance this output spawns that cycle. Null = chance still TBD. */
  chance: number | null;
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
  /** Which painted frame the card wears. Without it the card keeps Iron Man brown. */
  frame?: LocationFrameId;
  /** Play-card quality. Live faces pick this from level. */
  quality: CardQuality;
  /** Every Location card has a level. Demo faces use 1 unless a later card says otherwise. */
  level: number;
};

/** Apply a level and the matching live location frame quality. */
export function withLocationLevel(
  loc: StarterLocation,
  level: number,
): StarterLocation {
  return {
    ...loc,
    level,
    quality: qualityForLevel(level),
  };
}

export const ICON_META: Record<
  ResourceIconId,
  { label: string; src: string }
> = {
  food: { label: "Food", src: "/art/icons/food.webp" },
  metal: { label: "Metal", src: "/art/icons/metal.webp" },
  fabric: { label: "Fabric", src: "/art/icons/fabric.webp" },
  cells: { label: "Power Cells", src: "/art/icons/cells.webp" },
  item: { label: "Random Item", src: "/art/icons/item.webp" },
  wood: { label: "Wood", src: "/art/icons/wood.webp" },
  ore: { label: "Iron ore", src: "/art/icons/ore.webp" },
  bar: { label: "Iron bar", src: "/art/icons/bar.webp" },
  plank: { label: "Plank", src: "/art/icons/plank.webp" },
  meat: { label: "Meat", src: "/art/icons/meat.webp" },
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
    frame: "contours",
    name: "Rural",
    cardLabel: "RURAL",
    theme: "Visit the countryside to see what you find.",
    pickLine: "Calories first",
    prefer: "Farming, Labor",
    plate: "plate-rural-krea-style-v1.webp",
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
    quality: qualityForLevel(1),
    level: 1,
  },
  {
    id: "location.external.suburbs",
    frame: "anomaly",
    name: "Suburbs",
    cardLabel: "SUBURBS",
    theme: "Visit the suburbs to see what you find.",
    pickLine: "Balanced + gear spice",
    prefer: "Labor, light Crafting",
    plate: "plate-suburbs-krea-style-v1.webp",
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
        icon: "bar",
        count: 1,
        title: "Iron bar ×1",
        detail: "15% chance Iron bar this cycle (independent).",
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
    quality: qualityForLevel(1),
    level: 1,
  },
  {
    id: "location.external.city",
    frame: "anomaly",
    name: "City",
    cardLabel: "CITY",
    theme: "Visit the city to see what you find.",
    pickLine: "Iron bar / kit. Stay hungry",
    prefer: "Labor, Crafting",
    plate: "plate-city-krea-style-v1.webp",
    inputs: [],
    always: [
      {
        icon: "bar",
        count: 2,
        title: "Iron bar ×2",
        detail: "Always — every successful work.",
      },
    ],
    chances: [
      {
        chance: 15,
        icon: "bar",
        count: 1,
        title: "Iron bar ×1",
        detail: "15% chance extra Iron bar this cycle (independent).",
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
    quality: qualityForLevel(1),
    level: 1,
  },
];

/** External harvest site — claimed or encountered, not a starter pick. */
export const FOREST_LOCATION: StarterLocation = {
  id: "location.external.forest",
  frame: "contours",
  name: "Forest",
  cardLabel: "FOREST",
  theme: "Mainly chop lumber. Occasional scavenge.",
  pickLine: "Chop lumber",
  prefer: "Farming, Labor",
  plate: "plate-forest-krea-style-v1.webp",
  inputs: [],
  always: [
    {
      icon: "wood",
      count: 1,
      title: "Wood ×1",
      detail: "Always — chop lumber, every successful work.",
    },
  ],
  chances: [
    {
      chance: null,
      icon: "meat",
      count: 1,
      title: "Meat",
      detail: "Occasional scavenge. Hunt chance TBD.",
    },
    {
      chance: null,
      icon: "item",
      count: 1,
      title: "Random Item",
      detail: "Occasional scavenge. Odd-find chance TBD.",
    },
  ],
  faceBg: "#243428",
  faceFg: "#c4d8bc",
  quality: qualityForLevel(1),
  level: 1,
};

/** External harvest site — claimed or encountered, not a starter pick. */
export const MINE_LOCATION: StarterLocation = {
  id: "location.external.mine",
  frame: "contours",
  name: "Mine",
  cardLabel: "MINE",
  theme: "Mainly mining. Occasional scavenge.",
  pickLine: "Mining",
  prefer: "TBD",
  plate: "plate-mine-krea-style-v1.webp",
  inputs: [],
  always: [
    {
      icon: "ore",
      count: 2,
      title: "Iron ore ×2",
      detail: "Always — mining, every successful work.",
    },
  ],
  chances: [
    {
      chance: null,
      icon: "item",
      count: 1,
      title: "Random Item",
      detail: "Occasional scavenge. Chance TBD.",
    },
  ],
  faceBg: "#2c2824",
  faceFg: "#d0c4b4",
  quality: qualityForLevel(1),
  level: 1,
};

/** All external Location faces. Starter pick stays Rural / Suburbs / City. */
export const EXTERNAL_LOCATIONS: StarterLocation[] = [
  ...STARTER_LOCATIONS,
  FOREST_LOCATION,
  MINE_LOCATION,
];

/** Production Location cards — gallery / board tests (not in starter pick yet). */
export const PRODUCTION_LOCATIONS: StarterLocation[] = [
  {
    id: "location.building.smelter",
    frame: "reactor",
    name: "Smelter",
    cardLabel: "SMELTER",
    theme: "Camp fire and scrap.",
    pickLine: "Smelt Iron ore",
    prefer: "Crafting, Labor",
    plate: "plate-smelter-krea-style-v1.webp",
    inputs: [
      {
        icon: "ore",
        count: 5,
        title: "Iron ore ×5",
        detail: "Taken from the input seats around this building.",
      },
    ],
    always: [
      {
        icon: "bar",
        count: 1,
        title: "Iron bar ×1",
        detail: "Always — one Iron bar from five Iron ore.",
      },
    ],
    chances: [],
    faceBg: "#3a2820",
    faceFg: "#e8c4a0",
    quality: qualityForLevel(1),
    level: 1,
  },
  {
    id: "location.building.sawmill",
    frame: "blastdoor",
    name: "Sawmill",
    cardLabel: "SAWMILL",
    theme: "Open shed, sawdust, stacked logs.",
    pickLine: "Cut Wood",
    prefer: "Labor, Crafting",
    plate: "plate-sawmill-krea-style-v1.webp",
    inputs: [
      {
        icon: "wood",
        count: 1,
        title: "Wood ×1",
        detail: "Taken from the input seats around this building.",
      },
    ],
    always: [
      {
        icon: "plank",
        count: 1,
        title: "Plank ×1",
        detail: "Always — one Plank from one Wood.",
      },
    ],
    chances: [],
    faceBg: "#3a3224",
    faceFg: "#e4d2b0",
    quality: qualityForLevel(1),
    level: 1,
  },
  {
    // No recipe of its own: an advanced blueprint placed inside will set the job.
    id: "location.building.workbench",
    frame: "blastdoor",
    name: "Workbench",
    cardLabel: "WORKBENCH",
    theme: "Turns advanced blueprints into real things.",
    pickLine: "Build advanced blueprints",
    prefer: "Engineering",
    plate: "plate-workbench-v1.webp",
    inputs: [],
    always: [],
    chances: [],
    faceBg: "#38302a",
    faceFg: "#e2cfae",
    quality: qualityForLevel(13),
    level: 13,
  },
];

/** All Location faces for the Library / art preload. */
export const ALL_LOCATIONS: StarterLocation[] = [
  ...EXTERNAL_LOCATIONS,
  ...PRODUCTION_LOCATIONS,
];

/** Rural, Suburbs, and City searches lose unfinished effort when the site goes idle. */
export function locationLosesEffortWhenIdle(loc: StarterLocation): boolean {
  return (
    loc.id === "location.external.rural" ||
    loc.id === "location.external.suburbs" ||
    loc.id === "location.external.city"
  );
}

/** False for buildings such as the Workbench that run no work cycle by themselves. */
/** Places outside the camp. They only work from the edge, where a path leads out to them. */
export function locationNeedsCampEdge(loc: StarterLocation): boolean {
  return loc.id.startsWith("location.external.");
}

export function locationHasRecipe(loc: StarterLocation): boolean {
  return loc.always.length > 0 || loc.chances.length > 0;
}

/** Live overlay caption for a staffed Location work cycle. */
export function locationJob(loc: StarterLocation): { label: string; icon: JobIcon } {
  switch (loc.id) {
    case "location.external.rural":
    case "location.external.suburbs":
    case "location.external.city":
      return { label: "Scavenging", icon: "scavenge" };
    case "location.external.forest":
      return { label: "Chopping lumber", icon: "chop" };
    case "location.external.mine":
      return { label: "Mining", icon: "mine" };
    case "location.building.smelter":
      return { label: "Smelting", icon: "smelt" };
    case "location.building.sawmill":
      return { label: "Cutting wood", icon: "saw" };
    default:
      return { label: "Working", icon: "work" };
  }
}

export function plateSrc(loc: StarterLocation): string {
  return `/art/plates/${loc.plate}`;
}

export function locationById(id: string | undefined): StarterLocation | undefined {
  if (!id) return undefined;
  if (id === "location.building.mine") return MINE_LOCATION;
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
      const pct = ch.chance == null ? "TBD" : `${ch.chance}%`;
      return `${pct} ${label}${count}`;
    })
    .join("\n");
}
