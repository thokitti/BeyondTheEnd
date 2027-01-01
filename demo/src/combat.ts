/**
 * Combat rules — mirrors design/combat.md.
 * Knows nothing about cards, pictures, or the mouse. The board tells it who
 * stands where and carries out what it decides, so the same rules run in the
 * demo and in tests/combat.test.ts.
 */

import { BASE_WEAPON_TIME, POWER_BASE } from "./itemLevel";
import { PLAY_MAT_CELL_X, PLAY_MAT_CELL_Z } from "./playMat";

/** Every working number to tune sits here. */
export const COMBAT = {
  hitBase: 0.8,
  /** Each point of weapon skill over the target's Movement: +0.25%. */
  hitPerPoint: 0.0025,
  hitMin: 0.5,
  hitMax: 0.95,
  /** A building in the line of fire takes this off a shot. */
  coverPenalty: 0.25,
  /** Damage rolls this far either side of the average. */
  damageSpread: 0.3,
  /** Now and then a hit lands perfectly. */
  critChance: 0.1,
  critFactor: 2,
  /** Bare hands: the Power of half a level 1 weapon. */
  fistPower: POWER_BASE / 2,
  /** Enemies take one step this often. */
  stepMs: 3000,
  /** Before the first strike a fighter waits this share of the weapon's Time. */
  openingMin: 0.25,
  openingMax: 0.75,
  /** How often an enemy shooter steps back instead of striking up close. */
  stepBackChance: 0.12,
  pullOutMs: 3000,
  downMs: 60_000,
  rescueMs: 8000,
  /** Share of full health after a rescue, without and with a medkit. */
  rescueHealth: 0.25,
  rescueHealthMedkit: 0.5,
  stealMs: 6000,
  /** Full health regained per colony hour of rest. */
  restPerHour: 0.2,
  /** At or below this share of health a person works at half speed. */
  woundedAt: 0.5,
  woundedWork: 0.5,
} as const;

export type Side = "friend" | "enemy";
export type CellKind = "out" | "free" | "person" | "building" | "goods";
export type EnemyRole = "hunter" | "thief";

export type Weapon = {
  name: string;
  power: number;
  /** Average damage of one clean hit before armor. */
  hit: number;
  timeMs: number;
  /** Radius in fields. Melee is 1. */
  reach: number;
};

export const FISTS: Weapon = {
  name: "Bare hands",
  power: COMBAT.fistPower,
  hit: COMBAT.fistPower,
  timeMs: BASE_WEAPON_TIME * 1000,
  reach: 1,
};

export type Fighter = {
  id: number;
  side: Side;
  cx: number;
  cz: number;
  health: number;
  maxHealth: number;
  armor: number;
  meleeScore: number;
  shootScore: number;
  moveScore: number;
  melee: Weapon;
  /** Null without a gun, or when it has neither loaded shots nor ammo. */
  gun: Weapon | null;
  loaded: number;
  /** Hunger slows recovery between strikes. */
  speed: number;
  /** In the player's hand: can be hit, cannot strike. */
  held: boolean;
  role?: EnemyRole;
  /** Rescue speed. */
  medicine?: number;
};

export type StrikeKind = "melee" | "ranged";

export type Strike = {
  attackerId: number;
  targetId: number;
  kind: StrikeKind;
  weapon: Weapon;
};

export type StrikeResult = Strike & {
  hit: boolean;
  crit: boolean;
  damage: number;
  cover: boolean;
};

export type CombatWorld = {
  fighters: () => Fighter[];
  cell: (cx: number, cz: number) => CellKind;
  goods: () => { id: number; cx: number; cz: number }[];
  /** Where people who are out now will come back to. They are not among the fighters. */
  awaited?: () => Cell[];
  move: (id: number, cx: number, cz: number) => void;
  spendShot: (id: number) => void;
  /** Returns the health left. */
  hurt: (id: number, damage: number) => number;
  die: (id: number, killerId: number | null) => void;
  steal: (thiefId: number, goodsId: number) => void;
  /** An enemy walked off the land. */
  escape: (id: number) => void;
  rescued: (id: number, rescuerId: number) => void;
  onSwing?: (strike: Strike, impactMs: number) => void;
  onStrike?: (result: StrikeResult) => void;
  onDown?: (id: number) => void;
  random?: () => number;
};

