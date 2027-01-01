/** Hunger, work, and engineering, and how they go on after a save. Run with: npm test */

import { SMELTER_BLUEPRINT } from "../src/blueprintData";
import { WORK_CYCLE_MS } from "../src/clock";
import { createCombatSim, type Fighter } from "../src/combat";
import { createEngineeringSim, type WorkPlan } from "../src/engineering";
import {
  FOOD_DEGRADE_MS,
  HUNGER_MAX,
  applyHungerHours,
  createCharacterVitals,
  degradeFoodItem,
  finishMeal,
  starveLoss,
  workSpeedFactor,
} from "../src/hunger";
import { ALL_ITEM_CARDS } from "../src/itemData";
import { locationById } from "../src/locationData";
import { PLAY_MAT_CELL_X, PLAY_MAT_CELL_Z } from "../src/playMat";
import { createProductionSim, type BoardPiece } from "../src/production";
import { check, finish, same, stored } from "./check";

console.log("\nHunger");
{
  const fresh = createCharacterVitals(20);
  check("an hour costs one point of hunger", applyHungerHours(fresh, 1).hunger === 1);
  const starving = applyHungerHours(fresh, HUNGER_MAX + 3);
  check("health only goes at full hunger", applyHungerHours(fresh, HUNGER_MAX).health === 20 && starving.health === 20 - 3 * starveLoss(20), starving.health);
  check("health stops at zero", applyHungerHours(fresh, 1000).health === 0);
  check("hours can be split freely", same(applyHungerHours(applyHungerHours(fresh, 60), 55), applyHungerHours(fresh, 115)));
  const fed = finishMeal({ ...fresh, hunger: 30, eatRemainingMs: 5 }, 20);
  check("a meal takes its food value off", fed.hunger === 10 && fed.eatRemainingMs === 0);
  check("never below zero", finishMeal({ ...fresh, hunger: 5 }, 20).hunger === 0);
  check("hungry people work slower, but they work", workSpeedFactor(25) === 1 && workSpeedFactor(60) < 1 && workSpeedFactor(100) === 0.25);
  const food = ALL_ITEM_CARDS.find((item) => item.edible)!;
  check("food goes bad in time", degradeFoodItem(food, food.degradeMaxMs ?? FOOD_DEGRADE_MS).degradeMs === 0);
  const wood = ALL_ITEM_CARDS.find((item) => !item.edible)!;
  check("other goods do not", degradeFoodItem(wood, 1e9) === wood);
}

const at = (id: number, kind: BoardPiece["kind"], catalogId: string, column: number, row: number): BoardPiece => ({
  instanceId: id,
  kind,
  catalogId,
  location: kind === "location" ? locationById(catalogId) ?? null : null,
  x: column * PLAY_MAT_CELL_X,
  z: row * PLAY_MAT_CELL_Z,
  stackId: id,
  stackIndex: 0,
  held: false,
});

