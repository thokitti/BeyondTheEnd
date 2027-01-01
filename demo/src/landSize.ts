/** The cleared land, counted in spaces out from the middle space at 0,0. It starts as 11 x 7. */
export type LandSize = { left: number; right: number; far: number; near: number };

export const START_LAND: Readonly<LandSize> = { left: 5, right: 5, far: 3, near: 3 };

/** What the ground remembers. */
export type LandSnapshot = {
  size: LandSize;
  /** Ground worn down by buildings, 0–1. */
  marks: { id: string; x: number; z: number; worn: number }[];
  trails: { id: string; x: number; z: number; heading: number; trodden: number; overgrown: number }[];
};
