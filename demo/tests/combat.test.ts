/** Combat rules and balance. Run with: npm test */

import {
  COMBAT,
  FISTS,
  armorFactor,
  createCombatSim,
  forecast,
  gunDistance,
  hitChance,
  inGunCircle,
  lineCells,
  steps,
  type CellKind,
  type Fighter,
  type StrikeResult,
  type Weapon,
} from "../src/combat";
import { rawLevelBaseline } from "../src/itemLevel";
import { WORK_CYCLE_MS } from "../src/clock";
import { locationById } from "../src/locationData";
import { PLAY_MAT_CELL_X, PLAY_MAT_CELL_Z } from "../src/playMat";
import { createProductionSim, type BoardPiece } from "../src/production";
import { characterMaxHealth } from "../src/characterFace";
import { CHARACTER_CARDS, withCharacterLevel } from "../src/characterData";

let failed = 0;
let passed = 0;
function check(name: string, ok: boolean, got?: unknown): void {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? "  ok  " : " FAIL "} ${name}${got === undefined ? "" : `  (${String(got)})`}`);
}
const near = (value: number, want: number, slack: number) => Math.abs(value - want) <= slack;

function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const weapon = (level: number, time = 4, reach = 1): Weapon => ({
  name: "test",
  power: rawLevelBaseline(level),
  hit: (rawLevelBaseline(level) * time) / 4,
  timeMs: time * 1000,
  reach,
});

let nextId = 1;
function fighter(side: Fighter["side"], cx: number, cz: number, over: Partial<Fighter> & { level?: number } = {}): Fighter {
  const level = over.level ?? 1;
  const maxHealth = Math.ceil(rawLevelBaseline(level) * 5);
  return {
    id: nextId++, side, cx, cz,
    health: maxHealth, maxHealth,
    armor: rawLevelBaseline(level),
    meleeScore: 2, shootScore: 2, moveScore: 2,
    melee: weapon(level), gun: null, loaded: 0,
    speed: 1, held: false,
    ...over,
  };
}

/** A small mat: 11 × 7 like the starting land. */
function arena(list: Fighter[], opts: { seed?: number; buildings?: [number, number][]; goods?: [number, number][]; awaited?: () => { cx: number; cz: number }[] } = {}) {
  const live = [...list];
  const goods = (opts.goods ?? []).map(([cx, cz], i) => ({ id: 900 + i, cx, cz }));
  const log = { strikes: [] as StrikeResult[], dead: [] as number[], down: [] as number[], rescued: [] as number[], stolen: [] as number[], escaped: [] as number[], firstContactShots: 0 };
  const cell = (cx: number, cz: number): CellKind => {
    if (Math.abs(cx) > 5 || Math.abs(cz) > 3) return "out";
    if (live.some((f) => f.cx === cx && f.cz === cz)) return "person";
    if (opts.buildings?.some(([x, z]) => x === cx && z === cz)) return "building";
    if (goods.some((g) => g.cx === cx && g.cz === cz)) return "goods";
    return "free";
  };
  const drop = (id: number) => {
    const at = live.findIndex((f) => f.id === id);
    if (at >= 0) live.splice(at, 1);
  };
  const get = (id: number) => live.find((f) => f.id === id)!;
  const sim = createCombatSim({
    fighters: () => live.map((f) => ({ ...f })),
    cell,
    goods: () => goods,
    awaited: opts.awaited,
    move: (id, cx, cz) => Object.assign(get(id), { cx, cz }),
    spendShot: (id) => { get(id).loaded -= 1; },
    hurt: (id, damage) => (get(id).health = Math.max(0, get(id).health - damage)),
    die: (id) => { log.dead.push(id); drop(id); },
    steal: (_thief, id) => { log.stolen.push(id); goods.splice(goods.findIndex((g) => g.id === id), 1); },
    escape: (id) => { log.escaped.push(id); drop(id); },
    rescued: (id) => { log.rescued.push(id); get(id).health = get(id).maxHealth * COMBAT.rescueHealth; },
    onStrike: (s) => log.strikes.push(s),
    onDown: (id) => log.down.push(id),
    random: seeded(opts.seed ?? 1),
  });
  let time = 0;
  const run = (ms: number, until: () => boolean = () => false) => {
    const end = time + ms;
    while (time < end && !until()) { sim.tick(50); time += 50; }
    return time;
  };
  return { sim, live, log, run, get, goods, time: () => time };
}

function rate(runs: number, setup: (seed: number) => { friends: Fighter[]; foes: Fighter[]; buildings?: [number, number][] }) {
  let wins = 0; let seconds = 0; let left = 0;
  for (let seed = 1; seed <= runs; seed += 1) {
    const { friends, foes, buildings } = setup(seed * 7919);
    const a = arena([...friends, ...foes], { seed: seed * 104729, buildings });
    const foeIds = foes.map((f) => f.id);
    a.run(600_000, () => foeIds.every((id) => a.log.dead.includes(id)) || a.log.down.length === friends.length);
    const won = foeIds.every((id) => a.log.dead.includes(id));
    if (won) {
      wins += 1;
      const pool = friends.reduce((sum, f) => sum + f.maxHealth, 0);
      left += friends.reduce((sum, f) => sum + Math.max(0, a.live.find((l) => l.id === f.id)?.health ?? 0), 0) / pool;
    }
    seconds += a.time() / 1000;
  }
  return { win: wins / runs, seconds: seconds / runs, left: wins ? left / wins : 0 };
}
const rifle = (over: Partial<Fighter> = {}) => ({ gun: weapon(1, 4, 8), loaded: 20, melee: FISTS, ...over });
const pct = (n: number) => `${Math.round(n * 100)}%`;
const RUNS = 800;
/** The runner starts one process per part. */
const part = process.env.PART ?? "all";
const inPart = (name: string) => part === "all" || part === name;

if (inPart("rules")) {
console.log("\nFormulas");
check("Power is 10 at level 1", rawLevelBaseline(1) === 10);
check("Power is about 311 at level 60", near(rawLevelBaseline(60), 311, 1), rawLevelBaseline(60).toFixed(1));
check("Equal armor halves a hit", armorFactor(10, 10) === 0.5);
check("Hit chance is 80% between equals", hitChance(5, 5) === 0.8);
check("Hit chance stays within 50% and 95%", hitChance(500, 0) === 0.95 && hitChance(0, 500) === 0.5);
check("Cover takes off 25 points", near(hitChance(5, 5, true), 0.55, 1e-9));
const maya = CHARACTER_CARDS[0]!;
check("Maya starts with about 50 health", near(characterMaxHealth(maya), 51, 1), characterMaxHealth(maya));
check("Level 60 health is about 31 times level 1", near(characterMaxHealth(withCharacterLevel(maya, 60)) / characterMaxHealth(maya), 31, 1));
check("A straight line passes the cells between", lineCells({ cx: 0, cz: 0 }, { cx: 3, cz: 0 }).length === 2);
check("A diagonal line passes the cells between", lineCells({ cx: 0, cz: 0 }, { cx: 3, cz: 3 }).length === 2);
check("A line that only grazes a cell does not pass it", lineCells({ cx: 0, cz: 0 }, { cx: 2, cz: 1 }).length === 0);

}

if (inPart("duels")) {
console.log("\nBalance, full armor on both sides");
for (const level of [1, 20, 60]) {
  const r = rate(RUNS, () => ({ friends: [fighter("friend", 0, 0, { level })], foes: [fighter("enemy", 1, 0, { level })] }));
  check(`Even duel at level ${level}: fair, 35–55 s`, near(r.win, 0.5, 0.05) && r.seconds > 35 && r.seconds < 55, `${pct(r.win)}, ${r.seconds.toFixed(0)} s`);
}
const bare = rate(RUNS, () => ({ friends: [fighter("friend", 0, 0, { armor: 0 })], foes: [fighter("enemy", 1, 0, { armor: 0 })] }));
check("No armor: about half as long", bare.seconds > 17 && bare.seconds < 29, `${bare.seconds.toFixed(0)} s`);
}
if (inPart("weapons")) {
for (const [time, name] of [[1, "Knife"], [2, "Broadsword"], [8, "Cudgel"]] as const) {
  const r = rate(RUNS, () => ({ friends: [fighter("friend", 0, 0, { level: 10, melee: weapon(10, time) })], foes: [fighter("enemy", 1, 0, { level: 10 })] }));
  check(`${name} against axe is a fair choice (35–65%)`, r.win > 0.35 && r.win < 0.65, pct(r.win));
}
}
if (inPart("gaps")) {
for (const [gap, low, high] of [[2, 0.8, 0.95], [5, 0.95, 1], [10, 0.97, 1]] as const) {
  const r = rate(RUNS, () => ({ friends: [fighter("friend", 0, 0, { level: 10 + gap })], foes: [fighter("enemy", 1, 0, { level: 10 })] }));
  check(`${gap} levels ahead wins ${pct(low)}–${pct(high)}`, r.win >= low && r.win <= high, `${pct(r.win)}, ${r.seconds.toFixed(0)} s, ${pct(r.left)} health left`);
}
}

if (inPart("groups")) {
console.log("\nGroups");
const two = rate(RUNS, () => ({ friends: [fighter("friend", 0, 0), fighter("friend", 2, 0)], foes: [fighter("enemy", 1, 0)] }));
check("Two against one nearly always wins", two.win > 0.95, `${pct(two.win)}, ${pct(two.left)} health left`);
for (const n of [2, 3]) {
  const spots: [number, number][] = [[1, 0], [-1, 0], [0, 1]];
  const r = rate(RUNS, () => ({ friends: [fighter("friend", 0, 0, { level: 20 })], foes: spots.slice(0, n).map(([x, z]) => fighter("enemy", x, z, { level: 10 })) }));
  console.log(`        10 levels ahead, alone against ${n}: wins ${pct(r.win)}`);
}

}

if (inPart("ranged")) {
console.log("\nRanged");
{
  const shooter = fighter("friend", -5, 0, rifle());
  const brute = fighter("enemy", 3, 0, { health: 5000, maxHealth: 5000 });
  const a = arena([shooter, brute]);
  a.run(60_000, () => steps(a.get(brute.id), shooter) === 1);
  const shots = a.log.strikes.filter((s) => s.attackerId === shooter.id).length;
  check("A rifle gets 4–6 shots before contact", shots >= 4 && shots <= 6, shots);
  a.log.strikes.length = 0;
  a.run(10_000);
  check("With an enemy beside them, shooters use melee", a.log.strikes.filter((s) => s.attackerId === shooter.id).every((s) => s.kind === "melee"));
}
const alone = rate(RUNS, () => ({ friends: [fighter("friend", -5, 0, rifle())], foes: [fighter("enemy", 3, 0)] }));
const gunAndAxe = rate(RUNS, () => ({ friends: [fighter("friend", -5, 0, rifle({ melee: weapon(1) }))], foes: [fighter("enemy", 3, 0)] }));
check("A lone shooter without a melee weapon loses to an axe", alone.win < 0.4, pct(alone.win));
check("Rifle plus axe beats axe", gunAndAxe.win > 0.6, pct(gunAndAxe.win));
}

if (inPart("mixed")) {
  const foes = () => [fighter("enemy", 3, 0), fighter("enemy", 3, 1)];
  const line = rate(RUNS, () => ({ friends: [fighter("friend", -2, 0), fighter("friend", -2, 1)], foes: foes() }));
  const apart = rate(RUNS, () => ({ friends: [fighter("friend", -4, 1), fighter("friend", -2, 0)], foes: foes() }));
  const withGun = rate(RUNS, () => ({ friends: [fighter("friend", -2, 0), fighter("friend", -2, 1, rifle({ melee: weapon(1) }))], foes: foes() }));
  const gunApart = rate(RUNS, () => ({ friends: [fighter("friend", -2, 0), fighter("friend", -4, 1, rifle({ melee: weapon(1) }))], foes: foes() }));
  check("A line beats the same number walking in", line.win > 0.65, pct(line.win));
  check("Standing apart loses the same fight", apart.win < 0.1, pct(apart.win));
  check("A rifle in the line makes it stronger", withGun.win > line.win, pct(withGun.win));
  check("A rifle also helps people who stand apart", gunApart.win > apart.win, pct(gunApart.win));
}

if (inPart("rules")) {
{
  const shooter = fighter("friend", 0, 0, rifle());
  const a = arena([shooter, fighter("friend", 1, 0, {}), fighter("enemy", 3, 0, { health: 9999, speed: 0.0001 })]);
  a.run(12_000);
  check("Own people block the shot", a.log.strikes.length === 0);
  const b = arena([fighter("friend", 0, 0, rifle()), fighter("enemy", 3, 0, { health: 9999, speed: 0.0001 })], { buildings: [[1, 0]] });
  b.run(12_000);
  check("A building gives cover", b.log.strikes.length > 0 && b.log.strikes.every((s) => s.cover));
}

console.log("\nBehavior");
{
  const still = { health: 9999, speed: 0.0001 };
  const shooter = fighter("friend", -4, 0, rifle());
  const close = fighter("enemy", 0, 1, still);
  const far = fighter("enemy", 2, -1, still);
  const a = arena([shooter, close, far]);
  a.run(6_000);
  check("Guns fire by themselves, at the nearest enemy", a.log.strikes.length > 0 && a.log.strikes.every((s) => s.targetId === close.id));
  check("Shooting counts as a fight, so work pauses", a.sim.engaged(shooter.id));
  a.sim.order(shooter.id, far.id);
  a.log.strikes.length = 0;
  a.run(12_000);
  check("They stay on a chosen target", a.log.strikes.length > 1 && a.log.strikes.slice(1).every((s) => s.targetId === far.id));
  a.get(far.id).cx = 5;
  a.run(2_000);
  check("Out of reach: they choose for themselves again", a.sim.focusOf(shooter.id) === null);
  a.live.splice(1);
  a.run(1_000);
  check("No enemy in reach: back to work", !a.sim.engaged(shooter.id));
}
{
  const shooter = fighter("friend", 0, 0, rifle());
  const beside = fighter("enemy", 1, 1, { health: 9999 });
  const far = fighter("enemy", 4, 0, { health: 9999, speed: 0.0001 });
  const a = arena([shooter, beside, far]);
  a.sim.sync();
  const near1 = a.sim.targetsOf(shooter.id);
  check("An enemy on the diagonal leaves only melee", near1?.kind === "melee" && near1.ids.join() === String(beside.id));
  a.run(12_000);
  check("Diagonal neighbors strike each other", a.log.strikes.some((s) => s.attackerId === shooter.id && s.kind === "melee") && a.log.strikes.some((s) => s.attackerId === beside.id));
  a.live.splice(1, 1);
  a.sim.sync();
  const far1 = a.sim.targetsOf(shooter.id);
  check("Without one, the gun can be aimed", far1?.kind === "ranged" && far1.ids.join() === String(far.id));
}
{
  let backed = 0; let free = 0; let shot = 0; let melee = 0;
  for (let seed = 1; seed <= 200; seed += 1) {
    const me = fighter("friend", 0, 0, { health: 99999 });
    const gunner = fighter("enemy", 1, 0, rifle({ health: 99999 }));
    const a = arena([me, gunner], { seed });
    a.run(20_000, () => steps(a.get(gunner.id), me) > 1);
    melee += a.log.strikes.filter((s) => s.attackerId === gunner.id && s.kind === "melee").length;
    if (steps(a.get(gunner.id), me) === 1) continue;
    backed += 1;
    a.log.strikes.length = 0;
    a.run(8_000);
    if (a.log.strikes[0]?.attackerId === me.id) free += 1;
    if (a.log.strikes.some((s) => s.attackerId === gunner.id && s.kind === "ranged")) shot += 1;
  }
  check("Enemy shooters mostly strike up close", melee > backed * 3, `${melee} strikes, ${backed} steps back in 200 fights`);
  check("Stepping back costs a strike, then they shoot", backed > 20 && free > backed * 0.9 && shot > backed * 0.9, `${free} and ${shot} of ${backed}`);
}
{
  const me = fighter("friend", 0, 0, { health: 9999 });
  const foe = fighter("enemy", 1, 0, { melee: weapon(1, 8) });
  const a = arena([me, foe]);
  a.run(1000);
  check("Locked with an enemy beside", a.sim.locked(me.id));
  a.sim.pullOut(me.id, -3, 0);
  a.run(1000);
  check("Pulling out costs a strike at once", a.log.strikes.some((s) => s.attackerId === foe.id));
  check("They are still there during the pull-out", a.get(me.id).cx === 0);
  a.run(2500);
  check("They get away after 3 s", a.get(me.id).cx === -3);
}
{
  const me = fighter("friend", 0, 0, { health: 1 });
  const friend = fighter("friend", -3, 0, {});
  const foe = fighter("enemy", 1, 0, { meleeScore: 500 });
  const a = arena([me, friend, foe]);
  a.run(30_000, () => a.log.down.length > 0);
  check("Zero health means down, not dead", a.log.down[0] === me.id && !a.log.dead.includes(me.id));
  a.live.splice(a.live.findIndex((f) => f.id === foe.id), 1);
  a.get(friend.id).cx = -1;
  a.run(9_000);
  check("Someone beside them gets them up in 8 s", a.log.rescued[0] === me.id && !a.sim.isDown(me.id));
}
{
  const me = fighter("friend", 0, 0, { health: 1 });
  const foe = fighter("enemy", 1, 0, { meleeScore: 500 });
  const a = arena([me, foe]);
  a.run(30_000, () => a.log.down.length > 0);
  a.run(61_000);
  check("Nobody comes: they die after 60 s", a.log.dead.includes(me.id));
}
{
  const thief = fighter("enemy", 5, 0, { role: "thief" });
  const a = arena([fighter("friend", -5, 3), thief], { goods: [[2, 0]] });
  a.run(120_000, () => a.log.escaped.length > 0);
  check("A thief takes goods and leaves", a.log.stolen.length === 1 && a.log.escaped[0] === thief.id, `${a.time() / 1000} s`);
}
{
  const a = arena([fighter("friend", 0, 0), fighter("enemy", 5, 0)], { buildings: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] });
  a.run(30_000);
  check("Nobody gets through a full ring of buildings", a.log.strikes.length === 0);
}
{
  const foes = [0, 1, -1].map((cz) => fighter("enemy", 5, cz, { health: 9999 }));
  const a = arena([fighter("friend", 0, 0, { health: 99999 }), ...foes]);
  a.run(40_000);
  const spots = new Set(a.live.map((f) => `${f.cx},${f.cz}`));
  check("Three enemies surround one person without overlapping", spots.size === 4 && foes.every((f) => steps(a.get(f.id), { cx: 0, cz: 0 }) === 1), [...spots].join(" "));
}

{
  const me = fighter("friend", 0, 0);
  const other = fighter("friend", -3, 0);
  const foe = fighter("enemy", 1, 0, { health: 60 });
  const a = arena([me, other, foe]);
  a.sim.order(other.id, foe.id);
  a.run(60_000);
  check("Your people never walk, not even with an order", a.get(other.id).cx === -3);
}
}

if (inPart("trips")) {
console.log("\nReach is a circle");
{
  const from = { cx: 0, cz: 0 };
  const lit: { cx: number; cz: number }[] = [];
  for (let cz = -12; cz <= 12; cz += 1) for (let cx = -12; cx <= 12; cx += 1) if (inGunCircle(from, { cx, cz }, 8)) lit.push({ cx, cz });
  const far = Math.max(...lit.map((to) => gunDistance(from, to)));
  const missed = [...Array(625).keys()].map((i) => ({ cx: (i % 25) - 12, cz: Math.floor(i / 25) - 12 }))
    .filter((to) => steps(from, to) > 1 && !inGunCircle(from, to, 8));
  check("Every field inside the circle is in reach, none outside", far <= 8.5 && missed.every((to) => gunDistance(from, to) > 8.5), `${lit.length} fields`);
  check("The corner of the old square is out of reach", !inGunCircle(from, { cx: 8, cz: 6 }, 8) && inGunCircle(from, { cx: 8, cz: 0 }, 8));
}
console.log("\nTrips");
{
  const piece = (instanceId: number, kind: BoardPiece["kind"], cx: number, cz: number, place?: string): BoardPiece => ({
    instanceId, kind, catalogId: place ?? null, location: place ? locationById(place) ?? null : null,
    x: cx * PLAY_MAT_CELL_X, z: cz * PLAY_MAT_CELL_Z, stackId: instanceId, stackIndex: 0, held: false,
  });
  const forest = piece(1, "location", 0, 0, "location.external.forest");
  const mine = piece(2, "location", 2, 0, "location.external.mine");
  const ann = piece(3, "character", 1, 0);
  const pieces = [forest, mine, ann];
  let next = 100;
  let safe = false;
  const sim = createProductionSim({
    canSetOff: () => safe,
    pieces: () => pieces, stackCap: () => 50, cellAllows: () => true,
    spawnItem: (id, x, z) => { pieces.push({ ...piece(next++, "item", 0, 0), catalogId: id, x, z }); },
    removePiece: () => {},
  });
  const out = () => sim.trips().flatMap((trip) => trip.crew.map((id) => `${id}@${trip.locationInstanceId}`));
  sim.tick(0);
  check("Nobody sets off while the game is paused", out().length === 0);
  sim.tick(100);
  check("Nobody sets off with an enemy close by", out().length === 0);
  safe = true;
  sim.tick(100);
  safe = false;
  sim.tick(100);
  check("Work at an outside place sends the worker away", out().join() === "3@1", out().join());
  const bo = piece(4, "character", 0, 1);
  pieces.push(bo);
  safe = true;
  sim.tick(100);
  check("Someone who joins goes along on the same trip", out().join() === "3@1,4@1", out().join());
  check("Nobody is out at two places at once", new Set(sim.trips().flatMap((trip) => trip.crew)).size === out().length);
  let ms = 0;
  while (out().some((entry) => entry.endsWith("@1")) && ms < WORK_CYCLE_MS * 2) { sim.tick(100); ms += 100; }
  check("They are back when the cycle is done", !out().some((entry) => entry.endsWith("@1")) && pieces.some((entry) => entry.kind === "item"), `${ms / 1000} s with two people`);
  /** Where the first goods of one trip land. */
  const firstLanding = (kept: string | null) => {
    const spots: string[] = [];
    const at = (x: number, z: number) => `${Math.round(x / PLAY_MAT_CELL_X)},${Math.round(z / PLAY_MAT_CELL_Z)}`;
    const trip = createProductionSim({
      pieces: () => [forest, ann], stackCap: () => 50, cellAllows: () => true, removePiece: () => {},
      reserved: (x, z) => at(x, z) === kept, spawnItem: (_id, x, z) => spots.push(at(x, z)),
    });
    for (let t = 0; t <= WORK_CYCLE_MS + 200 && spots.length === 0; t += 100) trip.tick(100);
    return spots[0];
  };
  const usual = firstLanding(null)!;
  const other = firstLanding(usual);
  check("Goods do not land on a reserved space", usual !== undefined && other !== undefined && other !== usual, `${usual} becomes ${other}`);
  const indoors = createProductionSim({
    pieces: () => [piece(1, "location", 0, 0, "location.building.sawmill"), piece(3, "character", 1, 0), ...Array.from({ length: 9 }, (_, i) => ({ ...piece(50 + i, "item", -1, 0), catalogId: "item.bulk.wood", stackIndex: i }))],
    stackCap: () => 50, cellAllows: () => true, spawnItem: () => {}, removePiece: () => {},
  });
  indoors.tick(100);
  check("Work inside the camp is not a trip", indoors.busyWorkers().length === 1 && indoors.trips().length === 0);
}
{
  // Nobody home but one person who is out: the raider neither leaves nor hits them.
  const out = fighter("friend", -4, 0);
  for (const gun of [false, true]) {
    let away = true;
    Object.assign(out, { health: out.maxHealth });
    const raider = fighter("enemy", 5, -3, gun ? rifle() : {});
    const a = arena([raider], { awaited: () => (away ? [out] : []) });
    a.run(40_000);
    const at = a.get(raider.id);
    check(`A raider ${gun ? "with a gun " : ""}waits beside someone who is out`, a.log.escaped.length === 0 && a.log.strikes.length === 0 && steps(at, out) === 1);
    away = false;
    a.live.push(out);
    a.run(100);
    check("With an enemy that close they do not set off again", a.sim.threatened(out.id));
    check("Back home, they are in a fight at once", a.sim.engaged(out.id) && a.sim.engaged(raider.id));
  }
  const empty = arena([fighter("enemy", 5, -3)]);
  empty.run(20_000);
  check("With nobody at all, raiders leave", empty.log.escaped.length === 1);
}
}

if (inPart("forecast")) {
console.log("\nForecast against real results");
for (const gap of [-6, -3, -2, -1, 0, 1, 2, 3, 6]) {
  const me = fighter("friend", 0, 0, { level: 20 + gap });
  const them = fighter("enemy", 1, 0, { level: 20 });
  const r = rate(600, () => ({ friends: [{ ...me }], foes: [{ ...them }] }));
  const { word } = forecast(me, them);
  const range = { Easy: [0.8, 1], Even: [0.4, 0.8], Risky: [0.07, 0.4], Deadly: [0, 0.07] }[word];
  check(`${gap >= 0 ? "+" : ""}${gap} levels says ${word}`, r.win >= range[0]! && r.win <= range[1]!, pct(r.win));
}

}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exitCode = 1;
