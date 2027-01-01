/** Location work cycles, seats, consume, and output. */

import { WORK_CYCLE_MS } from "./clock";
import { ALL_ITEM_CARDS } from "./itemData";
import {
  locationHasRecipe,
  locationLosesEffortWhenIdle,
  locationNeedsCampEdge,
  type ResourceIconId,
  type StarterLocation,
} from "./locationData";
import { PLAY_MAT_CELL_X, PLAY_MAT_CELL_Z } from "./playMat";
import {
  seatAllowsInput,
  seatAllowsOutput,
  type ResourceSeatMode,
} from "./productionSeats";

const WORKER_DELTAS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

const RESOURCE_DELTAS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

/** What a "random item" output can turn into. */
const RANDOM_ITEM_POOL = ALL_ITEM_CARDS.filter(
  (item) => !item.id.startsWith("item.ammo."),
);

const BULK_BY_ICON: Partial<Record<ResourceIconId, string>> = {
  food: "item.bulk.food",
  fabric: "item.bulk.fabric",
  cells: "item.bulk.cells",
  wood: "item.bulk.wood",
  ore: "item.bulk.iron-ore",
  bar: "item.bulk.iron-bar",
  plank: "item.bulk.plank",
  meat: "item.bulk.meat",
};

/** Item ids a location takes from its input seats. */
export function locationInputItemIds(location: StarterLocation): string[] {
  return location.inputs.flatMap((input) => BULK_BY_ICON[input.icon] ?? []);
}

/** True when a cycle of this location can make the item. */
export function locationCanOutput(location: StarterLocation, itemId: string): boolean {
  return [...location.always, ...location.chances].some((made) =>
    made.icon === "item"
      ? RANDOM_ITEM_POOL.some((item) => item.id === itemId)
      : BULK_BY_ICON[made.icon] === itemId,
  );
}

export type SeatKind = "worker" | "resource";

export type SeatCell = {
  x: number;
  z: number;
  kind: SeatKind;
};

export type BoardPiece = {
  instanceId: number;
  kind: "location" | "character" | "item" | "other";
  catalogId: string | null;
  location: StarterLocation | null;
  x: number;
  z: number;
  stackId: number;
  stackIndex: number;
  held: boolean;
};

export type LocationJobView = {
  locationInstanceId: number;
  remainingMs: number;
  progress: number;
  visible: boolean;
  blocked: boolean;
  blockTitle: string;
  blockDetail: string;
};

export type ProductionWorld = {
  pieces: () => BoardPiece[];
  stackCap: () => number;
  cellAllows: (x: number, z: number) => boolean;
  spawnItem: (
    catalogId: string,
    x: number,
    z: number,
    joinStackId: number | null,
  ) => void;
  removePiece: (instanceId: number) => void;
  workerReady?: (instanceId: number) => boolean;
  /** Kept free for a card that comes here later. Goods do not land on it. */
  reserved?: (x: number, z: number) => boolean;
  /** False keeps someone from leaving for a place outside the camp. */
  canSetOff?: (instanceId: number) => boolean;
  /** False while a place outside the camp lies too far in for anyone to walk out to it. */
  locationReachable?: (instanceId: number) => boolean;
  /** Full speed of this person at this location: hunger, skill, and so on. */
  workerSpeed?: (instanceId: number, location: StarterLocation) => number;
  /** Called for every person who put work in this tick. */
  onWork?: (instanceId: number, location: StarterLocation, dtMs: number) => void;
  seatMode?: (instanceId: number, dx: number, dz: number) => ResourceSeatMode;
};

type LocationJob = {
  effortDoneMs: number;
  effortCostMs: number;
  started: boolean;
  locked: boolean;
  pending: string[];
  /** Who is out on this trip. Empty for places inside the camp. */
  crew: number[];
};

/** People who left the camp for an outside place, until the work cycle there is done. */
export type Trip = { locationInstanceId: number; crew: number[]; remainingMs: number; progress: number };

/** Running work, by the card number of the place. */
export type ProductionSnapshot = (LocationJob & { id: number })[];

export type ProductionSim = {
  tick: (dtMs: number) => void;
  snapshot: () => ProductionSnapshot;
  /** Before the first tick, with the cards already in place. */
  restore: (saved: ProductionSnapshot) => void;
  jobs: () => LocationJobView[];
  seats: () => SeatCell[];
  busyWorkers: () => number[];
  trips: () => Trip[];
};