export type Goal = "fight" | "steal" | "leave" | "wait";

export type CombatJob = "melee" | "ranged" | "heal" | "down" | "escape" | "steal";

export type CombatView = {
  job: CombatJob;
  label: string;
  /** What the ring is counting to. */
  detail: string;
  progress: number;
  remainingMs: number;
  alarm: boolean;
};

type Cell = { cx: number; cz: number };

type Route = { next: Cell | null; end: Cell };

type State = {
  targetId: number | null;
  focusId: number | null;
  cooldownMs: number;
  cooldownTotalMs: number;
  swing: (Strike & { leftMs: number }) | null;
  stepLeftMs: number;
  stepping: boolean;
  /** Route in use. Looked up again a few times a second, not every tick. */
  plan: { key: string; leftMs: number; path: Route | null } | null;
  pullOut: { cx: number; cz: number; leftMs: number } | null;
  downMs: number | null;
  rescueMs: number;
  rescuerId: number | null;
  steal: { goodsId: number; leftMs: number } | null;
  loot: boolean;
  goal: Goal;
  /** What the goal points at, for the line on the ground. */
  goalCell: { cx: number; cz: number } | null;
};

/** Found again by itself within a moment, so a save leaves it out. */
type Passing = "targetId" | "swing" | "plan" | "goal" | "goalCell";

/** Everyone in a fight, by card number. A strike on its way starts over. */
export type CombatSnapshot = (Omit<State, Passing> & { id: number })[];

const PLAN_MS = 400;

/** The ways a card can walk. */
export const SIDES: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

