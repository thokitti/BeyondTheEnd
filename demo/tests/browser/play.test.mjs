/** Things that happen in a camp, each checked on the real board. */
import { createChecks } from "./check.mjs";
import { openGame, sleep, until } from "./driver.mjs";

const { check, finish } = createChecks();
const game = await openGame();
const { inside, page } = game;
const mouse = (type, x, y, button = "left") =>
  game.send("Input.dispatchMouseEvent", { type, x, y, button, buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 });
/** Middle of a card on screen. */
const at = (id) => inside(`(() => { const box = cardScreenAabb(cardById(${id})); return [(box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2]; })()`);
const add = (id, column, row) =>
  inside(`spawnCatalogCard(${JSON.stringify(id)}, undefined, undefined, { x: ${column} * GRID_CELL_X, z: ${row} * GRID_CELL_Z }).card.instanceId`);
const idsOnMat = (id) => inside(`cards.filter((card) => card.catalog.id === ${JSON.stringify(id)}).length`);
const clear = () => inside(`void [...cards].forEach((card) => { for (const slot of card.state.kit ?? []) slot.splice(0).forEach(disposeTableCard); combat.forget(card.instanceId); removeBoardCard(card); })`);

try {
  await game.goto();
  await page(`sessionStorage.setItem("bte.ui.screen.v1", JSON.stringify({ name: "board", locationId: "location.external.forest" }))`);
  await game.goto();
  await until(() => inside("Boolean(terrain)"));
  await game.settled();
  await clear();

  console.log("\nHands on the cards");
  const wood = await add("item.bulk.wood", 0, 0);
  const more = await add("item.bulk.wood", 2, 0);
  await game.settled();
  const [fromX, fromY] = await at(more);
  const [toX, toY] = await at(wood);
  await mouse("mouseMoved", fromX, fromY, "none");
  await mouse("mousePressed", fromX, fromY);
  for (let i = 1; i <= 8; i += 1) await mouse("mouseMoved", fromX + ((toX - fromX) * i) / 8, fromY + ((toY - fromY) * i) / 8);
  const held = await inside(`matPlace(cardById(${more}))`);
  check("a dragged card still belongs to its old space", held.column === 2 && held.row === 0, held);
  await mouse("mouseReleased", toX, toY);
  await sleep(500);
  check("dropped on its like, it joins the stack", await inside(`cardById(${more}).stackId === cardById(${wood}).stackId`));
  await mouse("mousePressed", toX, toY);
  await mouse("mouseReleased", toX, toY);
  await sleep(1200);
  check("a click turns a card over, and the run knows", await inside(`cards.some((card) => matPlace(card).faceDown && cardShowsBack(card))`));
  await clear();

  console.log("\nMeals and reloads");
  const maya = await add("character.maya", 0, 0);
  const food = await add("item.bulk.food", 1, 0);
  await inside(`void (cardById(${maya}).state.vitals = { ...vitalsFor(cardById(${maya})), hunger: 50 })`);
  await until(() => inside(`cardById(${maya}).state.meal !== null`));
  check("a hungry person starts on the food beside them", await inside(`cardById(${maya}).state.meal.boardFoodId === ${food} && isMeal(cardById(${food}))`));
  await inside(`void (cardById(${maya}).state.vitals.eatRemainingMs = 100)`);
  await until(() => inside(`cardById(${maya}).state.meal === null`));
  check("the food is gone and the hunger less", await inside(`cardById(${food}) === undefined && vitalsFor(cardById(${maya})).hunger < 50`));
  await inside(`void ["item.weapon.reaper-x9", "item.ammo.556"].forEach((id) => giveKit(cardById(${maya}), id, 1))`);
  await inside(`void (() => { const gun = kitRangedCardFor(cardById(${maya})); setItemOnCard(gun, { ...gun.catalog.item, loaded: 0 }); })()`);
  await until(() => inside(`cardById(${maya}).state.reload.remainingMs > 0`));
  await until(() => inside(`kitRangedCardFor(cardById(${maya})).catalog.item.loaded > 0`));
  check("an empty gun is loaded again", true);

  console.log("\nA raid");
  await inside(`void startRaid({ id: "t", label: "test", hint: "", members: [{ faceId: "raiders-hazard", role: "hunter", levelOffset: 0 }, { faceId: "raiders-sack", role: "thief", levelOffset: 0 }] })`);
  const enemies = await inside("cards.filter(isEnemy).map((card) => ({ kit: card.state.kit?.flat().length ?? 0, role: card.state.role }))");
  check("raiders come armed, with a role", enemies.length === 2 && enemies.every(({ kit }) => kit > 0) && enemies[1].role === "thief", enemies);
  await inside(`void (() => { const thief = cards.filter(isEnemy)[1]; thief.state.loot = buildCard(newCatalogCard("item.bulk.wood"), { x: 0, z: 0 }); defeatEnemy(thief); })()`);
  check("a beaten thief drops the goods", (await idsOnMat("item.bulk.wood")) >= 1);
  await inside("void clearEnemies()");
  const gear = await inside(`cardById(${maya}).state.kit.flat().length`);
  const before = await inside("cards.length");
  await inside(`void killCharacter(cardById(${maya}))`);
  check("whoever dies leaves their kit on the mat", await inside(`cardById(${maya}) === undefined && cards.length === ${before - 1 + gear}`), `${gear} items`);
  await clear();

  console.log("\nWork");
  await add("location.building.smelter", 0, 0);
  const jonah = await add("character.jonah", 1, 0);
  const around = [[0, 1], [0, -1], [-1, 0], [-1, 1], [-1, -1]];
  for (const [column, row] of around) await add("item.bulk.iron-ore", column, row);
  await sleep(400);
  await inside("void (() => { for (let i = 0; i < 400; i += 1) production.tick(500); })()");
  check("a smelter makes bars", (await idsOnMat("item.bulk.iron-bar")) > 0, await inside("cards.map((card) => card.catalog.id)"));
  await inside(`void (() => { noteWork(${jonah}, "melee", 600000); bankTickWork(); growthFlushedAt = 0; })()`);
  await sleep(500);
  check("work turns into skill, once", await inside(`cardById(${jonah}).state.unbankedWork.get("melee") === undefined && (cardById(${jonah}).catalog.character.skills.melee > 1 || cardById(${jonah}).catalog.character.skillProgress?.melee > 0)`));
  await clear();
  const size = await inside("terrain.snapshot().size");
  await add("blueprint.clear-land", 0, 0);
  await add("character.jonah", 1, 0);
  for (const [column, row] of around) await add("item.bulk.wood", column, row);
  await until(() => inside(`[...jobViews().papers.values()][0]?.goods.every((good) => good.have >= good.need)`), 20000);
  await inside("void (() => { for (let i = 0; i < 2000; i += 1) engineering.tick(1000); })()");
  const grown = await inside("terrain.snapshot().size");
  check("goods fly into a plan, and the land grows", JSON.stringify(grown) !== JSON.stringify(size), { size, grown });
  await clear();

  console.log("\nA quest");
  await inside("void spawnCatalogCard(SHELTER_QUEST.id)");
  await game.settled();
  await inside(`void (() => { const quest = cards[0]; finishQuest(quest, false); tryOpenQuest(quest); })()`);
  check("no saving in the middle of a story", (await inside("captureRun()")).reason === "busy");
  const rewards = await inside("SHELTER_QUEST.rewards.length");
  await until(async () => {
    await page(`void (document.body.click(), window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" })), document.querySelector(".quest-cutscene")?.click())`);
    return inside("questOpening === null");
  }, 30000);
  check("its rewards land and the quest is gone", await inside(`cards.length === ${rewards} && cards.every((card) => card.catalog.kind !== "quest" && card.group.visible)`), await inside("cards.map((card) => card.catalog.id)"));
  check("then saving works again", (await inside("captureRun()")).ok);

  console.log("\nThe old mat");
  await inside("void cycleGround()");
  await until(() => inside("Boolean(playMat)"), 20000);
  check("still loads from the debug menu", await inside("playMat.group.visible"));
  check("no picture is missing", game.missingArt.size === 0, [...game.missingArt].slice(0, 8));
  check("no errors in the console", game.errors.length === 0, game.errors.slice(0, 4));
} catch (error) {
  check(error.stack ?? String(error), false);
  console.log(game.errors.slice(0, 5));
  if (process.env.SHOTS) await game.screenshot(`${process.env.SHOTS}/play-failed.png`);
} finally {
  await game.close();
}
finish();
