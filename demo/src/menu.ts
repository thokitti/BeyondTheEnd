import {
  formatBindCode,
  getBinding,
  isReservedBindCode,
  KEYBIND_ACTIONS,
  resetBinding,
  setBinding,
  setBindingCapture,
  canonicalBindCode,
  type KeybindId,
} from "./keybinds";
import { formatSavedAt, hasSave, loadSave } from "./save";
import {
  EDGE_PAN_DISTANCE_MAX_PX,
  loadSettings,
  parseEdgePanDistancePx,
  saveSettings,
} from "./settings";
import { setUiScreen } from "./session";

export type MenuCallbacks = {
  onNewGame: () => void;
  onContinue: () => void;
  onCards: () => void;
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
  const btnCards = requireEl<HTMLButtonElement>("#btn-cards");
  const btnSettings = requireEl<HTMLButtonElement>("#btn-settings");
  const btnSettingsBack = requireEl<HTMLButtonElement>("#btn-settings-back");
  const skipIntro = requireEl<HTMLInputElement>("#setting-skip-intro");
  const edgePan = requireEl<HTMLInputElement>("#setting-edge-pan");
  const edgePanValue = requireEl<HTMLElement>("#setting-edge-pan-value");
  const keybindList = requireEl<HTMLElement>("#settings-keybinds");

  edgePan.max = String(EDGE_PAN_DISTANCE_MAX_PX);

  function paintEdgePan(px: number): void {
    const distance = parseEdgePanDistancePx(px);
    edgePan.value = String(distance);
    edgePanValue.textContent = distance === 0 ? "Off" : `${distance} px`;
  }

  let capturingId: KeybindId | null = null;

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

  function bindButton(id: KeybindId): HTMLButtonElement | null {
    return keybindList.querySelector<HTMLButtonElement>(`[data-bind-id="${id}"]`);
  }

  function refreshKeybinds(): void {
    for (const action of KEYBIND_ACTIONS) {
      const btn = bindButton(action.id);
      if (!btn) continue;
      if (capturingId === action.id) {
        btn.textContent = "Press a key…";
        btn.classList.add("is-listening");
      } else {
        btn.textContent = formatBindCode(getBinding(action.id));
        btn.classList.remove("is-listening");
      }
    }
  }

  function stopCapture(): void {
    capturingId = null;
    setBindingCapture(false);
    refreshKeybinds();
  }

  function startCapture(id: KeybindId): void {
    capturingId = id;
    setBindingCapture(true);
    refreshKeybinds();
  }

  function renderKeybinds(): void {
    keybindList.replaceChildren();
    for (const action of KEYBIND_ACTIONS) {
      const row = document.createElement("div");
      row.className = "settings-bind-row";
      row.innerHTML = `
        <div class="settings-bind-copy">
          <div class="settings-bind-label"></div>
          <div class="settings-bind-help"></div>
        </div>
        <div class="settings-bind-controls">
          <button type="button" class="settings-bind-btn"></button>
          <button type="button" class="settings-bind-reset">Reset</button>
        </div>
      `;
      const label = row.querySelector(".settings-bind-label");
      const help = row.querySelector(".settings-bind-help");
      const btn = row.querySelector<HTMLButtonElement>(".settings-bind-btn");
      const reset = row.querySelector<HTMLButtonElement>(".settings-bind-reset");
      if (!label || !help || !btn || !reset) {
        throw new Error("keybind row markup incomplete");
      }
      label.textContent = action.label;
      help.textContent = action.help;
      btn.dataset.bindId = action.id;
      btn.addEventListener("click", () => {
        if (capturingId === action.id) {
          stopCapture();
          return;
        }
        startCapture(action.id);
      });
      reset.addEventListener("click", () => {
        stopCapture();
        resetBinding(action.id);
        refreshKeybinds();
      });
      keybindList.appendChild(row);
    }
    refreshKeybinds();
  }

  function onCaptureKey(event: KeyboardEvent): void {
    if (!capturingId || settings.hidden) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === "Escape") {
      stopCapture();
      return;
    }
    if (event.repeat) return;
    if (isReservedBindCode(event.code)) return;
    setBinding(capturingId, canonicalBindCode(event.code));
    stopCapture();
  }

  function showMenu(): void {
    stopCapture();
    settings.hidden = true;
    menu.hidden = false;
    setUiScreen({ name: "menu" });
    refreshContinue();
  }

  function showSettings(): void {
    const s = loadSettings();
    skipIntro.checked = s.skipIntro;
    paintEdgePan(s.edgePanDistancePx);
    menu.hidden = true;
    settings.hidden = false;
    setUiScreen({ name: "settings" });
    renderKeybinds();
  }

  function hideAll(): void {
    stopCapture();
    menu.hidden = true;
    settings.hidden = true;
  }

  btnNew.addEventListener("click", () => callbacks.onNewGame());
  btnContinue.addEventListener("click", () => {
    if (!hasSave()) return;
    callbacks.onContinue();
  });
  btnCards.addEventListener("click", () => callbacks.onCards());
  btnSettings.addEventListener("click", () => showSettings());
  btnSettingsBack.addEventListener("click", () => showMenu());
  skipIntro.addEventListener("change", () => {
    saveSettings({ skipIntro: skipIntro.checked });
  });
  edgePan.addEventListener("input", () => {
    const distance = parseEdgePanDistancePx(Number(edgePan.value));
    paintEdgePan(distance);
    saveSettings({ edgePanDistancePx: distance });
  });
  window.addEventListener("keydown", onCaptureKey, true);

  renderKeybinds();
  refreshContinue();
  return { showMenu, showSettings, hideAll, refreshContinue };
}

function requireEl<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
}
