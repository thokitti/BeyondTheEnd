/** One floating tooltip shared by Location card hot zones. */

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

export function showCardTooltip(
  anchor: HTMLElement,
  title: string,
  detail: string,
): void {
  if (hideTimer != null) {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }
  const tip = ensureTip();
  tip.innerHTML = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(detail)}</span>`;
  tip.hidden = false;

  const rect = anchor.getBoundingClientRect();
  const tipRect = tip.getBoundingClientRect();
  let left = rect.left + rect.width / 2 - tipRect.width / 2;
  let top = rect.top - tipRect.height - 10;
  left = Math.max(8, Math.min(left, window.innerWidth - tipRect.width - 8));
  if (top < 8) {
    top = rect.bottom + 10;
  }
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}

export function hideCardTooltip(delayMs = 80): void {
  if (hideTimer != null) window.clearTimeout(hideTimer);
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