/** A plan at 1, one person at 2, and the goods it asks for around it. */
function workshop(plan: WorkPlan) {
  const around = [[0, 1], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
  const pieces = [at(1, "other", "plan", 0, 0), at(2, "character", "person", 1, 0)];
  plan.goods.flatMap((good) => Array<string>(good.count).fill(good.itemId)).forEach((itemId, i) => {
    const [column, row] = around[i % around.length]!;
    const piece = at(10 + i, "item", itemId, column, row);
    pieces.push({ ...piece, stackIndex: Math.floor(i / around.length), stackId: 10 + (i % around.length) });
  });
  const log: string[] = [];
  const state = { uses: plan.usesLeft };
  const remove = (id: number) => void pieces.splice(pieces.findIndex((piece) => piece.instanceId === id), 1);
  const sim = createEngineeringSim({
    pieces: () => pieces.map((piece) => ({ ...piece })),
    cellAllows: () => true,
    removePiece: remove,
    blueprintFor: (id) => (id === 1 ? { ...plan, usesLeft: state.uses } : null),
    characterLevel: () => 4,
    itemLevel: () => 2,
    locationBusyWorkers: () => [],
    setUsesLeft: (_id, uses) => (state.uses = uses),
    spawnLocation: (id, level) => (log.push(`${id} at ${level}`), true),
    raiseStackCap: (amount) => void log.push(`stack +${amount}`),
    clearLand: () => (log.push("land"), true),
    finishQuest: () => void log.push("quest"),
  });
  /** One card at a time flies in, as on the board. */
  const feed = () => {
    const next = sim.nextFeed();
    if (!next || !sim.beginFeed(next.blueprintInstanceId, next.itemInstanceId)) return false;
    return sim.commitFeed(next.blueprintInstanceId, next.itemInstanceId);
  };
  return { sim, pieces, log, feed, state };
}

console.log("\nEngineering");
{
  const plan = SMELTER_BLUEPRINT;
  const shop = workshop(plan);
  shop.sim.tick(1000);
  check("without the goods nothing starts", shop.sim.jobs()[0]!.progress === 0 && shop.sim.jobs()[0]!.blocked);
  const count = plan.goods.reduce((sum, good) => sum + good.count, 0);
  let fed = 0;
  while (shop.feed()) fed += 1;
  check("it takes exactly what it asks for", fed === count, `${fed} of ${count}`);
  shop.sim.tick(plan.effortCostMs / 2);
  check("half the work is half the ring", Math.abs(shop.sim.jobs()[0]!.progress - 0.5) < 0.01, shop.sim.jobs()[0]!.progress);

  const saved = stored(shop.sim.snapshot());
  const again = workshop(plan);
  again.sim.restore(saved);
  check("a saved job comes back the same", same(again.sim.snapshot(), saved));
  check("and shows the same progress", again.sim.jobs()[0]!.progress === shop.sim.jobs()[0]!.progress);
  shop.sim.tick(plan.effortCostMs / 2 + 1);
  again.sim.tick(plan.effortCostMs / 2 + 1);
  check("both finish with the same result", shop.log.length === 1 && same(shop.log, again.log), again.log);
}
{
  const plan = SMELTER_BLUEPRINT;
  const shop = workshop(plan);
  const next = shop.sim.nextFeed()!;
  shop.sim.beginFeed(next.blueprintInstanceId, next.itemInstanceId);
  const again = workshop(plan);
  again.sim.restore(stored(shop.sim.snapshot()));
  check("goods still in the air fly in again after a load", again.sim.nextFeed() !== null);
}

console.log("\nProduction");
{
  const make = () => {
    const pieces = [at(1, "location", "location.external.forest", 0, 0), at(2, "character", "person", 1, 0)];
    const made: string[] = [];
    const sim = createProductionSim({
      pieces: () => pieces.map((piece) => ({ ...piece })),
      stackCap: () => 3,
      cellAllows: () => true,
      spawnItem: (id) => void made.push(id),
      removePiece: () => {},
    });
    return { sim, made };
  };
  const first = make();
  first.sim.tick(WORK_CYCLE_MS * 0.75);
  check("someone is out on a trip", first.sim.trips()[0]?.crew[0] === 2);
  const saved = stored(first.sim.snapshot());
  const again = make();
  again.sim.restore(saved);
  check("the trip comes back the same", same(again.sim.snapshot(), saved) && same(again.sim.trips(), first.sim.trips()));
  again.sim.tick(WORK_CYCLE_MS * 0.2);
  check("it is not over early", again.made.length === 0);
  again.sim.tick(WORK_CYCLE_MS * 0.06);
  check("and they come home with goods", again.made.length > 0, again.made);
}

console.log("\nCombat after a load");
{
  const weapon = { name: "axe", power: 5, hit: 5, timeMs: 4000, reach: 1 };
  const person = (id: number, side: Fighter["side"], cx: number, health: number): Fighter => ({
    id, side, cx, cz: 0, health, maxHealth: 40, armor: 2, meleeScore: 2, shootScore: 2, moveScore: 2,
    melee: weapon, gun: null, loaded: 0, speed: 1, held: false,
  });
  const make = (fighters: Fighter[]) =>
    createCombatSim({
      fighters: () => fighters.map((fighter) => ({ ...fighter })),
      cell: (cx, cz) => (Math.abs(cx) > 5 || Math.abs(cz) > 3 ? "out" : fighters.some((f) => f.cx === cx && f.cz === cz) ? "person" : "free"),
      goods: () => [],
      move: () => {},
      spendShot: () => {},
      hurt: (id, damage) => {
        const fighter = fighters.find((f) => f.id === id)!;
        return (fighter.health = Math.max(0, fighter.health - damage));
      },
      die: () => {},
      steal: () => {},
      escape: () => {},
      rescued: () => {},
      random: () => 0.01,
    });
  const fighters = [person(1, "friend", 0, 3), person(2, "enemy", 1, 40)];
  const sim = make(fighters);
  for (let i = 0; i < 400 && !sim.isDown(1); i += 1) sim.tick(50);
  check("someone is down", sim.isDown(1));
  const again = make(stored(fighters));
  again.restore(stored(sim.snapshot()));
  check("they are still down after a load", again.isDown(1));
  check("the state comes back the same", same(again.snapshot(), sim.snapshot()));
}
finish();
