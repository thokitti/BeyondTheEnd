import {
  playStartingCardDrop,
  startBoard,
  startingCardScreenRect,
  stopBoard,
  whenBoardOpeningReady,
} from "./board";
import { startCardGallery, stopCardGallery } from "./cardGallery";
import {
  startCharacterBuilder,
  stopCharacterBuilder,
  type BuilderLook,
} from "./characterBuilder";
import type { StoryAnswers } from "./characterStory";
import { startIntro, stopIntro } from "./intro";
import { setPlayer } from "./playerCharacter";
import {
  startLocationPick,
  stopLocationPick,
} from "./locationPick";
import {
  STARTER_LOCATIONS,
  locationById,
  type StarterLocation,
} from "./locationData";
import { hideCardZoom } from "./cardZoom";
import { formatBindCode, getBinding, initKeybinds } from "./keybinds";
import { initMenu } from "./menu";
import { loadSettings } from "./save";
import { getUiScreen, setUiScreen } from "./session";

initKeybinds();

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
  const inspectKey = formatBindCode(getBinding("inspectCard"));
  const selectKey = formatBindCode(getBinding("multiSelect"));
  hint.textContent = `Scroll to zoom · Right-drag empty mat to pan · Right-click the mat for the debug menu · Mouse at window edge pans · Drag empty mat to select · Hold ${selectKey} and click to add cards · Drag a selection to move the group · Drop snaps to a cell · Drop on a stack to pile · Double-click a stack to cycle cards · Click a card to flip · Hold a card to lift, then drag · Click the kit mark by a character name to open · Hover a production card to see worker seats and resource direction · Click the seat mark on a production card to set in and out fields · Drag a kit item out to the mat · Hold ${inspectKey} and hover a card to inspect · Space pause · Esc / Menu`;
  game.appendChild(hint);
}

function enterBoard(
  location?: StarterLocation,
  opts: { openingDrop?: boolean } = {},
): void {
  stopIntro();
  if (!opts.openingDrop) {
    stopLocationPick();
  }
  stopCardGallery();
  hideCardZoom();
  menu.hideAll();
  game.classList.add("active");
  game.classList.toggle("opening", Boolean(opts.openingDrop));
  btnMenu.hidden = Boolean(opts.openingDrop);
  const clockHud = document.querySelector<HTMLElement>("#clock-hud");
  if (clockHud) clockHud.hidden = Boolean(opts.openingDrop);
  if (location) {
    chosenLocation = location;
  }
  const loc = location ?? chosenLocation;
  setUiScreen({ name: "board", locationId: loc?.id });
  startBoard(game, {
    onRequestMenu: returnToMenu,
    startingLocation: loc,
    openingDrop: opts.openingDrop,
  });
}

function finishOpening(): void {
  game.classList.remove("opening");
  btnMenu.hidden = false;
  const clockHud = document.querySelector<HTMLElement>("#clock-hud");
  if (clockHud) clockHud.hidden = false;
}

function returnToMenu(): void {
  stopBoard();
  stopIntro();
  stopCharacterBuilder();
  stopLocationPick();
  stopCardGallery();
  hideCardZoom();
  chosenLocation = undefined;
  game.classList.remove("opening");
  resetGameHost();
  btnMenu.hidden = true;
  const clockHud = document.querySelector<HTMLElement>("#clock-hud");
  if (clockHud) clockHud.hidden = true;
  menu.showMenu();
  menu.refreshContinue();
}

function openCardGallery(): void {
  stopBoard();
  stopIntro();
  stopLocationPick();
  hideCardZoom();
  menu.hideAll();
  btnMenu.hidden = true;
  const clockHud = document.querySelector<HTMLElement>("#clock-hud");
  if (clockHud) clockHud.hidden = true;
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
    onPick: (loc) => {
      enterBoard(loc, { openingDrop: true });
      return whenBoardOpeningReady();
    },
    landingRect: () => startingCardScreenRect(),
    onLand: () => playStartingCardDrop(),
    onSettled: () => finishOpening(),
    onAbort: () => returnToMenu(),
  });
}

function startNewGame(): void {
  menu.hideAll();
  btnMenu.hidden = true;
  resetGameHost();
  chosenLocation = undefined;

  setPlayer(null);
  setUiScreen({ name: "menu" });
  askStory(!loadSettings().skipIntro, null, null);
}

/** Story and questions, then the finished character, then the first site. */
function askStory(
  withStory: boolean,
  before: StoryAnswers | null,
  look: BuilderLook | null,
): void {
  startIntro({
    withStory,
    before,
    onComplete: (story) => {
      startCharacterBuilder({
        story,
        look,
        onDone: (choices) => {
          setPlayer(choices);
          startLocationThenBoard();
        },
        onChangeAnswers: (kept) => askStory(false, story, kept),
        onAbort: () => returnToMenu(),
      });
    },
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
