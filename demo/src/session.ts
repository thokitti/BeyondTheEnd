/** In-tab UI route — survives reload so web play doesn't dump to menu. */

const SCREEN_KEY = "bte.ui.screen.v1";
const CARDS_UI_KEY = "bte.ui.cards.v1";

export type UiScreen =
  | { name: "menu" }
  | { name: "settings" }
  | { name: "cards" }
  | { name: "board"; locationId?: string };

export type CardsUiState = {
  zoom: number;
  debugRegions: boolean;
  showCaptions: boolean;
  showEmptyLanes: boolean;
  scrollLeft: number;
  scrollTop: number;
  selectedNode: string;
  expandedNodes: string[];
  galleryBackground: string;
  xpFill: number;
};

const defaultCardsUi: CardsUiState = {
  zoom: 1,
  debugRegions: false,
  showCaptions: true,
  showEmptyLanes: true,
  scrollLeft: 0,
  scrollTop: 0,
  selectedNode: "library",
  expandedNodes: [
    "components",
    "templates",
    "cards",
    "cards.locations",
    "cards.items",
  ],
  galleryBackground: "dark",
  xpFill: 0.62,
};

export function setUiScreen(screen: UiScreen): void {
  try {
    sessionStorage.setItem(SCREEN_KEY, JSON.stringify(screen));
  } catch {
    /* ignore quota / private mode */
  }
}

export function getUiScreen(): UiScreen {
  try {
    const raw = sessionStorage.getItem(SCREEN_KEY);
    if (!raw) return { name: "menu" };
    const parsed = JSON.parse(raw) as UiScreen;
    if (
      parsed?.name === "menu" ||
      parsed?.name === "settings" ||
      parsed?.name === "cards" ||
      parsed?.name === "board"
    ) {
      return parsed;
    }
  } catch {
    /* ignore */
  }
  return { name: "menu" };
}

export function loadCardsUi(): CardsUiState {
  try {
    const raw = sessionStorage.getItem(CARDS_UI_KEY);
    if (!raw) return { ...defaultCardsUi, expandedNodes: [...defaultCardsUi.expandedNodes] };
    const parsed = JSON.parse(raw) as Partial<CardsUiState>;
    return {
      zoom:
        typeof parsed.zoom === "number" && Number.isFinite(parsed.zoom)
          ? parsed.zoom
          : defaultCardsUi.zoom,
      debugRegions: Boolean(parsed.debugRegions),
      showCaptions:
        parsed.showCaptions === undefined
          ? defaultCardsUi.showCaptions
          : Boolean(parsed.showCaptions),
      showEmptyLanes:
        parsed.showEmptyLanes === undefined
          ? defaultCardsUi.showEmptyLanes
          : Boolean(parsed.showEmptyLanes),
      scrollLeft:
        typeof parsed.scrollLeft === "number" ? parsed.scrollLeft : 0,
      scrollTop: typeof parsed.scrollTop === "number" ? parsed.scrollTop : 0,
      selectedNode:
        typeof parsed.selectedNode === "string" && parsed.selectedNode
          ? parsed.selectedNode
              .replace("cards.locations.buildings", "cards.locations.production")
              .replace(
                "cards.locations.production.location.building.mine",
                "cards.locations.external.location.external.mine",
              )
              .replace(/^cards\.armor(?:\..*)?$/, "templates.character.armor")
          : defaultCardsUi.selectedNode,
      expandedNodes: Array.isArray(parsed.expandedNodes)
        ? parsed.expandedNodes
            .filter((id): id is string => typeof id === "string")
            .map((id) =>
              id
                .replace("cards.locations.buildings", "cards.locations.production")
                .replace(
                  "cards.locations.production.location.building.mine",
                  "cards.locations.external.location.external.mine",
                ),
            )
        : [...defaultCardsUi.expandedNodes],
      galleryBackground:
        typeof parsed.galleryBackground === "string" && parsed.galleryBackground
          ? parsed.galleryBackground
          : defaultCardsUi.galleryBackground,
      xpFill:
        typeof parsed.xpFill === "number" && Number.isFinite(parsed.xpFill)
          ? Math.min(1, Math.max(0, parsed.xpFill))
          : defaultCardsUi.xpFill,
    };
  } catch {
    return { ...defaultCardsUi, expandedNodes: [...defaultCardsUi.expandedNodes] };
  }
}

export function saveCardsUi(state: CardsUiState): void {
  try {
    sessionStorage.setItem(CARDS_UI_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}
