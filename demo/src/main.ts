import { startBoard, stopBoard } from "./board";
import { startCardGallery, stopCardGallery } from "./cardGallery";
import { startIntro, stopIntro } from "./intro";
import {
  startLocationPick,
  stopLocationPick,
} from "./locationPick";
import {
  STARTER_LOCATIONS,
  locationById,
  type StarterLocation,
} from "./locationData";
import { initMenu } from "./menu";
import { loadSettings } from "./save";
import { getUiScreen, setUiScreen } from "./session";

const gameEl = document.querySelector<HTMLElement>("#game");
const btnMenuEl = document.querySelector<HTMLButtonElement>("#btn-menu");
if (!gameEl || !btnMenuEl) {
  throw new Error("Missing #game or #btn-menu");
}
const game: HTMLElement = gameEl;
const btnMenu: HTMLButtonElement = btnMenuEl;

let chosenLocation: StarterLocation | undefined;

function resetGameHost(): void {
  game.classList.remove("active");
  game.replaceChildren();
  const hint = document.createElement("p");
  hint.id = "hint";
  hint.textContent =
    "Scroll to zoom · Drag empty mat to pan · Drag a card to lift it and those above · Drop to stack · Click a lone card to flip · Esc / Menu";
  game.appendChild(hint);
}

function enterBoard(location?: StarterLocation): void {
  stopIntro();
  stopLocationPick();
  stopCardGallery();
  menu.hideAll();
  game.classList.add("active");
  btnMenu.hidden = false;
  if (location) {
    chosenLocation = location;
  }
  const loc = location ?? chosenLocation;
  setUiScreen({ name: "board", locationId: loc?.id });
  startBoard(game, {
    onRequestMenu: returnToMenu,
    startingLocation: loc,
  });
}

function returnToMenu(): void {
  stopBoard();
  stopIntro();
  stopLocationPick();
  stopCardGallery();
  chosenLocation = undefined;
  resetGameHost();
  btnMenu.hidden = true;
  menu.showMenu();
  menu.refreshContinue();
}

function openCardGallery(): void {
  stopBoard();
  stopIntro();
  stopLocationPick();
  menu.hideAll();
  btnMenu.hidden = true;
  resetGameHost();
  setUiScreen({ name: "cards" });
  startCardGallery({ onClose: () => returnToMenu() });
}

function startLocationThenBoard(): void {
  menu.hideAll();
  btnMenu.hidden = true;
  resetGameHost();
  // Mid-flow screens aren't restored yet — landing on pick after reload is ok later.
  setUiScreen({ name: "menu" });
  startLocationPick({
    onPick: (loc) => enterBoard(loc),
    onAbort: () => returnToMenu(),
  });
}

function startNewGame(): void {
  menu.hideAll();
  btnMenu.hidden = true;
  resetGameHost();
  chosenLocation = undefined;

  if (loadSettings().skipIntro) {
    startLocationThenBoard();
    return;
  }

  setUiScreen({ name: "menu" });
  startIntro({
    onComplete: () => startLocationThenBoard(),
    onAbort: () => returnToMenu(),
  });
}

const menu = initMenu({
  onNewGame: () => startNewGame(),
  onContinue: () => {
    // Full run hydrate later; for now skip intro/pick and open board when a save exists.
    enterBoard();
  },
  onCards: () => openCardGallery(),
});

btnMenu.addEventListener("click", () => returnToMenu());
btnMenu.hidden = true;

/** Reload keeps you on the same UI screen (web-game expectation). */
function restoreUiScreen(): void {
  const screen = getUiScreen();
  switch (screen.name) {
    case "cards":
      openCardGallery();
      return;
    case "settings":
      menu.showSettings();
      return;
    case "board": {
      const loc =
        locationById(screen.locationId) ?? chosenLocation ?? STARTER_LOCATIONS[0];
      chosenLocation = loc;
      enterBoard(loc);
      return;
    }
    case "menu":
    default:
      menu.showMenu();
  }
}

restoreUiScreen();
