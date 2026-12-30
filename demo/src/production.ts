/** Location work cycles, seats, consume, and output. */

import { WORK_CYCLE_MS } from "./clock";
import { ALL_ITEM_CARDS } from "./itemData";
import type { ResourceIconId, StarterLocation } from "./locationData";
import { PLAY_MAT_CELL_X, PLAY_MAT_CELL_Z } from "./playMat";

export const STAFFING_CAP = 2;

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
  workerSpeed?: (instanceId: number) => number;
};

type LocationJob = {
  elapsedMs: number;
  cycleMs: number;
  started: boolean;
  locked: boolean;
  pending: string[];
};

export type ProductionSim = {
  tick: (dtMs: number) => void;
  jobs: () => LocationJobView[];
  seats: () => SeatCell[];
  busyWorkers: () => number[];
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
      elapsedMs: 0,
      cycleMs: WORK_CYCLE_MS,
      started: false,
      locked: false,
      pending: [],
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

  function workerSpeed(instanceId: number): number {
    const speed = world.workerSpeed ? world.workerSpeed(instanceId) : 1;
    return Math.max(0.25, Math.min(1, speed));
  }

  function staffWorkers(location: BoardPiece, pieces: BoardPiece[]): BoardPiece[] {
    const workers: BoardPiece[] = [];
    for (const [dx, dz] of WORKER_DELTAS) {
      const cell = neighborCell(location.x, location.z, dx, dz);
      const top = occupantAt(pieces, cell.x, cell.z).at(-1);
      if (top?.kind === "character" && workerReady(top.instanceId)) {
        workers.push(top);
      }
    }
    return workers.slice(0, STAFFING_CAP);
  }

  function staffCount(location: BoardPiece, pieces: BoardPiece[]): number {
    return staffWorkers(location, pieces).length;
  }

  function cycleMsFor(location: BoardPiece, pieces: BoardPiece[]): number {
    const workers = staffWorkers(location, pieces);
    if (workers.length === 0) return WORK_CYCLE_MS;
    const speed = Math.min(...workers.map((worker) => workerSpeed(worker.instanceId)));
    return WORK_CYCLE_MS / speed;
  }

  function resourceSeats(location: BoardPiece): { x: number; z: number }[] {
    return RESOURCE_DELTAS.map(([dx, dz]) =>
      neighborCell(location.x, location.z, dx, dz),
    ).filter((cell) => world.cellAllows(cell.x, cell.z));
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
    for (const seat of resourceSeats(location)) {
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
        `Missing ${name}. Need ${input.count} on a resource seat; ${have} ${have === 1 ? "is" : "are"} in place.`,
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
          "Output is full. The finished goods have nowhere to land. Free a resource seat.",
      };
    }
    if (!staffed || job?.started) return null;
    const lines = missingInputLines(location, pieces);
    if (!hasOutputPath(location, pieces)) {
      lines.push(
        "Output is full. Free a resource seat so this cycle's goods can land.",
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
      for (const seat of resourceSeats(location)) {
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
    for (const seat of resourceSeats(location)) {
      const stack = occupantAt(pieces, seat.x, seat.z);
      virtual.set(cellKey(seat.x, seat.z), {
        catalogId: stack[0]?.kind === "item" ? stack[0].catalogId : null,
        size: stack.length,
      });
    }
    for (const itemId of itemIds) {
      let placed = false;
      for (const seat of resourceSeats(location)) {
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
      for (const seat of resourceSeats(location)) {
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
    if (needed.length === 0) return resourceSeats(location).length > 0;
    return canPlaceAll(location, needed, pieces);
  }

  return {
    tick: (dtMs) => {
      const pieces = world.pieces();
      const liveIds = new Set(locations(pieces).map((piece) => piece.instanceId));
      for (const id of [...jobs.keys()]) {
        if (!liveIds.has(id)) jobs.delete(id);
      }

      for (const location of locations(pieces)) {
        const job = jobFor(location.instanceId);
        const staffed = staffCount(location, world.pieces()) > 0;

        if (job.locked) {
          if (deliver(location, job.pending)) {
            job.locked = false;
            job.pending = [];
            job.elapsedMs = 0;
            job.started = false;
          }
          continue;
        }

        if (!staffed) continue;

        if (!job.started) {
          const nowPieces = world.pieces();
          if (!hasInputs(location, nowPieces) || !hasOutputPath(location, nowPieces)) {
            continue;
          }
          consumeInputs(location);
          job.started = true;
          job.elapsedMs = 0;
          job.cycleMs = cycleMsFor(location, nowPieces);
        } else {
          job.cycleMs = cycleMsFor(location, world.pieces());
        }

        if (dtMs > 0) job.elapsedMs += dtMs;
        if (job.elapsedMs < job.cycleMs) continue;

        const pending = plannedOutputs(location);
        if (!deliver(location, pending)) {
          job.locked = true;
          job.pending = pending;
          job.elapsedMs = job.cycleMs;
          continue;
        }
        job.elapsedMs = 0;
        job.started = false;
      }
    },
    jobs: () => {
      const pieces = world.pieces();
      return locations(pieces).map((location) => {
        const job = jobs.get(location.instanceId);
        const staffed = staffCount(location, pieces) > 0;
        const elapsed = job?.elapsedMs ?? 0;
        const started = Boolean(job?.started || job?.locked);
        const cycleMs =
          job?.started || job?.locked
            ? (job?.cycleMs ?? WORK_CYCLE_MS)
            : cycleMsFor(location, pieces);
        const block = blockRead(location, pieces, job, staffed);
        const remainingMs = job?.locked
          ? 0
          : Math.max(0, cycleMs - elapsed);
        const progress = job?.locked
          ? 1
          : started
            ? Math.min(1, elapsed / cycleMs)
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
  const pool = ALL_ITEM_CARDS.filter((item) => !item.id.startsWith("item.ammo."));
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return pick?.id ?? "item.bulk.food";
}
