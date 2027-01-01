/** A busy camp, written down and opened again. */
import { createChecks, differences } from "./check.mjs";
import { openGame, sleep, until } from "./driver.mjs";

const { check, finish } = createChecks();
const game = await openGame();
const { inside, page } = game;

const openRun = (run) =>
  page(`(async () => {
    const board = await import("/src/board.ts");
    board.startBoard(document.querySelector("#game"), { run: ${JSON.stringify(run)} });
    return board.captureRun();
  })()`);
const capture = () => inside("captureRun()");

try {
  await game.goto();
  await page(`sessionStorage.setItem("bte.ui.screen.v1", JSON.stringify({ name: "board", locationId: "location.external.forest" }))`);
  await game.goto();
  await until(() => inside("Boolean(terrain)"));
  await game.settled();

  console.log("\nA busy camp");
  await inside(`void (() => {
    armCamp();
    for (const id of ["item.bulk.wood", "item.bulk.wood", "blueprint.clear-land", "character.enemy.raiders-hazard"]) {
      if (catalogCardById(id)) spawnCatalogCard(id);
    }
    spawnCatalogCard(SHELTER_QUEST.id);
    terrain.growLand(-20, 0);
    const goods = cards.filter((card) => card.catalog.kind === "item");
    startFlip(goods[0]);
    startFlip(boardCharacters()[1]);
    const maya = boardCharacters()[0];
    maya.state.vitals = { ...vitalsFor(maya), hunger: 7, health: vitalsFor(maya).health - 3 };
    maya.state.restBank = 0.4;
    cards[0].state.plannedMove = { x: 0, z: 2 * GRID_CELL_Z };
    seatModesFor(cards[0])[1] = "input";
    startRaid({ label: "test", members: [
      { faceId: "raiders-sack", role: "thief", levelOffset: 0 },
      { faceId: "raiders-hazard", role: "hunter", levelOffset: 1 },
    ] });
  })()`);
  await sleep(4000);
  await inside(`void (() => {
    const thief = cards.find(isEnemy);
    const goods = cards.find((card) => card.catalog.kind === "item");
    if (thief && goods) { stashCardFromBoard(goods); thief.state.loot = goods; }
    simClock.setPaused(true);
  })()`);
  await game.settled();
  const first = await capture();
  check("the camp can be captured", first.ok, first.reason);
  const { run } = first;
  const places = Object.groupBy(run.cards, (card) => card.place.at);
  check("it has cards on the mat, in kits, and with a thief", places.mat?.length > 6 && places.kit?.length > 3 && places.stolen?.length === 1,
    Object.fromEntries(Object.entries(places).map(([at, list]) => [at, list.length])));
  check("something lies face down", places.mat.some((card) => card.place.faceDown));
  check("the land has grown", run.land.size.left > 5, run.land.size);
  check("someone is in a fight or a job runs", run.combat.length + run.production.length + run.engineering.length > 0);
  const bytes = JSON.stringify(run).length;
  check("it is small", bytes < 100_000, `${Math.round(bytes / 1024)} kB`);

  console.log("\nOpened again");
  const again = await openRun(run);
  const same = differences(run, again.run);
  check("the run is the same to the last value", same.length === 0, same);
  await until(() => inside("Boolean(terrain)"));
  await game.settled();
  await inside("void simClock.setPaused(true)");
  const later = (await capture()).run;
  const land = differences(run.land.size, later.land.size);
  check("the land is as large as it was", land.length === 0, land);
  check("the marks and trails are back", later.land.marks.length === run.land.marks.length && later.land.trails.length >= run.land.trails.length,
    { marks: later.land.marks.length, trails: later.land.trails.length });
  check("cards lie on their stacks and faces", await inside(`cards.every((card) =>
    cardShowsBack(card) === Boolean(matPlace(card).faceDown) && Math.abs(card.group.position.x - card.stackX) < 0.01)`));
  check("nobody pays the past hunger again", later.cards.find((card) => card.state.vitals?.hunger >= 7)?.state.vitals.hunger === 7,
    later.cards.flatMap((card) => card.state.vitals?.hunger ?? []));
  if (process.env.SHOT) await game.screenshot(process.env.SHOT);
  await inside("void simClock.setPaused(false)");
  await sleep(2500);
  check("the camp plays on", await inside("simClock.elapsedMs()") > run.elapsedMs + 1000);

  console.log("\nMoments that cannot be stored");
  await inside(`void (() => {
    const card = cards.find((card) => card.catalog.kind === "item");
    heldCards = [card]; dragging = true; showPickupMarker(card);
    card.stackX += 3 * GRID_CELL_X;
  })()`);
  const inHand = await inside(`(() => { const at = matPlace(heldCards[0]); const from = dragOrigins[0];
    const ok = at.column === columnOf(from.stackX); heldCards[0].stackX = from.stackX; heldCards = []; dragging = false; hidePickupMarker(); return ok; })()`);
  check("a card in the hand belongs where it was picked up", inHand);
  check("no console errors so far", game.errors.length === 0, game.errors.slice(0, 3));
  await inside(`void (combat.tick = () => { throw new Error("broken on purpose"); })`);
  await inside(`void spawnCatalogCard("character.enemy.raiders-hazard")`);
  await sleep(500);
  const broken = await capture();
  check("a board with an error is never stored", !broken.ok && broken.reason === "failed", broken.reason);
} catch (error) {
  check(error.stack ?? String(error), false);
  console.log(game.errors.slice(0, 5));
} finally {
  await game.close();
}
finish();
