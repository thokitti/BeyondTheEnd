/** One floating tooltip shared by Location card hot zones. */

import { isActionHeld } from "../keybinds";

let tipEl: HTMLElement | null = null;
let hideTimer: number | null = null;

function ensureTip(): HTMLElement {
  if (tipEl && document.body.contains(tipEl)) return tipEl;
  tipEl = document.createElement("div");
  tipEl.id = "card-tooltip";
  tipEl.className = "card-tooltip";
  tipEl.setAttribute("role", "tooltip");
  tipEl.hidden = true;
  document.body.appendChild(tipEl);
  return tipEl;
}

function placeTip(tip: HTMLElement, left: number, top: number): void {
  const tipRect = tip.getBoundingClientRect();
  const x = Math.max(8, Math.min(left, window.innerWidth - tipRect.width - 8));
  let y = top;
  if (y < 8) y = 8;
  if (y + tipRect.height > window.innerHeight - 8) {
    y = Math.max(8, window.innerHeight - tipRect.height - 8);
  }
  tip.style.left = `${x}px`;
  tip.style.top = `${y}px`;
}

function revealTip(title: string, detail: string): HTMLElement | null {
  if (isActionHeld("inspectCard")) {
    hideCardTooltip(0);
    return null;
  }
  if (hideTimer != null) {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }
  const tip = ensureTip();
  tip.innerHTML = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(detail)}</span>`;
  tip.hidden = false;
  return tip;
}

export function showCardTooltip(
  anchor: HTMLElement,
  title: string,
  detail: string,
): void {
  const tip = revealTip(title, detail);
  if (!tip) return;
  const rect = anchor.getBoundingClientRect();
  const tipRect = tip.getBoundingClientRect();
  let top = rect.top - tipRect.height - 10;
  if (top < 8) top = rect.bottom + 10;
  placeTip(tip, rect.left + rect.width / 2 - tipRect.width / 2, top);
}

/** Tooltip anchored to the pointer, for canvas skill rows. */
export function showCardTooltipAt(
  clientX: number,
  clientY: number,
  title: string,
  detail: string,
): void {
  const tip = revealTip(title, detail);
  if (!tip) return;
  const tipRect = tip.getBoundingClientRect();
  let top = clientY - tipRect.height - 14;
  if (top < 8) top = clientY + 18;
  placeTip(tip, clientX - tipRect.width / 2, top);
}

export function hideCardTooltip(delayMs = 80): void {
  if (hideTimer != null) {
    // Edge pan asks every frame. Restarting the wait would never let it end.
    if (delayMs > 0) return;
    window.clearTimeout(hideTimer);
  }
  hideTimer = window.setTimeout(() => {
    if (tipEl) tipEl.hidden = true;
    hideTimer = null;
  }, delayMs);
}

export function bindHotZone(
  el: HTMLElement,
  title: string,
  detail: string,
): void {
  el.dataset.tipTitle = title;
  el.dataset.tipDetail = detail;
  el.setAttribute("aria-label", `${title}. ${detail}`);
  el.addEventListener("pointerenter", () => showCardTooltip(el, title, detail));
  el.addEventListener("pointerleave", () => hideCardTooltip());
  el.addEventListener("focus", () => showCardTooltip(el, title, detail));
  el.addEventListener("blur", () => hideCardTooltip());
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
