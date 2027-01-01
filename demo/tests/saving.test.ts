/** Writing runs down and reading them back. Run with: npm test */

import { CATALOG_CARDS, catalogLevelRange, withCatalogLevel } from "../src/cardCatalog";
import { createCharacterReload, startReloadJob } from "../src/reload";
import { applyWork } from "../src/growth";
import { STARTER_LOCATIONS } from "../src/locationData";
import { catalogCardWith, changesOf, newCatalogCard } from "../src/run/cardChanges";
import { loadCardState, newCardState, saveCardState } from "../src/run/cardState";
import { newRun, runProblem, type RunRecord } from "../src/run/runRecord";
import { clearSave, hasSave, parseSave, readSave, writeSave } from "../src/save";
import { PLAYER_PORTRAITS, type PlayerChoices } from "../src/playerCharacter";
import { STORY_ITEMS, STORY_QUESTIONS } from "../src/characterStory";
import { check, finish, same, stored } from "./check";

/** localStorage with a limit, like a browser. */
function fakeStorage(limit = Infinity) {
  const values = new Map<string, string>();
  const storage = {
    limit,
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      const others = [...values].reduce((sum, [name, text]) => sum + (name === key ? 0 : text.length), 0);
      if (others + value.length > storage.limit) throw new DOMException("full", "QuotaExceededError");
      values.set(key, value);
    },
    removeItem: (key: string) => void values.delete(key),
  };
  Object.assign(globalThis, { localStorage: storage });
  return storage;
}

console.log("\nCards");
{
  const broken = CATALOG_CARDS.filter((card) => {
    const range = catalogLevelRange(card);
    const levels = range ? [undefined, range.min, Math.min(range.max, range.min + 7), range.max] : [undefined];
    return levels.some((level) => {
      const now = level === undefined ? newCatalogCard(card.id)! : withCatalogLevel(newCatalogCard(card.id)!, level);
      return !same(catalogCardWith(card.id, stored(changesOf(now))), now);
    });
  });
  check(`all ${CATALOG_CARDS.length} catalog cards come back the same, at low and high levels`, broken.length === 0, broken.map((card) => card.id));

  const maya = newCatalogCard("character.maya")!;
  if (maya.kind !== "character") throw new Error("no Maya");
  for (let i = 0; i < 400; i += 1) {
    maya.character = applyWork(maya.character, i % 3 ? "engineering" : "melee", 7).card;
  }
  const back = catalogCardWith(maya.id, stored(changesOf(maya)));
  check("a person keeps every skill they learned", same(back, maya), `level ${maya.character.level}`);

  const food = CATALOG_CARDS.find((card) => card.kind === "item" && card.item.edible)!;
  const old = newCatalogCard(food.id)!;
  if (old.kind === "item") old.item = { ...old.item, degradeMs: 1234 };
  const oldBack = catalogCardWith(old.id, stored(changesOf(old)));
  check("old food stays old", oldBack?.kind === "item" && oldBack.item.degradeMs === 1234);
  check("changing one card leaves the catalog alone", !same(newCatalogCard(food.id), old));
  check("a card that no longer exists is no crash", catalogCardWith("item.gone", {}) === undefined);
}

console.log("\nCard state");
{
  check("a fresh card saves nothing", same(saveCardState(newCardState()), {}), JSON.stringify(saveCardState(newCardState())));
  const state = {
    ...newCardState<never>(),
    vitals: { hunger: 40, health: 3, maxHealth: 20, eatRemainingMs: 900, eatTotalMs: 15000 },
    reload: startReloadJob(4000),
    restBank: 0.25,
    meal: { foodValue: 20, boardFoodId: 7 },
    unbankedWork: new Map([["melee" as const, 120]]),
    role: "thief" as const,
    seatModes: ["input" as const, "output" as const],
    pathSpot: "3,4",
    plannedMove: { x: 1, z: 2 },
  };
  const back = loadCardState<never>(stored(saveCardState(state)));
  check("everything comes back", same({ ...back, unbankedWork: [...back.unbankedWork] }, { ...state, unbankedWork: [...state.unbankedWork] }));
  const other = loadCardState<never>({});
  other.reload.remainingMs = 5;
  check("two cards never share state", newCardState().reload.remainingMs === createCharacterReload().remainingMs);
}

