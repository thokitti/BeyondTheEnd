/** The board in a real browser. Run with: npm run test:browser */
import { createChecks } from "./check.mjs";
import { openGame, sleep, until } from "./driver.mjs";

const { check, finish } = createChecks();

const game = await openGame();
const { inside, page } = game;
const textures = () => inside("renderer.info.memory.textures");
try {
  await game.goto();
  await page(`sessionStorage.setItem("bte.ui.screen.v1", JSON.stringify({ name: "board", locationId: "location.external.forest" }))`);
  await game.goto();
  await until(() => inside("Boolean(terrain)"));
  await game.settled();

  console.log("\nTime away");
  const before = await inside("({ ms: simClock.elapsedMs(), people: boardCharacters().length })");
  await inside("void (now += 3 * 3600e3)");
  await sleep(300);
  const after = await inside("({ ms: simClock.elapsedMs(), people: boardCharacters().length })");
  check("three hours in a hidden tab cost no colony time", after.ms - before.ms < 5000, `${Math.round(after.ms - before.ms)} ms`);
  check("and nobody starves", after.people === before.people);

  console.log("\nGraphics memory");
  await inside(`void spawnCatalogCard("item.bulk.wood")`);
  await game.settled();
  await sleep(300);
  const one = await textures();
  await inside(`void Array.from({ length: 20 }, () => spawnCatalogCard("item.bulk.wood"))`);
  await game.settled();
  await sleep(500);
  const many = await textures();
  // Each card still has its own timer ring. The pictures are shared.
  check("20 more of the same card share one picture", many - one <= 20, `${one} -> ${many}`);
  await inside(`void cards.filter((card) => card.catalog.id === "item.bulk.wood").slice(1).forEach(removeBoardCard)`);
  await sleep(300);
  check("removed cards free their textures", (await textures()) <= one, `${many} -> ${await textures()}`);
  check("cards carry no lights", (await inside("(() => { let n = 0; scene.traverse((o) => { if (o.isPointLight) n += 1; }); return n; })()")) === 0);

  check("no errors in the console", game.errors.length === 0, game.errors.slice(0, 3));
  if (process.env.SHOT) await game.screenshot(process.env.SHOT);
} catch (error) {
  check(error.stack ?? String(error), false);
  console.log(game.errors.slice(0, 5));
} finally {
  await game.close();
}
finish();
