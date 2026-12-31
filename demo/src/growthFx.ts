/** Short floating label over a character when a skill, group, or level goes up. */

import type { GrowthUps } from "./growth";

const SHOW_MS = 2200;

export type GrowthFx = {
  show: (x: number, y: number, ups: GrowthUps) => void;
  unmount: () => void;
};

export function createGrowthFx(host: HTMLElement): GrowthFx {
  const live = new Set<HTMLElement>();
  return {
    show: (x, y, ups) => {
      const el = document.createElement("div");
      el.className = "growth-pop";
      el.setAttribute("role", "status");
      const addLine = (text: string, strong: boolean) => {
        const line = document.createElement(strong ? "strong" : "span");
        line.textContent = text;
        el.appendChild(line);
      };
      if (ups.level != null) addLine(`Level ${ups.level}`, true);
      for (const group of ups.groups) addLine(`${group.label} ${group.level}`, false);
      for (const skill of ups.skills) addLine(`${skill.label} ${skill.level}`, false);
      if (el.childElementCount === 0) return;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      host.appendChild(el);
      live.add(el);
      window.setTimeout(() => {
        live.delete(el);
        el.remove();
      }, SHOW_MS);
    },
    unmount: () => {
      for (const el of live) el.remove();
      live.clear();
    },
  };
}
