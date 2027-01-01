/** Debug panel for the combat trial, and the message line for raids. */

import { RAID_PLANS, type RaidPlan } from "./enemyData";

export type RaidPanel = {
  say: (text: string, tone?: "alarm" | "calm") => void;
  unmount: () => void;
};

const SAY_MS = 4500;

export function mountRaidPanel(options: {
  host: HTMLElement;
  /** The debug row the button joins. */
  row: HTMLElement | null;
  onRaid: (plan: RaidPlan) => void;
  onArm: () => void;
  onRot: () => void;
  onClear: () => void;
}): RaidPanel {
  const root = document.createElement("div");
  root.id = "debug-raid";
  const button = document.createElement("button");
  button.type = "button";
  button.id = "btn-raid";
  button.title = "Debug: try out combat";
  button.innerHTML = `Combat <span class="debug-spawn-tag">Debug</span>`;
  const panel = document.createElement("div");
  panel.className = "debug-spawn-panel";
  panel.hidden = true;

  const heading = (text: string) => {
    const el = document.createElement("span");
    el.className = "debug-spawn-heading";
    el.textContent = text;
    panel.appendChild(el);
  };
  const entry = (label: string, hint: string, run: () => void, id: string) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "debug-spawn-item";
    el.dataset.raid = id;
    const name = document.createElement("span");
    name.className = "debug-spawn-name";
    name.textContent = label;
    const detail = document.createElement("span");
    detail.className = "debug-spawn-id";
    detail.textContent = hint;
    el.append(name, detail);
    el.addEventListener("click", run);
    panel.appendChild(el);
  };

  heading("Get ready");
  entry("Arm my camp", "Three armed people, and goods to steal", options.onArm, "arm");
  heading("Send a raid at the camp's level");
  for (const plan of RAID_PLANS) {
    entry(plan.label, plan.hint, () => options.onRaid(plan), plan.id);
  }
  heading("Other");
  entry("Rot the food", "See food on the mat crumble", options.onRot, "rot");
  entry("Remove all enemies", "", options.onClear, "clear");

  button.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    button.setAttribute("aria-expanded", String(!panel.hidden));
    button.classList.toggle("is-open", !panel.hidden);
  });
  for (const type of ["pointerdown", "wheel"] as const) {
    root.addEventListener(type, (event) => event.stopPropagation(), { passive: true });
  }
  root.append(button, panel);
  options.row?.insertBefore(root, options.row.children[1] ?? null);

  const banner = document.createElement("div");
  banner.id = "raid-banner";
  banner.setAttribute("role", "status");
  banner.hidden = true;
  options.host.appendChild(banner);
  let timer = 0;

  return {
    say: (text, tone = "alarm") => {
      window.clearTimeout(timer);
      banner.textContent = text;
      banner.classList.toggle("is-calm", tone === "calm");
      banner.hidden = false;
      timer = window.setTimeout(() => {
        banner.hidden = true;
      }, SAY_MS);
    },
    unmount: () => {
      window.clearTimeout(timer);
      root.remove();
      banner.remove();
    },
  };
}
