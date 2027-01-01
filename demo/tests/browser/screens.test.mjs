/** From the menu through a new game to the board, then every card in the library. */
import { createChecks } from "./check.mjs";
import { openGame, sleep, until } from "./driver.mjs";

const { check, finish } = createChecks();
const game = await openGame();
const { inside, page } = game;
const click = async (selector) => {
  await until(() => page(`Boolean(document.querySelector(${JSON.stringify(selector)})?.offsetParent)`));
  await page(`void document.querySelector(${JSON.stringify(selector)}).click()`);
};
const shot = (name) => process.env.SHOTS && game.screenshot(`${process.env.SHOTS}/${name}.png`);

try {
  await game.goto();
  await page(`(async () => { const { saveSettings } = await import("/src/settings.ts"); saveSettings({ skipIntro: true }); })()`);
  const earlier = { name: "Earlier", sex: "woman", age: 33, portraitId: "", answers: [], itemId: "" };
  await page(`(async () => { const { PLAYER_PORTRAITS, setPlayer } = await import("/src/playerCharacter.ts"); const { randomStoryAnswers } = await import("/src/characterStory.ts");
    setPlayer({ ...${JSON.stringify(earlier)}, ...randomStoryAnswers(), portraitId: PLAYER_PORTRAITS[0].id }); })()`);

  console.log("\nA new game");
  await click("#btn-new-game");
  const player = () => page(`JSON.parse(sessionStorage.getItem("bte.player.v1") ?? "null")?.name`);
  await until(() => page(`document.querySelectorAll(".intro-card.is-top .intro-answer").length > 0`));
  check("starting over does not throw away the earlier character", (await player()) === "Earlier");
  for (let i = 0; i < 40 && !(await page(`Boolean(document.querySelector(".builder-root"))`)); i += 1) {
    await page(`void document.querySelector(".intro-card.is-top .intro-answer")?.click()`);
    await sleep(350);
  }
  await until(() => page(`Boolean(document.querySelector(".builder-root"))`));
  await sleep(800);
  await shot("builder");
  check("still there while the next one is built", (await player()) === "Earlier");
  await click("#builder-done");
  await until(() => page(`document.querySelectorAll(".location-pick-choice").length > 0`));
  await sleep(600);
  await shot("pick");
  await click(".location-pick-choice");
  await until(() => page(`document.querySelector("#game").classList.contains("active") && !document.querySelector("#game").classList.contains("opening")`), 20000);
  await until(() => inside("Boolean(terrain)"));
  await game.settled();
  const start = await inside(`({ cards: cards.map((card) => card.catalog.id), hidden: cards.filter((card) => !card.group.visible).length, kit: allCards().filter(({ place }) => place.at === "kit").length, run: run.player.name })`);
  check("the board opens with a place and the new character", start.cards.length === 2 && start.cards[1] === "character.player" && start.hidden === 0, start.cards);
  check("the chosen item is in the kit", start.kit === 1);
  check("now the earlier character is replaced", (await player()) !== "Earlier" && (await player()) === start.run, start.run);

  console.log("\nThe kit");
  await inside("void openCharacterKit(cards[1])");
  await sleep(600);
  await shot("kit");
  check("the kit opens", await page(`Boolean(document.querySelector(".character-open-panel")?.offsetParent)`));
  const kitId = await inside(`cards[1].state.kit.flat()[0].instanceId`);
  await inside(`void ejectKitSlot(CHARACTER_KIT_SLOTS[cards[1].state.kit.findIndex((slot) => slot.length > 0)].id)`);
  await sleep(300);
  check("an item taken out lies on the mat", await inside(`isOnMat(cardById(${kitId})) && matPlace(cardById(${kitId})).at === "mat"`));
  await inside(`void tryPlaceHeldInKit([cardById(${kitId})])`);

  await click("#btn-menu");

  console.log("\nSharp zoom");
  // A sharp screen, where the picture on the mat would look soft.
  await game.send("Emulation.setDeviceMetricsOverride", { width: 1600, height: 1000, deviceScaleFactor: 2, mobile: false });
  const sharp = await page(`(async () => {
    const { showCardZoomCanvas, hideCardZoom } = await import("/src/cardZoom.ts");
    const { paintItemFace } = await import("/src/cards/paintItemFace.ts");
    const { newFaceCanvas, FACE_SCALE_MAT, FACE_SCALE_FULL } = await import("/src/cards/faceCanvas.ts");
    const { catalogCardById } = await import("/src/cardCatalog.ts");
    const { item } = catalogCardById("item.weapon.reaper-x9");
    const mat = await paintItemFace(item, newFaceCanvas(FACE_SCALE_MAT));
    let asked = 0;
    showCardZoomCanvas(mat, "test", { group: "test", paint: () => { asked += 1; return paintItemFace(item, newFaceCanvas(FACE_SCALE_FULL)); } });
    await new Promise((done) => setTimeout(done, 1200));
    const shown = document.querySelector("#card-zoom canvas").width;
    hideCardZoom();
    return { asked, mat: mat.width, shown };
  })()`);
  await game.send("Emulation.clearDeviceMetricsOverride");
  check("the mat uses half-size pictures, the zoom a full one", sharp.mat === 768 && sharp.shown === 1536, sharp);

  console.log("\nThe library");
  await click("#btn-cards");
  await until(() => page(`document.querySelectorAll(".loc-card-canvas-face").length > 100`), 20000);
  await sleep(4000);
  await shot("library");
  const faces = await page(`document.querySelectorAll(".loc-card-canvas-face").length`);
  check("every card has a face", faces > 100, faces);
  await page(`(async () => {
    const { CATALOG_CARDS } = await import("/src/cardCatalog.ts");
    const { loadImage } = await import("/src/images.ts");
    const urls = new Set();
    JSON.stringify(CATALOG_CARDS, (key, value) => { if (typeof value === "string" && value.startsWith("/art/")) urls.add(value); return value; });
    await Promise.allSettled([...urls].map(loadImage));
  })()`);
  check("no picture is missing", game.missingArt.size === 0, [...game.missingArt].slice(0, 8));
  check("no errors in the console", game.errors.length === 0, game.errors.slice(0, 4));
} catch (error) {
  check(error.stack ?? String(error), false);
  console.log(game.errors.slice(0, 5));
  await shot("failed");
} finally {
  await game.close();
}
finish();
