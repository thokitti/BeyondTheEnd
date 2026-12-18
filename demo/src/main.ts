import { startBoard, stopBoard } from "./board";
import { startIntro, stopIntro } from "./intro";
import { initMenu } from "./menu";
import { loadSettings } from "./save";

const gameEl = document.querySelector<HTMLElement>("#game");
const btnMenuEl = document.querySelector<HTMLButtonElement>("#btn-menu");
if (!gameEl || !btnMenuEl) {
  throw new Error("Missing #game or #btn-menu");
}
const game: HTMLElement = gameEl;
const btnMenu: HTMLButtonElement = btnMenuEl;

function resetGameHost(): void {
  game.classList.remove("active");
  game.replaceChildren();
  const hint = document.createElement("p");
  hint.id = "hint";
  hint.textContent = "Drag to move · Click to flip · Esc / Menu to leave";
  game.appendChild(hint);
}

function enterBoard(): void {
  stopIntro();
  menu.hideAll();
  game.classList.add("active");
  btnMenu.hidden = false;
  startBoard(game, { onRequestMenu: returnToMenu });
}

function returnToMenu(): void {
  stopBoard();
  stopIntro();
  resetGameHost();
  btnMenu.hidden = true;
  menu.showMenu();
  menu.refreshContinue();
}

function startNewGame(): void {
  menu.hideAll();
  btnMenu.hidden = true;
  resetGameHost();

  if (loadSettings().skipIntro) {
    enterBoard();
    return;
  }

  startIntro({
    onComplete: () => enterBoard(),
    onAbort: () => returnToMenu(),
  });
}

const menu = initMenu({
  onNewGame: () => startNewGame(),
  onContinue: () => {
    // Full run hydrate later; for now skip intro and open board when a save exists.
    enterBoard();
  },
});

btnMenu.addEventListener("click", () => returnToMenu());
btnMenu.hidden = true;
menu.showMenu();