export function cellKey(x: number, z: number): string {
  return `${Math.round(x / PLAY_MAT_CELL_X)},${Math.round(z / PLAY_MAT_CELL_Z)}`;
}

export function neighborCell(
  x: number,
  z: number,
  dx: number,
  dz: number,
): { x: number; z: number } {
  return {
    x: x + dx * PLAY_MAT_CELL_X,
    z: z + dz * PLAY_MAT_CELL_Z,
  };
}

export function createProductionSim(world: ProductionWorld): ProductionSim {
  const jobs = new Map<number, LocationJob>();

  function jobFor(id: number): LocationJob {
    const existing = jobs.get(id);
    if (existing) return existing;
    const created: LocationJob = {
      effortDoneMs: 0,
      effortCostMs: WORK_CYCLE_MS,
      started: false,
      locked: false,
      pending: [],
      crew: [],
    };
    jobs.set(id, created);
    return created;
  }

  function grounded(pieces: BoardPiece[]): BoardPiece[] {
    return pieces.filter((piece) => !piece.held);
  }

  function locations(pieces: BoardPiece[]): BoardPiece[] {
    return grounded(pieces).filter(
      (piece) => piece.kind === "location" && piece.location && piece.stackIndex === 0,
    );
  }

  /** Locations that run a work cycle of their own. */
  function producers(pieces: BoardPiece[]): BoardPiece[] {
    return locations(pieces).filter(
      (piece) => piece.location && locationHasRecipe(piece.location),
    );
  }

  function occupantAt(
    pieces: BoardPiece[],
    x: number,
    z: number,
  ): BoardPiece[] {
    const key = cellKey(x, z);
    return grounded(pieces)
      .filter((piece) => cellKey(piece.x, piece.z) === key)
      .sort((a, b) => a.stackIndex - b.stackIndex);
  }

  function workerReady(instanceId: number): boolean {
    return world.workerReady ? world.workerReady(instanceId) : true;
  }

  function workerSpeed(instanceId: number, location: BoardPiece): number {
    if (!world.workerSpeed || !location.location) return 1;
    return Math.max(0.25, world.workerSpeed(instanceId, location.location));
  }

  function reachable(location: BoardPiece): boolean {
    return world.locationReachable?.(location.instanceId) ?? true;
  }

  const isTrip = (location: BoardPiece) =>
    location.location !== null && locationNeedsCampEdge(location.location);

  /** Out at one place, they cannot lend a hand at another. */
  function awayElsewhere(instanceId: number, location: BoardPiece): boolean {
    for (const [id, job] of jobs) {
      if (id !== location.instanceId && job.crew.includes(instanceId)) return true;
    }
    return false;
  }

  /** Those already out stay out. Others only leave the camp when it is safe to go. */
  function canJoin(instanceId: number, location: BoardPiece): boolean {
    if (!isTrip(location) || jobs.get(location.instanceId)?.crew.includes(instanceId)) return true;
    return world.canSetOff?.(instanceId) ?? true;
  }

  function staffWorkers(location: BoardPiece, pieces: BoardPiece[]): BoardPiece[] {
    if (!reachable(location)) return [];
    const workers: BoardPiece[] = [];
    for (const [dx, dz] of WORKER_DELTAS) {
      const cell = neighborCell(location.x, location.z, dx, dz);
      const top = occupantAt(pieces, cell.x, cell.z).at(-1);
      if (
        top?.kind === "character" &&
        !awayElsewhere(top.instanceId, location) &&
        canJoin(top.instanceId, location) &&
        workerReady(top.instanceId)
      ) {
        workers.push(top);
      }
    }
    return workers;
  }

  function staffCount(location: BoardPiece, pieces: BoardPiece[]): number {
    return staffWorkers(location, pieces).length;
  }

  function contributionFor(location: BoardPiece, pieces: BoardPiece[]): number {
    return staffWorkers(location, pieces).reduce(
      (sum, worker) => sum + workerSpeed(worker.instanceId, location),
      0,
    );
  }

  function remainingMsFor(job: LocationJob, contribution: number): number {
    const leftover = Math.max(0, job.effortCostMs - job.effortDoneMs);
    if (contribution <= 0) return leftover;
    return leftover / contribution;
  }

  function resetEffort(job: LocationJob): void {
    job.effortDoneMs = 0;
    job.effortCostMs = WORK_CYCLE_MS;
    job.started = false;
    job.crew = [];
  }

  function seatModeOf(
    location: BoardPiece,
    dx: number,
    dz: number,
  ): ResourceSeatMode {
    return world.seatMode?.(location.instanceId, dx, dz) ?? "both";
  }

  function resourceNeighbors(
    location: BoardPiece,
  ): { x: number; z: number; dx: number; dz: number }[] {
    return RESOURCE_DELTAS.flatMap(([dx, dz]) => {
      const cell = neighborCell(location.x, location.z, dx, dz);
      if (!world.cellAllows(cell.x, cell.z)) return [];
      return [{ ...cell, dx, dz }];
    });
  }

  function inputSeats(location: BoardPiece): { x: number; z: number }[] {
    return resourceNeighbors(location).filter((seat) =>
      seatAllowsInput(seatModeOf(location, seat.dx, seat.dz)),
    );
  }

  function outputSeats(location: BoardPiece): { x: number; z: number }[] {
    return resourceNeighbors(location).filter(
      (seat) =>
        seatAllowsOutput(seatModeOf(location, seat.dx, seat.dz)) &&
        !world.reserved?.(seat.x, seat.z),
    );
  }

  function iconItemId(icon: ResourceIconId): string | null {
    if (icon === "item") return randomItemId();
    return BULK_BY_ICON[icon] ?? null;
  }

  function countIcon(
    location: BoardPiece,
    pieces: BoardPiece[],
    icon: ResourceIconId,
  ): number {
    const itemId = BULK_BY_ICON[icon];
    if (!itemId) return 0;
    let total = 0;
    for (const seat of inputSeats(location)) {
      for (const piece of occupantAt(pieces, seat.x, seat.z)) {
        if (piece.kind === "item" && piece.catalogId === itemId) total += 1;
      }
    }
    return total;
  }

  function hasInputs(location: BoardPiece, pieces: BoardPiece[]): boolean {
    const recipe = location.location;
    if (!recipe) return false;
    return recipe.inputs.every(
      (input) => countIcon(location, pieces, input.icon) >= input.count,
    );
  }

  function missingInputLines(
    location: BoardPiece,
    pieces: BoardPiece[],
  ): string[] {
    const recipe = location.location;
    if (!recipe) return [];
    const lines: string[] = [];
    for (const input of recipe.inputs) {
      const have = countIcon(location, pieces, input.icon);
      if (have >= input.count) continue;
      const name = input.title.replace(/\s*×\s*\d+\s*$/, "");
      lines.push(
        `Missing ${name}. Need ${input.count} on an input seat; ${have} ${have === 1 ? "is" : "are"} in place.`,
      );
    }
    return lines;
  }

  function blockRead(
    location: BoardPiece,
    pieces: BoardPiece[],
    job: LocationJob | undefined,
    staffed: boolean,
  ): { title: string; detail: string } | null {
    if (job?.locked) {
      return {
        title: "Production blocked",
        detail:
          "Output is full. The finished goods have nowhere to land. Free an output seat.",
      };
    }
    if (!reachable(location)) {
      return {
        title: "Too far from the edge",
        detail: "This place lies outside the camp. Move the card to the edge, where a path can lead out to it.",
      };
    }
    if (!staffed || job?.started) return null;
    const lines = missingInputLines(location, pieces);
    if (!hasOutputPath(location, pieces)) {
      lines.push(
        "Output is full. Free an output seat so this cycle's goods can land.",
      );
    }
    if (lines.length === 0) return null;
    return { title: "Production blocked", detail: lines.join("\n") };
  }

  function consumeInputs(location: BoardPiece): void {
    const recipe = location.location;
    if (!recipe) return;
    let pieces = world.pieces();
    for (const input of recipe.inputs) {
      const itemId = BULK_BY_ICON[input.icon];
      if (!itemId) continue;
      let left = input.count;
      for (const seat of inputSeats(location)) {
        if (left <= 0) break;
        const stack = occupantAt(pieces, seat.x, seat.z).filter(
          (piece) => piece.kind === "item" && piece.catalogId === itemId,
        );
        for (let i = stack.length - 1; i >= 0 && left > 0; i--) {
          const piece = stack[i];
          if (!piece) continue;
          world.removePiece(piece.instanceId);
          left -= 1;
        }
        pieces = world.pieces();
      }
    }
  }

  function plannedOutputs(location: BoardPiece): string[] {
    const recipe = location.location;
    if (!recipe) return [];
    const out: string[] = [];
    for (const always of recipe.always) {
      const itemId = iconItemId(always.icon);
      if (!itemId) continue;
      for (let i = 0; i < always.count; i++) out.push(itemId);
    }
    for (const chance of recipe.chances) {
      if (chance.chance == null) continue;
      if (Math.random() * 100 >= chance.chance) continue;
      const itemId = iconItemId(chance.icon);
      if (!itemId) continue;
      for (let i = 0; i < chance.count; i++) out.push(itemId);
    }
    return out;
  }

  function canPlaceAll(
    location: BoardPiece,
    itemIds: string[],
    pieces: BoardPiece[],
  ): boolean {
    const cap = world.stackCap();
    const virtual = new Map<string, { catalogId: string | null; size: number }>();
    for (const seat of outputSeats(location)) {
      const stack = occupantAt(pieces, seat.x, seat.z);
      virtual.set(cellKey(seat.x, seat.z), {
        catalogId: stack[0]?.kind === "item" ? stack[0].catalogId : null,
        size: stack.length,
      });
    }
    for (const itemId of itemIds) {
      let placed = false;
      for (const seat of outputSeats(location)) {
        const key = cellKey(seat.x, seat.z);
        const slot = virtual.get(key);
        if (!slot) continue;
        if (slot.size === 0) {
          slot.catalogId = itemId;
          slot.size = 1;
          placed = true;
          break;
        }
        if (slot.catalogId === itemId && slot.size < cap) {
          slot.size += 1;
          placed = true;
          break;
        }
      }
      if (!placed) return false;
    }
    return true;
  }

  function deliver(
    location: BoardPiece,
    itemIds: string[],
  ): boolean {
    if (!canPlaceAll(location, itemIds, world.pieces())) return false;
    for (const itemId of itemIds) {
      const pieces = world.pieces();
      const cap = world.stackCap();
      let placed = false;
      for (const seat of outputSeats(location)) {
        const stack = occupantAt(pieces, seat.x, seat.z);
        if (stack.length === 0) {
          world.spawnItem(itemId, seat.x, seat.z, null);
          placed = true;
          break;
        }
        const top = stack[0];
        if (
          top?.kind === "item" &&
          top.catalogId === itemId &&
          stack.length < cap
        ) {
          world.spawnItem(itemId, seat.x, seat.z, top.stackId);
          placed = true;
          break;
        }
      }
      if (!placed) return false;
    }
    return true;
  }

  function hasOutputPath(location: BoardPiece, pieces: BoardPiece[]): boolean {
    const recipe = location.location;
    if (!recipe) return false;
    const needed: string[] = [];
    for (const always of recipe.always) {
      const itemId = BULK_BY_ICON[always.icon] ?? (always.icon === "item" ? "item.bulk.food" : null);
      if (!itemId) continue;
      for (let i = 0; i < always.count; i++) needed.push(itemId);
    }
    if (needed.length === 0) return outputSeats(location).length > 0;
    return canPlaceAll(location, needed, pieces);
  }

  return {
    tick: (dtMs) => {
      const pieces = world.pieces();
      const liveIds = new Set(producers(pieces).map((piece) => piece.instanceId));
      for (const id of [...jobs.keys()]) {
        if (!liveIds.has(id)) jobs.delete(id);
      }

      for (const location of producers(pieces)) {
        const job = jobFor(location.instanceId);
        const staffed = staffCount(location, world.pieces()) > 0;

        if (job.locked) {
          if (deliver(location, job.pending)) {
            job.locked = false;
            job.pending = [];
            resetEffort(job);
          }
          continue;
        }

        if (!staffed) {
          job.crew = [];
          if (
            job.started &&
            location.location &&
            locationLosesEffortWhenIdle(location.location)
          ) {
            resetEffort(job);
          }
          continue;
        }

        if (!job.started) {
          // Nobody sets off while the clock stands still.
          if (isTrip(location) && dtMs <= 0) continue;
          const nowPieces = world.pieces();
          if (!hasInputs(location, nowPieces) || !hasOutputPath(location, nowPieces)) {
            continue;
          }
          consumeInputs(location);
          job.started = true;
          job.effortDoneMs = 0;
          job.effortCostMs = WORK_CYCLE_MS;
        }

        if (isTrip(location)) {
          job.crew = staffWorkers(location, world.pieces()).map((worker) => worker.instanceId);
        }
        const contribution = contributionFor(location, world.pieces());
        if (dtMs > 0 && contribution > 0) {
          job.effortDoneMs += contribution * dtMs;
          if (location.location) {
            for (const worker of staffWorkers(location, world.pieces())) {
              world.onWork?.(worker.instanceId, location.location, dtMs);
            }
          }
        }
        if (job.effortDoneMs < job.effortCostMs) continue;

        const pending = plannedOutputs(location);
        if (!deliver(location, pending)) {
          job.locked = true;
          job.pending = pending;
          job.crew = [];
          job.effortDoneMs = job.effortCostMs;
          continue;
        }
        resetEffort(job);
      }
    },
    snapshot: () => structuredClone([...jobs].map(([id, job]) => ({ id, ...job }))),
    restore: (saved) => {
      jobs.clear();
      for (const { id, ...job } of structuredClone(saved)) jobs.set(id, job);
    },
    jobs: () => {
      const pieces = world.pieces();
      return producers(pieces).map((location) => {
        const job = jobs.get(location.instanceId);
        const staffed = staffCount(location, pieces) > 0;
        const started = Boolean(job?.started || job?.locked);
        const contribution = contributionFor(location, pieces);
        const effortCostMs = job?.effortCostMs ?? WORK_CYCLE_MS;
        const effortDoneMs = job?.effortDoneMs ?? 0;
        const block = blockRead(location, pieces, job, staffed);
        const remainingMs = job?.locked
          ? 0
          : job
            ? remainingMsFor(job, contribution)
            : contribution > 0
              ? WORK_CYCLE_MS / contribution
              : WORK_CYCLE_MS;
        const progress = job?.locked
          ? 1
          : started
            ? Math.min(1, effortDoneMs / effortCostMs)
            : 0;
        return {
          locationInstanceId: location.instanceId,
          remainingMs,
          progress,
          visible: Boolean(
            (started && (staffed || job?.locked)) || block,
          ),
          blocked: Boolean(block),
          blockTitle: block?.title ?? "",
          blockDetail: block?.detail ?? "",
        };
      });
    },
    busyWorkers: () => {
      const pieces = world.pieces();
      const busy = new Set<number>();
      for (const location of locations(pieces)) {
        const job = jobs.get(location.instanceId);
        if (!job?.started || job.locked) continue;
        for (const worker of staffWorkers(location, pieces)) {
          busy.add(worker.instanceId);
        }
      }
      return [...busy];
    },
    trips: () => {
      const pieces = world.pieces();
      return producers(pieces).flatMap((location): Trip[] => {
        const job = jobs.get(location.instanceId);
        if (!job || job.crew.length === 0) return [];
        return [
          {
            locationInstanceId: location.instanceId,
            crew: [...job.crew],
            remainingMs: remainingMsFor(job, contributionFor(location, pieces)),
            progress: Math.min(1, job.effortDoneMs / job.effortCostMs),
          },
        ];
      });
    },
    seats: () => {
      const pieces = world.pieces();
      const marks: SeatCell[] = [];
      const seen = new Set<string>();
      for (const location of locations(pieces)) {
        for (const [dx, dz] of WORKER_DELTAS) {
          const cell = neighborCell(location.x, location.z, dx, dz);
          if (!world.cellAllows(cell.x, cell.z)) continue;
          const key = `w:${cellKey(cell.x, cell.z)}`;
          if (seen.has(key)) continue;
          seen.add(key);
          marks.push({ ...cell, kind: "worker" });
        }
        for (const [dx, dz] of RESOURCE_DELTAS) {
          const cell = neighborCell(location.x, location.z, dx, dz);
          if (!world.cellAllows(cell.x, cell.z)) continue;
          if (seatModeOf(location, dx, dz) === "none") continue;
          const key = `r:${cellKey(cell.x, cell.z)}`;
          if (seen.has(key)) continue;
          seen.add(key);
          marks.push({ ...cell, kind: "resource" });
        }
      }
      return marks;
    },
  };
}

function randomItemId(): string {
  const pick = RANDOM_ITEM_POOL[Math.floor(Math.random() * RANDOM_ITEM_POOL.length)];
  return pick?.id ?? "item.bulk.food";
}
