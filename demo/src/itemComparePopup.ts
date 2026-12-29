/** Floating compare card shown while a held Item hovers an occupied matching slot. */

import type { ItemCard } from "./itemData";
import {
  buildItemCompare,
  compareTone,
  type ItemCompareModel,
} from "./itemCompare";

let popupEl: HTMLElement | null = null;
let shownKey = "";

function ensurePopup(): HTMLElement {
  if (popupEl && document.body.contains(popupEl)) return popupEl;
  popupEl = document.createElement("div");
  popupEl.id = "item-compare";
  popupEl.className = "item-compare";
  popupEl.setAttribute("role", "dialog");
  popupEl.setAttribute("aria-label", "Compare equipped item");
  popupEl.hidden = true;
  document.body.appendChild(popupEl);
  return popupEl;
}

export type ItemCompareAvoidRect = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

function placePopup(
  popup: HTMLElement,
  clientX: number,
  clientY: number,
  avoid?: ItemCompareAvoidRect,
): void {
  const rect = popup.getBoundingClientRect();
  const gap = 14;
  let left = clientX + 22;
  let top = clientY - rect.height / 2;
  if (avoid) {
    left = avoid.maxX + gap;
    top = (avoid.minY + avoid.maxY) / 2 - rect.height / 2;
    if (left + rect.width > window.innerWidth - 8) {
      left = avoid.minX - rect.width - gap;
    }
  } else if (left + rect.width > window.innerWidth - 8) {
    left = clientX - rect.width - 22;
  }
  left = Math.max(8, Math.min(left, window.innerWidth - rect.width - 8));
  top = Math.max(8, Math.min(top, window.innerHeight - rect.height - 8));
  popup.style.left = `${left}px`;
  popup.style.top = `${top}px`;
}

function cell(
  text: string,
  className: string,
): HTMLTableCellElement {
  const td = document.createElement("td");
  td.className = className;
  td.textContent = text;
  return td;
}

function renderPopup(popup: HTMLElement, model: ItemCompareModel): void {
  popup.replaceChildren();

  const title = document.createElement("strong");
  title.className = "item-compare-title";
  title.textContent = model.slotLabel;
  popup.appendChild(title);

  const table = document.createElement("table");
  const head = document.createElement("thead");
  const headRow = document.createElement("tr");
  const blank = document.createElement("th");
  blank.scope = "col";
  const equippedHead = document.createElement("th");
  equippedHead.scope = "col";
  equippedHead.textContent = `${model.equipped.name} (equipped)`;
  const heldHead = document.createElement("th");
  heldHead.scope = "col";
  heldHead.textContent = model.held.name;
  headRow.append(blank, equippedHead, heldHead);
  head.appendChild(headRow);
  table.appendChild(head);

  const body = document.createElement("tbody");
  for (const row of model.rows) {
    const tr = document.createElement("tr");
    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = row.label;
    const tone = compareTone(row.equipped, row.held);
    tr.append(
      label,
      cell(row.equipped?.value ?? "—", "item-compare-equipped"),
      cell(
        row.held?.value ?? "—",
        tone === "none" ? "item-compare-held" : `item-compare-held is-${tone}`,
      ),
    );
    body.appendChild(tr);
  }
  table.appendChild(body);
  popup.appendChild(table);
}

export function showItemCompare(
  clientX: number,
  clientY: number,
  equipped: ItemCard,
  held: ItemCard,
  avoid?: ItemCompareAvoidRect,
): void {
  const popup = ensurePopup();
  const key = [
    equipped.id,
    equipped.level,
    equipped.quality,
    equipped.modifier ?? 0,
    held.id,
    held.level,
    held.quality,
    held.modifier ?? 0,
  ].join("|");
  if (shownKey !== key || popup.hidden) {
    renderPopup(popup, buildItemCompare(equipped, held));
    shownKey = key;
  }
  popup.hidden = false;
  placePopup(popup, clientX, clientY, avoid);
}

export function hideItemCompare(): void {
  shownKey = "";
  if (popupEl) popupEl.hidden = true;
}
