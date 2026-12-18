import { formatSavedAt, hasSave, loadSave, loadSettings, saveSettings } from "./save";

export type MenuCallbacks = {
  onNewGame: () => void;
  onContinue: () => void;
};

export function initMenu(callbacks: MenuCallbacks): {
  showMenu: () => void;
  showSettings: () => void;
  hideAll: () => void;
  refreshContinue: () => void;
} {
  const menu = requireEl<HTMLElement>("#menu");
  const settings = requireEl<HTMLElement>("#settings");
  const btnNew = requireEl<HTMLButtonElement>("#btn-new-game");
  const btnContinue = requireEl<HTMLButtonElement>("#btn-continue");
  const continueMeta = requireEl<HTMLElement>("#continue-meta");
  const btnSettings = requireEl<HTMLButtonElement>("#btn-settings");
  const btnSettingsBack = requireEl<HTMLButtonElement>("#btn-settings-back");
  const skipIntro = requireEl<HTMLInputElement>("#setting-skip-intro");

  function refreshContinue(): void {
    const save = loadSave();
    const ok = save !== null;
    btnContinue.disabled = !ok;
    if (ok && save) {
      continueMeta.textContent = `Saved ${formatSavedAt(save.savedAt)}`;
      continueMeta.hidden = false;
    } else {
      continueMeta.textContent = "No save yet";
      continueMeta.hidden = false;
    }
  }

  function showMenu(): void {
    settings.hidden = true;
    menu.hidden = false;
    refreshContinue();
  }

  function showSettings(): void {
    const s = loadSettings();
    skipIntro.checked = s.skipIntro;
    menu.hidden = true;
    settings.hidden = false;
  }

  function hideAll(): void {
    menu.hidden = true;
    settings.hidden = true;
  }

  btnNew.addEventListener("click", () => callbacks.onNewGame());
  btnContinue.addEventListener("click", () => {
    if (!hasSave()) return;
    callbacks.onContinue();
  });
  btnSettings.addEventListener("click", () => showSettings());
  btnSettingsBack.addEventListener("click", () => showMenu());
  skipIntro.addEventListener("change", () => {
    saveSettings({ skipIntro: skipIntro.checked });
  });

  refreshContinue();
  return { showMenu, showSettings, hideAll, refreshContinue };
}

function requireEl<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
}