/** Every field that counts as beside. */
export const AROUND: ReadonlyArray<readonly [number, number]> = [
  ...SIDES,
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

/** Distance in fields for walking and melee. A diagonal counts as one. */
export function steps(a: Cell, b: Cell): number {
  return Math.max(Math.abs(a.cx - b.cx), Math.abs(a.cz - b.cz));
}

/** Real distance on the mat, in field widths. Fields are taller than they are wide. */
export function gunDistance(a: Cell, b: Cell): number {
  return Math.hypot(a.cx - b.cx, ((a.cz - b.cz) * PLAY_MAT_CELL_Z) / PLAY_MAT_CELL_X);
}

/** Radius of the circle a gun covers, out to the far side of its last field. */
export function gunRadius(reach: number): number {
  return reach + 0.5;
}

/** In the circle, and not right beside. */
export function inGunCircle(from: Cell, to: Cell, reach: number): boolean {
  return steps(from, to) > 1 && gunDistance(from, to) <= gunRadius(reach);
}

/** Cells a straight line passes through, without the two ends or cut corners. */
export function lineCells(a: Cell, b: Cell): Cell[] {
  const dx = b.cx - a.cx;
  const dz = b.cz - a.cz;
  const count = Math.max(Math.abs(dx), Math.abs(dz)) * 12;
  const cells = new Map<string, Cell>();
  for (let i = 1; i < count; i += 1) {
    const x = a.cx + (dx * i) / count;
    const z = a.cz + (dz * i) / count;
    const cx = Math.round(x);
    const cz = Math.round(z);
    if (Math.abs(x - cx) > 0.25 || Math.abs(z - cz) > 0.25) continue;
    if ((cx === a.cx && cz === a.cz) || (cx === b.cx && cz === b.cz)) continue;
    cells.set(`${cx},${cz}`, { cx, cz });
  }
  return [...cells.values()];
}

export function hitChance(skill: number, movement: number, cover = false): number {
  const open = Math.min(
    COMBAT.hitMax,
    Math.max(
      COMBAT.hitMin,
      COMBAT.hitBase + (skill - movement) * COMBAT.hitPerPoint,
    ),
  );
  return cover ? open - COMBAT.coverPenalty : open;
}

/** Share of a hit that gets through armor. Equal Power and armor: half. */
export function armorFactor(weaponPower: number, armor: number): number {
  return weaponPower / (weaponPower + Math.max(0, armor));
}

/** Average damage per second, misses included. */
export function expectedDps(from: Fighter, to: Fighter, ranged: boolean): number {
  const weapon = ranged && from.gun ? from.gun : from.melee;
  const skill = ranged && from.gun ? from.shootScore : from.meleeScore;
  return (
    (weapon.hit *
      (1 + COMBAT.critChance * (COMBAT.critFactor - 1)) *
      armorFactor(weapon.power, to.armor) *
      hitChance(skill, to.moveScore) *
      from.speed) /
    (weapon.timeMs / 1000)
  );
}

export type Forecast = {
  word: "Easy" | "Even" | "Risky" | "Deadly";
  winSeconds: number;
  loseSeconds: number;
};

/** One against one in melee, from the health both have left. */
export function forecast(me: Fighter, them: Fighter): Forecast {
  const winSeconds = them.health / expectedDps(me, them, false);
  const loseSeconds = me.health / expectedDps(them, me, false);
  const edge = loseSeconds / winSeconds;
  const word =
    edge >= 1.35 ? "Easy" : edge >= 0.85 ? "Even" : edge >= 0.6 ? "Risky" : "Deadly";
  return { word, winSeconds, loseSeconds };
}

export type Targets = { kind: StrikeKind; ids: number[] };

export type CombatSim = {
  tick: (dtMs: number) => void;
  snapshot: () => CombatSnapshot;
  /** Before the first tick, with the cards already in place. */
  restore: (saved: CombatSnapshot) => void;
  /** In a fight, pulling out, or down. Such a person does no other work. */
  engaged: (id: number) => boolean;
  /** An enemy stands beside them, so they cannot simply walk away. */
  locked: (id: number) => boolean;
  /** An enemy aims at them or is within two spaces: no time to set off on a trip. */
  threatened: (id: number) => boolean;
  isDown: (id: number) => boolean;
  /** Carries something stolen. */
  hasLoot: (id: number) => boolean;
  order: (id: number, targetId: number) => void;
  /** Read the mat again. Call before asking canShoot or targetsOf. */
  sync: () => void;
  /** Who this person could hit from where they stand, and with what. */
  targetsOf: (id: number) => Targets | null;
  pullOut: (id: number, cx: number, cz: number) => void;
  canShoot: (from: Fighter, to: Cell) => { clear: boolean; cover: boolean };
  view: (id: number) => CombatView | null;
  goalOf: (id: number) => { goal: Goal; cell: Cell | null } | null;
  focusOf: (id: number) => number | null;
  forget: (id: number) => void;
  /** Down or pulling out: the player cannot pick them up. */
  rooted: (id: number) => boolean;
  /** The player put this person somewhere new. */
  placed: (id: number) => void;
};

export function createCombatSim(world: CombatWorld): CombatSim {
  const random = world.random ?? Math.random;
  const states = new Map<number, State>();
  let now: Fighter[] = [];

  function stateOf(id: number): State {
    const existing = states.get(id);
    if (existing) return existing;
    const created: State = {
      targetId: null,
      focusId: null,
      cooldownMs: 0,
      cooldownTotalMs: 0,
      swing: null,
      stepLeftMs: COMBAT.stepMs,
      stepping: false,
      plan: null,
      pullOut: null,
      downMs: null,
      rescueMs: 0,
      rescuerId: null,
      steal: null,
      loot: false,
      goal: "wait",
      goalCell: null,
    };
    states.set(id, created);
    return created;
  }

  const byId = (id: number | null) =>
    id === null ? undefined : now.find((entry) => entry.id === id);
  const standing = (fighter: Fighter) =>
    fighter.health > 0 && stateOf(fighter.id).downMs === null;
  const foesOf = (fighter: Fighter) =>
    now.filter((other) => other.side !== fighter.side && standing(other));
  const foesBeside = (fighter: Fighter) =>
    foesOf(fighter).filter((other) => steps(fighter, other) === 1);

  const attackersOn = (foe: Fighter) =>
    now.filter((other) => states.get(other.id)?.targetId === foe.id).length;

  /** Own people block the shot. Buildings give cover. */
  function lineOfFire(from: Fighter, to: Cell): { clear: boolean; cover: boolean } {
    let cover = false;
    for (const cell of lineCells(from, to)) {
      const friend = now.some(
        (other) =>
          other.side === from.side &&
          other.id !== from.id &&
          other.cx === cell.cx &&
          other.cz === cell.cz &&
          standing(other),
      );
      if (friend) return { clear: false, cover };
      if (world.cell(cell.cx, cell.cz) === "building") cover = true;
    }
    return { clear: true, cover };
  }

  const inShot = (from: Fighter, to: Cell) =>
    from.gun !== null &&
    inGunCircle(from, to, from.gun.reach) &&
    lineOfFire(from, to).clear;

  function pickTarget(fighter: Fighter, state: State): Fighter | null {
    const beside = foesBeside(fighter);
    const focus = byId(state.focusId);
    // A chosen target counts until it falls or gets out of reach.
    if (
      state.focusId !== null &&
      (!focus || !standing(focus) || (steps(fighter, focus) > 1 && !inShot(fighter, focus)))
    ) {
      state.focusId = null;
    }
    if (beside.length > 0) {
      return (
        beside.find((foe) => foe.id === state.focusId) ??
        beside.find((foe) => foe.id === state.targetId) ??
        // Own people finish off the weakest. Enemies spread out.
        beside.reduce((best, foe) =>
          fighter.side === "friend"
            ? foe.health < best.health ? foe : best
            : attackersOn(foe) < attackersOn(best) ? foe : best,
        )
      );
    }
    if (!fighter.gun) return null;
    if (focus && state.focusId !== null) return focus;
    const current = byId(state.targetId);
    if (current && standing(current) && inShot(fighter, current)) return current;
    return (
      foesOf(fighter)
        .filter((foe) => inShot(fighter, foe))
        .sort((a, b) => gunDistance(fighter, a) - gunDistance(fighter, b) || a.health - b.health)[0] ??
      null
    );
  }

  function land(swing: Strike): void {
    const attacker = byId(swing.attackerId);
    const target = byId(swing.targetId);
    if (!attacker || !target || !standing(target)) return;
    const ranged = swing.kind === "ranged";
    const { cover } = ranged ? lineOfFire(attacker, target) : { cover: false };
    const skill = ranged ? attacker.shootScore : attacker.meleeScore;
    const hit = random() < hitChance(skill, target.moveScore, cover);
    const crit = hit && random() < COMBAT.critChance;
    const roll =
      (1 + (random() * 2 - 1) * COMBAT.damageSpread) * (crit ? COMBAT.critFactor : 1);
    const damage = hit
      ? Math.max(
          1,
          Math.round(
            swing.weapon.hit * armorFactor(swing.weapon.power, target.armor) * roll,
          ),
        )
      : 0;
    world.onStrike?.({ ...swing, hit, crit, damage, cover });
    if (!hit) return;
    target.health = world.hurt(target.id, damage);
    const state = stateOf(target.id);
    if (target.health > 0) return;
    state.swing = null;
    state.targetId = null;
    state.pullOut = null;
    if (target.side === "enemy") {
      world.die(target.id, attacker.id);
      states.delete(target.id);
    } else {
      state.downMs = COMBAT.downMs;
      state.focusId = null;
      world.onDown?.(target.id);
    }
  }

  function startSwing(fighter: Fighter, state: State, target: Fighter): void {
    const ranged = steps(fighter, target) > 1;
    const weapon = ranged && fighter.gun ? fighter.gun : fighter.melee;
    if (ranged) {
      if (fighter.loaded <= 0) return;
      fighter.loaded -= 1;
      world.spendShot(fighter.id);
    }
    const impactMs = ranged ? 260 : Math.min(800, 220 + weapon.timeMs * 0.07);
    const strike: Strike = {
      attackerId: fighter.id,
      targetId: target.id,
      kind: ranged ? "ranged" : "melee",
      weapon,
    };
    state.swing = { ...strike, leftMs: impactMs };
    state.cooldownMs = weapon.timeMs;
    state.cooldownTotalMs = weapon.timeMs;
    world.onSwing?.(strike, impactMs);
  }

  /** Shortest walk over free cells to the nearest cell that passes the test. */
  function route(
    from: Cell,
    arrived: (cell: Cell) => boolean,
  ): Route | null {
    if (arrived(from)) return { next: null, end: from };
    const seen = new Map<string, Cell | null>([[`${from.cx},${from.cz}`, null]]);
    const queue: Cell[] = [{ cx: from.cx, cz: from.cz }];
    for (let head = 0; head < queue.length && head < 1500; head += 1) {
      const cell = queue[head]!;
      for (const [dx, dz] of SIDES) {
        const next = { cx: cell.cx + dx, cz: cell.cz + dz };
        const key = `${next.cx},${next.cz}`;
        if (seen.has(key) || world.cell(next.cx, next.cz) !== "free") continue;
        seen.set(key, cell);
        if (arrived(next)) {
          let first = next;
          for (;;) {
            const before = seen.get(`${first.cx},${first.cz}`);
            if (!before || (before.cx === from.cx && before.cz === from.cz)) break;
            first = before;
          }
          return { next: first, end: next };
        }
        queue.push(next);
      }
    }
    return null;
  }

  function planned(
    fighter: Fighter,
    state: State,
    key: string,
    dt: number,
    arrived: (cell: Cell) => boolean,
  ): Route | null {
    const plan = state.plan;
    if (plan && plan.key === key && plan.leftMs > 0) {
      plan.leftMs -= dt;
      return plan.path;
    }
    const path = route(fighter, arrived);
    state.plan = { key, leftMs: PLAN_MS, path };
    return path;
  }

  const atEdge = (cell: Cell) =>
    SIDES.some(([dx, dz]) => world.cell(cell.cx + dx, cell.cz + dz) === "out");

  function walkToward(
    fighter: Fighter,
    state: State,
    path: { next: Cell | null } | null,
    dt: number,
  ): boolean {
    if (!path?.next) {
      state.stepping = false;
      state.stepLeftMs = COMBAT.stepMs;
      return false;
    }
    state.stepping = true;
    state.stepLeftMs -= dt * fighter.speed;
    if (state.stepLeftMs > 0) return true;
    state.plan = null;
    if (world.cell(path.next.cx, path.next.cz) !== "free") {
      // Someone got there first. Look for another way.
      state.stepLeftMs = PLAN_MS;
      return true;
    }
    state.stepLeftMs += COMBAT.stepMs;
    fighter.cx = path.next.cx;
    fighter.cz = path.next.cz;
    world.move(fighter.id, fighter.cx, fighter.cz);
    return true;
  }

  function leave(fighter: Fighter, state: State, dt: number): void {
    state.goal = "leave";
    const path = planned(fighter, state, "leave", dt, atEdge);
    state.goalCell = path?.end ?? null;
    if (path && !path.next) {
      // One more step takes them off the land.
      state.stepping = true;
      state.stepLeftMs -= dt * fighter.speed;
      if (state.stepLeftMs > 0) return;
      states.delete(fighter.id);
      world.escape(fighter.id);
      return;
    }
    walkToward(fighter, state, path, dt);
  }

  /**
   * An enemy shooter with someone beside them now and then takes a step back,
   * so the gun works again. It costs them a free strike.
   */
  function stepBack(fighter: Fighter, state: State): boolean {
    if (fighter.side !== "enemy" || !fighter.gun || fighter.loaded <= 0) return false;
    if (random() >= COMBAT.stepBackChance) return false;
    const foes = foesOf(fighter);
    const beside = foesBeside(fighter);
    const spot = SIDES.map(([dx, dz]) => ({ cx: fighter.cx + dx, cz: fighter.cz + dz })).find(
      (cell) =>
        world.cell(cell.cx, cell.cz) === "free" &&
        foes.every((foe) => steps(cell, foe) > 1) &&
        foes.some((foe) => inShot({ ...fighter, ...cell }, foe)),
    );
    if (!spot) return false;
    freeStrike(beside, fighter);
    state.targetId = null;
    state.plan = null;
    state.stepLeftMs = COMBAT.stepMs;
    fighter.cx = spot.cx;
    fighter.cz = spot.cz;
    world.move(fighter.id, spot.cx, spot.cz);
    return true;
  }

  /** Turning your back costs one strike, right away. */
  function freeStrike(beside: Fighter[], leaver: Fighter): void {
    const foe = beside.find((other) => !other.held && !stateOf(other.id).swing);
    if (!foe) return;
    const foeState = stateOf(foe.id);
    foeState.targetId = leaver.id;
    startSwing(foe, foeState, leaver);
  }

  /** Returns false when there is nobody to go for. */
  function hunt(fighter: Fighter, state: State, dt: number): boolean {
    const foes = foesOf(fighter);
    if (foes.length === 0) return false;
    state.goal = "fight";
    const path = planned(fighter, state, "hunt", dt, (cell) =>
      foes.some((foe) =>
        fighter.gun
          ? inShot({ ...fighter, cx: cell.cx, cz: cell.cz }, foe)
          : steps(cell, foe) === 1,
      ),
    );
    const end = path?.end ?? fighter;
    const nearest = foes.reduce((best, foe) =>
      steps(end, foe) < steps(end, best) ? foe : best,
    );
    state.goalCell = { cx: nearest.cx, cz: nearest.cz };
    if (path) walkToward(fighter, state, path, dt);
    else {
      // Walled off: close in as far as the free cells allow.
      const now = steps(fighter, nearest);
      walkToward(fighter, state, planned(fighter, state, "close", dt, (cell) => steps(cell, nearest) < now), dt);
    }
    return true;
  }

  /** With nobody home, enemies stand beside someone who is out and wait for them. */
  function lieInWait(fighter: Fighter, state: State, dt: number): boolean {
    const awaited = world.awaited?.() ?? [];
    if (awaited.length === 0) return false;
    const path = planned(fighter, state, "wait", dt, (cell) => awaited.some((at) => steps(at, cell) === 1));
    if (!path) return false;
    state.goal = "wait";
    state.goalCell = null;
    walkToward(fighter, state, path, dt);
    return true;
  }

  /** Returns false when nothing can be reached. */
  function thieve(fighter: Fighter, state: State, dt: number): boolean {
    const goods = world.goods();
    if (state.steal) {
      const aim = goods.find((entry) => entry.id === state.steal!.goodsId);
      if (!aim || steps(aim, fighter) !== 1) state.steal = null;
      else {
        state.stepping = false;
        state.steal.leftMs -= dt * fighter.speed;
        if (state.steal.leftMs > 0) return true;
        state.steal = null;
        state.loot = true;
        state.stepLeftMs = COMBAT.stepMs;
        world.steal(fighter.id, aim.id);
        return true;
      }
    }
    const path = planned(fighter, state, "steal", dt, (cell) => goods.some((aim) => steps(aim, cell) === 1));
    if (!path) return false;
    const aim = goods.find((entry) => steps(entry, path.end) === 1);
    if (!aim) {
      state.plan = null;
      return true;
    }
    state.goal = "steal";
    state.goalCell = { cx: aim.cx, cz: aim.cz };
    if (!walkToward(fighter, state, path, dt)) {
      state.steal = { goodsId: aim.id, leftMs: COMBAT.stealMs };
    }
    return true;
  }

  function tickDown(fighter: Fighter, state: State, dt: number): void {
    const helper = now.find(
      (other) =>
        other.side === fighter.side &&
        other.id !== fighter.id &&
        standing(other) &&
        !other.held &&
        steps(other, fighter) === 1 &&
        foesBeside(other).length === 0 &&
        stateOf(other.id).targetId === null &&
        stateOf(other.id).pullOut === null,
    );
    if (helper) {
      state.rescuerId = helper.id;
      state.rescueMs += dt * (helper.medicine ?? 1);
      if (state.rescueMs < COMBAT.rescueMs) return;
      states.delete(fighter.id);
      world.rescued(fighter.id, helper.id);
      return;
    }
    state.rescuerId = null;
    state.rescueMs = 0;
    state.downMs! -= dt;
    if (state.downMs! > 0) return;
    states.delete(fighter.id);
    world.die(fighter.id, null);
  }

  function tickFighter(fighter: Fighter, dt: number): void {
    const state = stateOf(fighter.id);
    if (state.downMs !== null) {
      tickDown(fighter, state, dt);
      return;
    }
    if (fighter.health <= 0) return;
    state.cooldownMs = Math.max(0, state.cooldownMs - dt * fighter.speed);
    if (state.swing) {
      state.swing.leftMs -= dt;
      if (state.swing.leftMs <= 0) {
        const swing = state.swing;
        state.swing = null;
        land(swing);
      }
      return;
    }
    if (state.pullOut) {
      state.targetId = null;
      state.pullOut.leftMs -= dt;
      if (state.pullOut.leftMs > 0) return;
      const { cx, cz } = state.pullOut;
      state.pullOut = null;
      if (world.cell(cx, cz) === "free") {
        fighter.cx = cx;
        fighter.cz = cz;
        world.move(fighter.id, cx, cz);
      }
      return;
    }
    if (fighter.held) return;

    const running = fighter.side === "enemy" && state.loot;
    const target = running ? null : pickTarget(fighter, state);
    if (target) {
      if (state.targetId === null) {
        const ranged = steps(fighter, target) > 1;
        const time = (ranged && fighter.gun ? fighter.gun : fighter.melee).timeMs;
        state.cooldownMs = Math.max(state.cooldownMs, time * (COMBAT.openingMin + random() * (COMBAT.openingMax - COMBAT.openingMin)));
        state.cooldownTotalMs = time;
      }
      state.targetId = target.id;
      state.stepping = false;
      state.steal = null;
      state.goal = "fight";
      state.goalCell = { cx: target.cx, cz: target.cz };
      if (state.cooldownMs > 0) return;
      if (steps(fighter, target) === 1 && stepBack(fighter, state)) return;
      startSwing(fighter, state, target);
      return;
    }
    state.targetId = null;
    // Only the player moves their own people.
    if (fighter.side !== "enemy") return;
    if (running) leave(fighter, state, dt);
    else if (fighter.role === "thief") {
      if (!thieve(fighter, state, dt) && !hunt(fighter, state, dt) && !lieInWait(fighter, state, dt)) {
        leave(fighter, state, dt);
      }
    } else if (!hunt(fighter, state, dt) && !thieve(fighter, state, dt) && !lieInWait(fighter, state, dt)) {
      leave(fighter, state, dt);
    }
  }

  return {
    tick: (dtMs) => {
      // A tab left in the background does not fight its battles on return.
      let left = Math.min(dtMs, 500);
      while (left > 0) {
        const dt = Math.min(50, left);
        left -= dt;
        now = world.fighters();
        if (now.length === 0) return;
        const live = new Set(now.map((entry) => entry.id));
        for (const id of states.keys()) if (!live.has(id)) states.delete(id);
        for (const fighter of [...now]) {
          if (live.has(fighter.id) && (fighter.health > 0 || states.has(fighter.id))) {
            tickFighter(fighter, dt);
          }
        }
      }
    },
    snapshot: () =>
      structuredClone(
        [...states].map(([id, { targetId: _t, swing: _s, plan: _p, goal: _g, goalCell: _c, ...kept }]) => ({
          id,
          ...kept,
        })),
      ),
    restore: (saved) => {
      states.clear();
      for (const { id, ...kept } of structuredClone(saved)) Object.assign(stateOf(id), kept);
    },
    threatened: (id) => {
      const fighter = byId(id);
      if (!fighter) return false;
      return foesOf(fighter).some(
        (foe) => states.get(foe.id)?.targetId === id || steps(foe, fighter) <= 2,
      );
    },
    engaged: (id) => {
      const state = states.get(id);
      return Boolean(
        state &&
          (state.targetId !== null ||
            state.swing ||
            state.pullOut ||
            state.downMs !== null),
      );
    },
    locked: (id) => {
      const fighter = world.fighters().find((entry) => entry.id === id);
      if (!fighter || states.get(id)?.downMs != null) return false;
      return world
        .fighters()
        .some(
          (other) =>
            other.side !== fighter.side &&
            other.health > 0 &&
            states.get(other.id)?.downMs == null &&
            steps(other, fighter) === 1,
        );
    },
    isDown: (id) => states.get(id)?.downMs != null,
    hasLoot: (id) => states.get(id)?.loot ?? false,
    order: (id, targetId) => {
      const state = stateOf(id);
      state.focusId = targetId;
      state.targetId = null;
    },
    pullOut: (id, cx, cz) => {
      const state = stateOf(id);
      if (state.downMs !== null || state.pullOut) return;
      state.pullOut = { cx, cz, leftMs: COMBAT.pullOutMs };
      state.targetId = null;
      now = world.fighters();
      const fighter = byId(id);
      if (fighter) freeStrike(foesBeside(fighter), fighter);
    },
    sync: () => {
      now = world.fighters();
    },
    targetsOf: (id) => {
      const fighter = byId(id);
      if (!fighter || !standing(fighter) || fighter.held || states.get(id)?.pullOut) return null;
      const beside = foesBeside(fighter);
      const found = beside.length > 0 ? beside : foesOf(fighter).filter((foe) => inShot(fighter, foe));
      if (found.length === 0) return null;
      return { kind: beside.length > 0 ? "melee" : "ranged", ids: found.map((foe) => foe.id) };
    },
    canShoot: lineOfFire,
    view: (id) => {
      const state = states.get(id);
      if (!state) return null;
      const ring = (
        job: CombatJob,
        label: string,
        detail: string,
        remainingMs: number,
        totalMs: number,
        alarm = false,
      ): CombatView => ({
        job,
        label,
        detail,
        remainingMs,
        progress: totalMs > 0 ? 1 - remainingMs / totalMs : 1,
        alarm,
      });
      if (state.downMs !== null) {
        return state.rescuerId !== null
          ? ring("heal", "Getting up", "Someone is patching them up. Back on their feet when the ring is full.", COMBAT.rescueMs - state.rescueMs, COMBAT.rescueMs)
          : ring("down", "Down", "Dies when the time runs out. Put someone beside them to help them up.", state.downMs, COMBAT.downMs, true);
      }
      if (state.pullOut) return ring("escape", "Pulling out", "Out of the fight when the ring is full.", state.pullOut.leftMs, COMBAT.pullOutMs, true);
      if (state.targetId !== null) {
        const fighter = byId(id);
        const foe = byId(state.targetId);
        const ranged = Boolean(fighter?.gun && foe && steps(fighter, foe) > 1);
        return ring(
          ranged ? "ranged" : "melee",
          ranged ? "Shooting" : "Fighting",
          `Next ${ranged ? "shot" : "strike"} when the ring is full.`,
          state.cooldownMs,
          state.cooldownTotalMs,
        );
      }
      if (state.steal) return ring("steal", "Stealing", "Takes the goods when the ring is full.", state.steal.leftMs, COMBAT.stealMs, true);
      return null;
    },
    goalOf: (id) => {
      const state = states.get(id);
      return state ? { goal: state.goal, cell: state.goalCell } : null;
    },
    focusOf: (id) => states.get(id)?.focusId ?? null,
    forget: (id) => {
      states.delete(id);
    },
    rooted: (id) => {
      const state = states.get(id);
      return Boolean(state && (state.pullOut || state.downMs !== null));
    },
    placed: (id) => {
      const state = states.get(id);
      if (!state) return;
      state.plan = null;
      state.targetId = null;
    },
  };
}
