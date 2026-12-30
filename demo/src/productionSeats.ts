/** Production building resource-seat roles on the 8 neighbor fields. */

export const RESOURCE_SEAT_MODES = [
  "both",
  "input",
  "output",
  "none",
] as const;

export type ResourceSeatMode = (typeof RESOURCE_SEAT_MODES)[number];

export type ProductionSeatField = {
  index: number;
  id: string;
  label: string;
  dx: number;
  dz: number;
  center: boolean;
};

/**
 * 3×3 row-major, matching the mat as seen from the camera on +Z:
 * top row is far (−Z), bottom row is near (+Z).
 */
export const PRODUCTION_SEAT_FIELDS: readonly ProductionSeatField[] = [
  { index: 0, id: "nw", label: "NW", dx: -1, dz: -1, center: false },
  { index: 1, id: "n", label: "N", dx: 0, dz: -1, center: false },
  { index: 2, id: "ne", label: "NE", dx: 1, dz: -1, center: false },
  { index: 3, id: "w", label: "W", dx: -1, dz: 0, center: false },
  { index: 4, id: "c", label: "Building", dx: 0, dz: 0, center: true },
  { index: 5, id: "e", label: "E", dx: 1, dz: 0, center: false },
  { index: 6, id: "sw", label: "SW", dx: -1, dz: 1, center: false },
  { index: 7, id: "s", label: "S", dx: 0, dz: 1, center: false },
  { index: 8, id: "se", label: "SE", dx: 1, dz: 1, center: false },
];

export const RESOURCE_SEAT_DELTAS: ReadonlyArray<readonly [number, number]> =
  PRODUCTION_SEAT_FIELDS.filter((field) => !field.center).map(
    (field) => [field.dx, field.dz] as const,
  );

export const RESOURCE_SEAT_MODE_LABEL: Record<ResourceSeatMode, string> = {
  both: "Both",
  input: "In",
  output: "Out",
  none: "None",
};

const NESTED_FARM_IDS = new Set([
  "location.building.field",
  "location.building.pasture",
]);

/** Production buildings whose 8 neighbor fields can be role-configured. */
export function locationHasSeatConfig(locationId: string | null | undefined): boolean {
  if (!locationId?.startsWith("location.building.")) return false;
  return !NESTED_FARM_IDS.has(locationId);
}

export function defaultProductionSeatModes(): ResourceSeatMode[] {
  return PRODUCTION_SEAT_FIELDS.map(() => "both");
}

export function cycleProductionSeatMode(mode: ResourceSeatMode): ResourceSeatMode {
  const index = RESOURCE_SEAT_MODES.indexOf(mode);
  return RESOURCE_SEAT_MODES[(index + 1) % RESOURCE_SEAT_MODES.length]!;
}

export function productionSeatFieldAt(
  dx: number,
  dz: number,
): ProductionSeatField | null {
  return (
    PRODUCTION_SEAT_FIELDS.find((field) => field.dx === dx && field.dz === dz) ??
    null
  );
}

export function productionSeatModeAt(
  modes: readonly ResourceSeatMode[],
  dx: number,
  dz: number,
): ResourceSeatMode {
  const field = productionSeatFieldAt(dx, dz);
  if (!field || field.center) return "both";
  return modes[field.index] ?? "both";
}

export function seatAllowsInput(mode: ResourceSeatMode): boolean {
  return mode === "input" || mode === "both";
}

export function seatAllowsOutput(mode: ResourceSeatMode): boolean {
  return mode === "output" || mode === "both";
}

export function isResourceSeatMode(value: unknown): value is ResourceSeatMode {
  return (
    typeof value === "string" &&
    (RESOURCE_SEAT_MODES as readonly string[]).includes(value)
  );
}

/** Screen degrees for an arrow that points from this field toward the building. */
export function seatTowardCenterDeg(dx: number, dz: number): number {
  return (Math.atan2(-dz, -dx) * 180) / Math.PI;
}
