/** Finishing blueprints and quests on the board: staff, spend, keep-effort, mint, discard. */

import type { BlueprintCard, BlueprintOutput } from "./blueprintData";
import {
  cellKey,
  neighborCell,
  type BoardPiece,
} from "./production";
import { WORK_CYCLE_MS } from "./clock";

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

/** What a job needs to know about its card. Blueprints fit as they are; quests make one. */
export type WorkPlan = Pick<BlueprintCard, "effortCostMs" | "goods" | "usesLeft"> & {
  output: BlueprintOutput | { kind: "quest" };
};

export type EngineeringGoodFill = {
  itemId: string;
  have: number;
  need: number;
};

export type EngineeringJobView = {
  blueprintInstanceId: number;
  remainingMs: number;
  progress: number;
  visible: boolean;
  blocked: boolean;
  blockTitle: string;
  blockDetail: string;
  goods: EngineeringGoodFill[];
};

export type EngineeringWorld = {
  pieces: () => BoardPiece[];
  cellAllows: (x: number, z: number) => boolean;
  removePiece: (instanceId: number) => void;
  /** Full speed of this engineer: hunger, skill, and so on. */
  workerSpeed?: (instanceId: number) => number;
  /** Called for every person who put work in this tick. */
  onWork?: (instanceId: number, dtMs: number) => void;
  blueprintFor: (instanceId: number) => WorkPlan | null;
  characterLevel: (instanceId: number) => number;
  itemLevel: (instanceId: number) => number;
  locationBusyWorkers: () => number[];
  setUsesLeft: (instanceId: number, usesLeft: number) => void;
  spawnLocation: (
    locationId: string,
    level: number,
    nearX: number,
    nearZ: number,
  ) => boolean;
  raiseStackCap: (amount: number) => void;
  clearLand: (nearX: number, nearZ: number) => boolean;
  /** The card stays on the mat until the player opens it. */
  finishQuest: (instanceId: number) => void;
};

type PeopleShare = {
  effort: number;
  level: number;
};

type EngineeringJob = {
  effortDoneMs: number;
  effortCostMs: number;
  started: boolean;
  people: Map<number, PeopleShare>;
  materialLevels: number[];
  fed: Map<string, number>;
  feedingItemId: number | null;
};

export type EngineeringFeed = {
  blueprintInstanceId: number;
  itemInstanceId: number;
  itemId: string;
};

/** Plans and quests under way, by card number. A card flying into a plan counts as not handed in yet. */
export type EngineeringSnapshot = (Omit<EngineeringJob, "people" | "fed" | "feedingItemId"> & {
  id: number;
  people: [number, PeopleShare][];
  fed: [string, number][];
})[];

export type EngineeringSim = {
  tick: (dtMs: number) => void;
  snapshot: () => EngineeringSnapshot;
  /** Before the first tick, with the cards already in place. */
  restore: (saved: EngineeringSnapshot) => void;
  jobs: () => EngineeringJobView[];
  busyWorkers: () => number[];
  nextFeed: () => EngineeringFeed | null;
  beginFeed: (blueprintInstanceId: number, itemInstanceId: number) => boolean;
  commitFeed: (blueprintInstanceId: number, itemInstanceId: number) => boolean;
  abortFeed: (blueprintInstanceId: number) => void;
  abortIdleFeeds: () => void;
};

