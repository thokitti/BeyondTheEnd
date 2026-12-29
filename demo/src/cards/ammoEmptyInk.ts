/** Empty ammo counts paint a red 0 on item and character faces. */

import { CARD_FONTS } from "../locationData";

export const AMMO_EMPTY_INK = "#b42318";
export const AMMO_STAT_INK = "#4a3420";
export const AMMO_STAT_LIP = "rgba(255, 248, 230, 0.75)";

const FONT_BODY = `"${CARD_FONTS.body}", sans-serif`;

export type AmmoInkRun = {
  text: string;
  empty?: boolean;
};

export function weaponAmmoRuns(value: string, empty: boolean): AmmoInkRun[] {
  if (!empty || !value.startsWith("0/")) return [{ text: value }];
  return [{ text: "0", empty: true }, { text: value.slice(1) }];
}

export function characterAmmoRuns(
  value: string,
  emptyLoaded: boolean,
  emptyReserve: boolean,
): AmmoInkRun[] {
  const match = /^(.*) \((\d+)\)$/.exec(value);
  const gun = match?.[1] ?? value;
  const reserve = match?.[2];
  const runs: AmmoInkRun[] = [];

  if (emptyLoaded && gun.startsWith("0")) {
    runs.push({ text: "0", empty: true });
    if (gun.length > 1) runs.push({ text: gun.slice(1) });
  } else {
    runs.push({ text: gun });
  }

  if (reserve != null) {
    runs.push({ text: " (" });
    runs.push(
      emptyReserve && reserve === "0"
        ? { text: "0", empty: true }
        : { text: reserve },
    );
    runs.push({ text: ")" });
  }

  return runs;
}

export function ammoPackRuns(remaining: number, packSize: number): AmmoInkRun[] {
  if (remaining !== 0) {
    return [{ text: `Remaining ${remaining}/${packSize}` }];
  }
  return [
    { text: "Remaining " },
    { text: "0", empty: true },
    { text: `/${packSize}` },
  ];
}

export function fillAmmoRuns(el: HTMLElement, runs: readonly AmmoInkRun[]): void {
  el.replaceChildren(
    ...runs.map((run) => {
      if (!run.empty) return document.createTextNode(run.text);
      const mark = document.createElement("span");
      mark.className = "ammo-empty";
      mark.textContent = run.text;
      return mark;
    }),
  );
}

export function paintAmmoRuns(
  ctx: CanvasRenderingContext2D,
  runs: readonly AmmoInkRun[],
  x: number,
  y: number,
  size: number,
  letterSpacing: string,
  baseline: CanvasTextBaseline,
  align: CanvasTextAlign = "center",
): void {
  const shadow = Math.max(1, size / 11);
  ctx.font = `700 ${size}px ${FONT_BODY}`;
  ctx.textBaseline = baseline;
  ctx.letterSpacing = letterSpacing;

  const widths = runs.map((run) => ctx.measureText(run.text).width);
  const total = widths.reduce((sum, width) => sum + width, 0);
  let cursor =
    align === "center" ? x - total / 2 : align === "right" ? x - total : x;

  ctx.textAlign = "left";
  runs.forEach((run, i) => {
    const ink = run.empty ? AMMO_EMPTY_INK : AMMO_STAT_INK;
    ctx.fillStyle = AMMO_STAT_LIP;
    ctx.fillText(run.text, cursor, y + shadow);
    ctx.fillStyle = ink;
    ctx.fillText(run.text, cursor, y);
    cursor += widths[i]!;
  });
  ctx.letterSpacing = "0px";
}