const player: PlayerChoices = {
  name: "Ada",
  sex: PLAYER_PORTRAITS[0]!.sex,
  age: PLAYER_PORTRAITS[0]!.age.min,
  portraitId: PLAYER_PORTRAITS[0]!.id,
  answers: STORY_QUESTIONS.map(() => 0),
  itemId: STORY_ITEMS[0]!.itemId,
};

console.log("\nA new run");
{
  const problems = STARTER_LOCATIONS.flatMap((place) => [runProblem(newRun(place, null)), runProblem(newRun(place, player))]).filter(Boolean);
  check("every starting place gives a good run", problems.length === 0, problems);
  const owned = STORY_ITEMS.filter(({ itemId }) => newRun(STARTER_LOCATIONS[0]!, { ...player, itemId }).cards.some((card) => card.catalogId === itemId && card.place.at === "kit"));
  check("every item from the story is in the kit", owned.length === STORY_ITEMS.length, `${owned.length} of ${STORY_ITEMS.length}`);
}

console.log("\nThe save slot");
{
  const run = newRun(STARTER_LOCATIONS[0]!, player);
  const at = (elapsedMs: number): RunRecord => ({ ...run, elapsedMs });
  const time = () => {
    const result = readSave();
    return result.found === "save" ? result.save.run.elapsedMs : result.found;
  };
  let storage = fakeStorage();
  check("nothing stored is no save", readSave().found === "nothing" && !hasSave());
  check("a save can be written", writeSave(at(1)).ok && time() === 1);
  const read = readSave();
  check("and comes back the same", read.found === "save" && same(read.save.run, at(1)));
  writeSave(at(2));
  storage.values.set("bte.save.v1", storage.values.get("bte.save.v1")!.slice(0, 200));
  const rescued = readSave();
  check("a damaged save falls back to the one before", rescued.found === "save" && rescued.fromBackup && time() === 1);
  writeSave(at(3));
  storage.values.set("bte.save.v1", "{");
  check("a damaged save never becomes the backup", time() === 1, time());

  storage = fakeStorage();
  writeSave(at(1));
  storage.limit = storage.values.get("bte.save.v1")!.length + 50;
  check("with room for one, the new save wins", writeSave(at(2)).ok && time() === 2);
  storage.limit = 50;
  const full = writeSave(at(3));
  check("a full browser says so, and keeps the old save", !full.ok && full.reason === "full" && time() === 2);

  storage = fakeStorage();
  writeSave(at(1));
  writeSave(at(2));
  const newer = JSON.stringify({ schemaVersion: 99, savedAt: "2030-01-01", run: { later: true } });
  storage.values.set("bte.save.v1", newer);
  const later = readSave();
  check("a save from a newer game is not touched or replaced by the backup", later.found === "unreadable" && later.newer);
  clearSave();
  check("clearing takes the backup along", storage.values.size === 0);

  Object.defineProperty(globalThis, "localStorage", { configurable: true, get: () => { throw new DOMException("no", "SecurityError"); } });
  const blocked = writeSave(run);
  check("blocked storage is no crash", !blocked.ok && blocked.reason === "blocked" && !hasSave());
}

console.log("\nDamaged runs");
{
  const wrap = (run: unknown) => parseSave(JSON.stringify({ schemaVersion: 1, savedAt: "2027-01-01", run }));
  const run = newRun(STARTER_LOCATIONS[0]!, player);
  const bad: [string, unknown][] = [
    ["no run", null],
    ["no clock", { ...run, elapsedMs: undefined }],
    ["no land", { ...run, land: null }],
    ["the same card twice", { ...run, cards: [...run.cards, run.cards[0]] }],
    ["a kit without its person", { ...run, cards: run.cards.filter((card) => card.id !== 2) }],
    ["a card without a space", { ...run, cards: run.cards.map((card) => ({ ...card, place: { at: "mat" } })) }],
  ];
  for (const [name, broken] of bad) {
    const result = wrap(broken);
    check(`refused: ${name}`, result.found === "unreadable", result.found === "unreadable" ? result.reason : "");
  }
}
finish();
