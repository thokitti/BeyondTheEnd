import { loadSettings, saveSettings, type Keybinds } from "./settings";

export type KeybindId = keyof Keybinds;

export type { Keybinds };

export const KEYBIND_ACTIONS: {
  id: KeybindId;
  label: string;
  help: string;
}[] = [
  {
    id: "inspectCard",
    label: "Inspect card",
    help: "Hold while hovering a card to zoom it",
  },
  {
    id: "multiSelect",
    label: "Multi-select",
    help: "Hold to add cards to the selection, or drag a rectangle",
  },
];

export const DEFAULT_KEYBINDS: Keybinds = {
  inspectCard: "AltLeft",
  multiSelect: "ShiftLeft",
};

const RESERVED_CODES = new Set([
  "Escape",
  "Tab",
  "F5",
  "F11",
  "F12",
  "MetaLeft",
  "MetaRight",
]);

const heldCodes = new Set<string>();
const listeners = new Set<() => void>();

let started = false;
let capturing = false;

function notify(): void {
  for (const listener of listeners) listener();
}

function pairCodes(code: string): string[] {
  if (code === "AltLeft" || code === "AltRight") return ["AltLeft", "AltRight"];
  if (code === "ControlLeft" || code === "ControlRight") {
    return ["ControlLeft", "ControlRight"];
  }
  if (code === "ShiftLeft" || code === "ShiftRight") {
    return ["ShiftLeft", "ShiftRight"];
  }
  return [code];
}

export function canonicalBindCode(code: string): string {
  if (code === "AltRight") return "AltLeft";
  if (code === "ControlRight") return "ControlLeft";
  if (code === "ShiftRight") return "ShiftLeft";
  return code;
}

export function formatBindCode(code: string): string {
  const canonical = canonicalBindCode(code);
  switch (canonical) {
    case "AltLeft":
      return "Alt";
    case "ControlLeft":
      return "Ctrl";
    case "ShiftLeft":
      return "Shift";
    case "Space":
      return "Space";
    case "ArrowUp":
      return "Up";
    case "ArrowDown":
      return "Down";
    case "ArrowLeft":
      return "Left";
    case "ArrowRight":
      return "Right";
    default:
      break;
  }
  if (canonical.startsWith("Key") && canonical.length === 4) {
    return canonical.slice(3);
  }
  if (canonical.startsWith("Digit") && canonical.length === 6) {
    return canonical.slice(5);
  }
  if (canonical.startsWith("Numpad")) {
    return `Num ${canonical.slice(6)}`;
  }
  return canonical;
}

export function getKeybinds(): Keybinds {
  return { ...loadSettings().keybinds };
}

export function getBinding(id: KeybindId): string {
  return getKeybinds()[id] ?? DEFAULT_KEYBINDS[id];
}

export function setBinding(id: KeybindId, code: string): void {
  const keybinds = getKeybinds();
  keybinds[id] = canonicalBindCode(code);
  saveSettings({ keybinds });
  notify();
}

export function resetBinding(id: KeybindId): void {
  setBinding(id, DEFAULT_KEYBINDS[id]);
}

export function isReservedBindCode(code: string): boolean {
  return RESERVED_CODES.has(code);
}

export function isActionHeld(id: KeybindId): boolean {
  if (capturing) return false;
  const binding = getBinding(id);
  return pairCodes(binding).some((code) => heldCodes.has(code));
}

export function eventMatchesAction(event: KeyboardEvent, id: KeybindId): boolean {
  const binding = getBinding(id);
  return pairCodes(binding).includes(event.code);
}

export function subscribeKeybinds(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setBindingCapture(active: boolean): void {
  capturing = active;
  if (active) heldCodes.clear();
  notify();
}

export function isBindingCapture(): boolean {
  return capturing;
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.repeat) return;
  heldCodes.add(event.code);
  if (!capturing && eventMatchesAction(event, "inspectCard")) {
    event.preventDefault();
  }
  notify();
}

function onKeyUp(event: KeyboardEvent): void {
  heldCodes.delete(event.code);
  notify();
}

function onBlur(): void {
  heldCodes.clear();
  notify();
}

export function initKeybinds(): void {
  if (started) return;
  started = true;
  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("keyup", onKeyUp, true);
  window.addEventListener("blur", onBlur);
}