export function createEngineeringSim(world: EngineeringWorld): EngineeringSim {
  const jobs = new Map<number, EngineeringJob>();

  function jobFor(id: number, plan: WorkPlan): EngineeringJob {
    const existing = jobs.get(id);
    if (existing) return existing;
    const created: EngineeringJob = {
      effortDoneMs: 0,
      effortCostMs: plan.effortCostMs,
      started: false,
      people: new Map(),
      materialLevels: [],
      fed: new Map(),
      feedingItemId: null,
    };
    jobs.set(id, created);
    return created;
  }

  function grounded(pieces: BoardPiece[]): BoardPiece[] {
    return pieces.filter((piece) => !piece.held);
  }

  function papers(pieces: BoardPiece[]): BoardPiece[] {
    return grounded(pieces).filter(
      (piece) =>
        piece.stackIndex === 0 && Boolean(world.blueprintFor(piece.instanceId)),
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

  function workerSpeed(instanceId: number): number {
    const speed = world.workerSpeed ? world.workerSpeed(instanceId) : 1;
    return Math.max(0.25, speed);
  }

  function locationBusy(): Set<number> {
    return new Set(world.locationBusyWorkers());
  }

  function staffWorkers(paper: BoardPiece, pieces: BoardPiece[]): BoardPiece[] {
    const workers: BoardPiece[] = [];
    for (const [dx, dz] of WORKER_DELTAS) {
      const cell = neighborCell(paper.x, paper.z, dx, dz);
      const top = occupantAt(pieces, cell.x, cell.z).at(-1);
      if (top?.kind === "character") workers.push(top);
    }
    // Asked last: it makes every place look for its people.
    if (workers.length === 0) return workers;
    const busy = locationBusy();
    return workers.filter((worker) => !busy.has(worker.instanceId));
  }

  function contributionOf(workers: readonly BoardPiece[]): number {
    return workers.reduce((sum, worker) => sum + workerSpeed(worker.instanceId), 0);
  }

  function resourceSeats(paper: BoardPiece): { x: number; z: number }[] {
    return RESOURCE_DELTAS.flatMap(([dx, dz]) => {
      const cell = neighborCell(paper.x, paper.z, dx, dz);
      if (!world.cellAllows(cell.x, cell.z)) return [];
      return [cell];
    });
  }

  function fedCount(job: EngineeringJob, itemId: string): number {
    return job.fed.get(itemId) ?? 0;
  }

  function goodsFed(job: EngineeringJob, plan: WorkPlan): boolean {
    return plan.goods.every((good) => fedCount(job, good.itemId) >= good.count);
  }

  function missingGoodsLines(job: EngineeringJob, plan: WorkPlan): string[] {
    const lines: string[] = [];
    for (const good of plan.goods) {
      const have = fedCount(job, good.itemId);
      if (have >= good.count) continue;
      lines.push(
        `Missing ${good.name}. Need ${good.count} fed into the blueprint; ${have} ${have === 1 ? "is" : "are"} in.`,
      );
    }
    return lines;
  }

  function nextNeighborGood(
    paper: BoardPiece,
    plan: WorkPlan,
    job: EngineeringJob,
    pieces: BoardPiece[],
  ): EngineeringFeed | null {
    if (job.started || job.feedingItemId !== null) return null;
    for (const good of plan.goods) {
      if (fedCount(job, good.itemId) >= good.count) continue;
      for (const seat of resourceSeats(paper)) {
        const stack = occupantAt(pieces, seat.x, seat.z).filter(
          (piece) => piece.kind === "item" && piece.catalogId === good.itemId,
        );
        const top = stack.at(-1);
        if (!top) continue;
        return {
          blueprintInstanceId: paper.instanceId,
          itemInstanceId: top.instanceId,
          itemId: good.itemId,
        };
      }
    }
    return null;
  }

  function remainingMsFor(job: EngineeringJob, contribution: number): number {
    const leftover = Math.max(0, job.effortCostMs - job.effortDoneMs);
    if (contribution <= 0) return leftover;
    return leftover / contribution;
  }

  function recordPeople(
    job: EngineeringJob,
    paper: BoardPiece,
    pieces: BoardPiece[],
    dtMs: number,
  ): void {
    if (dtMs <= 0) return;
    for (const worker of staffWorkers(paper, pieces)) {
      const speed = workerSpeed(worker.instanceId);
      const share = job.people.get(worker.instanceId) ?? {
        effort: 0,
        level: world.characterLevel(worker.instanceId),
      };
      share.effort += speed * dtMs;
      share.level = world.characterLevel(worker.instanceId);
      job.people.set(worker.instanceId, share);
      world.onWork?.(worker.instanceId, dtMs);
    }
  }

  function outputLevel(job: EngineeringJob): number {
    let peopleEffort = 0;
    let peopleWeighted = 0;
    for (const share of job.people.values()) {
      peopleEffort += share.effort;
      peopleWeighted += share.level * share.effort;
    }
    const peopleLevel =
      peopleEffort > 0 ? peopleWeighted / peopleEffort : 1;
    if (job.materialLevels.length === 0) {
      return clampLevel(peopleLevel);
    }
    const materialLevel =
      job.materialLevels.reduce((sum, level) => sum + level, 0) /
      job.materialLevels.length;
    return clampLevel(peopleLevel * 0.5 + materialLevel * 0.5);
  }

  function resetJob(job: EngineeringJob, plan: WorkPlan): void {
    job.effortDoneMs = 0;
    job.effortCostMs = plan.effortCostMs;
    job.started = false;
    job.people.clear();
    job.materialLevels = [];
    job.fed.clear();
    job.feedingItemId = null;
  }

  function finishJob(
    paper: BoardPiece,
    plan: WorkPlan,
    job: EngineeringJob,
  ): boolean {
    if (plan.output.kind === "quest") {
      world.finishQuest(paper.instanceId);
      jobs.delete(paper.instanceId);
      return true;
    }
    const level = outputLevel(job);
    if (plan.output.kind === "location") {
      const spawned = world.spawnLocation(
        plan.output.locationId,
        level,
        paper.x,
        paper.z,
      );
      if (!spawned) return false;
    } else if (plan.output.kind === "land") {
      if (!world.clearLand(paper.x, paper.z)) return false;
    } else {
      world.raiseStackCap(plan.output.amount);
    }
    const usesLeft = Math.max(0, plan.usesLeft - 1);
    world.setUsesLeft(paper.instanceId, usesLeft);
    if (usesLeft <= 0) {
      world.removePiece(paper.instanceId);
      jobs.delete(paper.instanceId);
      return true;
    }
    resetJob(job, { ...plan, usesLeft });
    return true;
  }

  return {
    tick: (dtMs) => {
      const pieces = world.pieces();
      // A lifted or stacked paper keeps what was already put into it.
      const liveIds = new Set(
        pieces
          .filter((piece) => world.blueprintFor(piece.instanceId))
          .map((piece) => piece.instanceId),
      );
      for (const id of [...jobs.keys()]) {
        if (!liveIds.has(id)) jobs.delete(id);
      }

      for (const paper of papers(pieces)) {
        const plan = world.blueprintFor(paper.instanceId);
        if (!plan || plan.usesLeft <= 0) continue;
        const job = jobFor(paper.instanceId, plan);
        const nowPieces = world.pieces();
        const staffed = staffWorkers(paper, nowPieces).length > 0;

        if (!staffed) continue;

        if (!job.started) {
          if (!goodsFed(job, plan) || job.feedingItemId !== null) continue;
          job.started = true;
          job.effortDoneMs = 0;
          job.effortCostMs = plan.effortCostMs;
        }

        const contribution = contributionOf(staffWorkers(paper, world.pieces()));
        if (dtMs > 0 && contribution > 0) {
          job.effortDoneMs += contribution * dtMs;
          recordPeople(job, paper, world.pieces(), dtMs);
        }
        if (job.effortDoneMs < job.effortCostMs) continue;
        job.effortDoneMs = job.effortCostMs;
        finishJob(paper, world.blueprintFor(paper.instanceId) ?? plan, job);
      }
    },
    snapshot: () =>
      structuredClone(
        [...jobs].map(([id, { feedingItemId: _, people, fed, ...job }]) => ({
          id,
          ...job,
          people: [...people],
          fed: [...fed],
        })),
      ),
    restore: (saved) => {
      jobs.clear();
      for (const { id, people, fed, ...job } of structuredClone(saved)) {
        jobs.set(id, { ...job, people: new Map(people), fed: new Map(fed), feedingItemId: null });
      }
    },
    jobs: () => {
      const pieces = world.pieces();
      return papers(pieces).flatMap((paper) => {
        const plan = world.blueprintFor(paper.instanceId);
        if (!plan) return [];
        const job = jobFor(paper.instanceId, plan);
        const workers = staffWorkers(paper, pieces);
        const staffed = workers.length > 0;
        const started = job.started;
        const contribution = contributionOf(workers);
        const effortCostMs = job.effortCostMs ?? plan.effortCostMs ?? WORK_CYCLE_MS;
        const effortDoneMs = job.effortDoneMs;
        const missing = !started && staffed ? missingGoodsLines(job, plan) : [];
        const blocked = missing.length > 0;
        const goods = plan.goods.map((good) => ({
          itemId: good.itemId,
          have: started ? good.count : fedCount(job, good.itemId),
          need: good.count,
        }));
        const remainingMs = job
          ? remainingMsFor(job, contribution)
          : contribution > 0
            ? effortCostMs / contribution
            : effortCostMs;
        const progress = started
          ? Math.min(1, effortDoneMs / effortCostMs)
          : 0;
        return [
          {
            blueprintInstanceId: paper.instanceId,
            remainingMs,
            progress,
            visible: Boolean((started && staffed) || blocked),
            blocked,
            blockTitle: blocked ? "Engineering blocked" : "",
            blockDetail: blocked ? missing.join("\n") : "",
            goods,
          },
        ];
      });
    },
    busyWorkers: () => {
      const pieces = world.pieces();
      const busy = new Set<number>();
      for (const paper of papers(pieces)) {
        const job = jobs.get(paper.instanceId);
        if (!job?.started) continue;
        for (const worker of staffWorkers(paper, pieces)) {
          busy.add(worker.instanceId);
        }
      }
      return [...busy];
    },
    nextFeed: () => {
      const pieces = world.pieces();
      for (const paper of papers(pieces)) {
        const plan = world.blueprintFor(paper.instanceId);
        if (!plan || plan.usesLeft <= 0 || plan.goods.length === 0) continue;
        const job = jobFor(paper.instanceId, plan);
        const feed = nextNeighborGood(paper, plan, job, pieces);
        if (feed) return feed;
      }
      return null;
    },
    beginFeed: (blueprintInstanceId, itemInstanceId) => {
      const plan = world.blueprintFor(blueprintInstanceId);
      if (!plan) return false;
      const job = jobFor(blueprintInstanceId, plan);
      if (job.started || job.feedingItemId !== null) return false;
      const pieces = world.pieces();
      const paper = papers(pieces).find(
        (piece) => piece.instanceId === blueprintInstanceId,
      );
      if (!paper) return false;
      const next = nextNeighborGood(paper, plan, job, pieces);
      if (!next || next.itemInstanceId !== itemInstanceId) return false;
      job.feedingItemId = itemInstanceId;
      return true;
    },
    commitFeed: (blueprintInstanceId, itemInstanceId) => {
      const plan = world.blueprintFor(blueprintInstanceId);
      if (!plan) return false;
      const job = jobs.get(blueprintInstanceId);
      if (!job || job.feedingItemId !== itemInstanceId) return false;
      const piece = world.pieces().find((entry) => entry.instanceId === itemInstanceId);
      const good = plan.goods.find((entry) => entry.itemId === piece?.catalogId);
      job.feedingItemId = null;
      if (!piece || !good || fedCount(job, good.itemId) >= good.count) return false;
      job.fed.set(good.itemId, fedCount(job, good.itemId) + 1);
      job.materialLevels.push(world.itemLevel(itemInstanceId));
      world.removePiece(itemInstanceId);
      return true;
    },
    abortFeed: (blueprintInstanceId) => {
      const job = jobs.get(blueprintInstanceId);
      if (job) job.feedingItemId = null;
    },
    abortIdleFeeds: () => {
      for (const job of jobs.values()) job.feedingItemId = null;
    },
  };
}

function clampLevel(level: number): number {
  return Math.min(60, Math.max(1, Math.round(level)));
}
