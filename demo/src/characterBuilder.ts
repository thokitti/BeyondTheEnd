/** Last step of the builder: who the answers became, and their face and name. */

import { CHARACTER_SKILLS } from "./characterData";
import { CHARACTER_KIT_SLOTS } from "./characterOpen";
import { STORY_ITEMS, storyLines, storyPoints, type StoryAnswers } from "./characterStory";
import {
  paintCharacterBack,
  paintCharacterFace,
} from "./cards/paintCharacterFace";
import { ALL_ITEM_CARDS, itemSlotName } from "./itemData";
import {
  PLAYER_AGE,
  PLAYER_NAMES,
  PLAYER_NAME_MAX,
  PLAYER_PORTRAITS,
  buildPlayerCard,
  type PlayerChoices,
  type PlayerSex,
} from "./playerCharacter";

/** What the player picked here, kept when they go back to the questions. */
export type BuilderLook = Pick<
  PlayerChoices,
  "name" | "sex" | "age" | "portraitId"
>;

export type BuilderCallbacks = {
  story: StoryAnswers;
  look: BuilderLook | null;
  onDone: (choices: PlayerChoices) => void;
  onChangeAnswers: (look: BuilderLook) => void;
  onAbort: () => void;
};

let root: HTMLElement | null = null;
let abort: (() => void) | null = null;
let paintSerial = 0;

const pick = <T>(list: readonly T[]): T =>
  list[Math.floor(Math.random() * list.length)]!;

function randomLook(): BuilderLook {
  const face = pick(PLAYER_PORTRAITS);
  return {
    sex: face.sex,
    portraitId: face.id,
    name: pick(PLAYER_NAMES[face.sex]),
    age: ageFor(face.id, PLAYER_AGE.start),
  };
}

function agesOf(portraitId: string): { min: number; max: number } {
  return PLAYER_PORTRAITS.find((face) => face.id === portraitId)?.age ?? PLAYER_AGE;
}

/** The nearest age this face is believable for. */
function ageFor(portraitId: string, age: number): number {
  const { min, max } = agesOf(portraitId);
  return Math.min(max, Math.max(min, age));
}

export function stopCharacterBuilder(): void {
  window.removeEventListener("keydown", onKey);
  paintSerial += 1;
  root?.remove();
  root = null;
  abort = null;
}

function onKey(event: KeyboardEvent): void {
  if (event.key !== "Escape") return;
  const cb = abort;
  stopCharacterBuilder();
  cb?.();
}

export function startCharacterBuilder(cb: BuilderCallbacks): void {
  stopCharacterBuilder();
  abort = cb.onAbort;
  const look: BuilderLook = cb.look ? { ...cb.look } : randomLook();
  /** A typed name stays. A suggested one follows the chosen sex. */
  let suggested = !cb.look || PLAYER_NAMES[look.sex].includes(look.name);
  const { story } = cb;
  const item = STORY_ITEMS.find((entry) => entry.itemId === story.itemId)!;

  const el = document.createElement("div");
  root = el;
  el.id = "character-builder";
  el.className = "builder-root";
  el.innerHTML = `
    <div class="builder-panel">
      <h1 class="builder-title">This is who you became</h1>
      <div class="builder-columns">
        <section class="builder-form">
          <div class="builder-row">
            <span class="builder-label">Sex</span>
            <div class="builder-toggle" role="group" aria-label="Sex">
              <button type="button" data-sex="woman">Woman</button>
              <button type="button" data-sex="man">Man</button>
            </div>
          </div>
          <span class="builder-label">Face</span>
          <div class="builder-faces"></div>
          <label class="builder-label" for="builder-name">Name</label>
          <div class="builder-row">
            <input id="builder-name" type="text" autocomplete="off" spellcheck="false" maxlength="${PLAYER_NAME_MAX}" />
            <button type="button" class="builder-small" id="builder-new-name">New name</button>
          </div>
          <label class="builder-label" for="builder-age">Age <output id="builder-age-value"></output></label>
          <input id="builder-age" type="range" step="1" />
        </section>
        <div class="builder-card" id="builder-front"></div>
        <div class="builder-card" id="builder-back"></div>
      </div>
      <div class="builder-story">
        <p class="builder-past"></p>
        <p class="builder-points"></p>
      </div>
      <div class="builder-actions">
        <button type="button" id="builder-change">Change my answers</button>
        <button type="button" id="builder-done" class="is-main">Begin</button>
      </div>
    </div>
  `;
  document.querySelector("#app")?.appendChild(el);
  window.addEventListener("keydown", onKey);

  const get = <T extends HTMLElement>(selector: string) =>
    el.querySelector<T>(selector)!;
  const nameInput = get<HTMLInputElement>("#builder-name");
  const ageInput = get<HTMLInputElement>("#builder-age");
  const faces = get(".builder-faces");
  const done = get<HTMLButtonElement>("#builder-done");

  get(".builder-past").textContent = storyLines(story).join(" ");
  const points = storyPoints(story.answers);
  get(".builder-points").textContent = [
    ...CHARACTER_SKILLS.filter((skill) => points[skill.id]).map(
      (skill) => `${skill.label} +${points[skill.id]}`,
    ),
    `${item.name}: ${item.bonus.toLowerCase()}`,
  ].join("  ·  ");

  const choices = (): PlayerChoices => ({
    ...story,
    ...look,
    name: look.name.trim(),
  });

  const itemCard = ALL_ITEM_CARDS.find((entry) => entry.id === item.itemId) ?? null;
  const kitItems = CHARACTER_KIT_SLOTS.map((slot) =>
    itemCard && itemSlotName(itemCard) === slot.label ? itemCard : null,
  );

  const paint = async () => {
    const serial = ++paintSerial;
    const card = buildPlayerCard(choices());
    const [front, back] = await Promise.all([
      paintCharacterFace(card, undefined, {
        kitItems,
        kitFilled: kitItems.map(Boolean),
      }),
      paintCharacterBack(card),
    ]);
    if (serial !== paintSerial) return;
    front.setAttribute("aria-label", `Card front: ${card.name}`);
    back.setAttribute("aria-label", "Card back: skills");
    get("#builder-front").replaceChildren(front);
    get("#builder-back").replaceChildren(back);
  };
  let paintTimer = 0;
  const paintSoon = () => {
    window.clearTimeout(paintTimer);
    paintTimer = window.setTimeout(() => {
      if (root === el) void paint();
    }, 180);
  };

  /** What the player asked for. A face may allow less, another face may allow it again. */
  let wantedAge = cb.look ? look.age : PLAYER_AGE.start;
  const showAge = () => {
    const { min, max } = agesOf(look.portraitId);
    look.age = ageFor(look.portraitId, wantedAge);
    ageInput.min = String(min);
    ageInput.max = String(max);
    ageInput.value = String(look.age);
    get("#builder-age-value").textContent = String(look.age);
  };

  const showForm = () => {
    el.querySelectorAll<HTMLButtonElement>("[data-sex]").forEach((btn) =>
      btn.setAttribute("aria-pressed", String(btn.dataset.sex === look.sex)),
    );
    faces.replaceChildren(
      ...PLAYER_PORTRAITS.filter((face) => face.sex === look.sex).map(
        (face, i) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "builder-face";
          btn.dataset.face = face.id;
          btn.setAttribute("aria-label", `Face ${i + 1}`);
          btn.setAttribute("aria-pressed", String(face.id === look.portraitId));
          const img = document.createElement("img");
          img.src = face.src;
          img.alt = "";
          btn.appendChild(img);
          return btn;
        },
      ),
    );
    if (nameInput.value !== look.name) nameInput.value = look.name;
    showAge();
    done.disabled = look.name.trim().length === 0;
  };

  const newName = () => {
    look.name = pick(
      PLAYER_NAMES[look.sex].filter((name) => name !== look.name),
    );
    suggested = true;
  };

  el.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const sex = target.closest<HTMLElement>("[data-sex]")?.dataset.sex;
    const face = target.closest<HTMLElement>("[data-face]")?.dataset.face;
    if (sex && sex !== look.sex) {
      look.sex = sex as PlayerSex;
      look.portraitId = PLAYER_PORTRAITS.find((f) => f.sex === sex)!.id;
      if (suggested) newName();
    } else if (face) {
      look.portraitId = face;
      faces.querySelectorAll<HTMLElement>("[data-face]").forEach((btn) =>
        btn.setAttribute("aria-pressed", String(btn.dataset.face === face)),
      );
      showAge();
      void paint();
      return;
    } else if (target.closest("#builder-new-name")) {
      newName();
    } else {
      return;
    }
    showForm();
    void paint();
  });
  nameInput.addEventListener("input", () => {
    look.name = nameInput.value;
    suggested = false;
    done.disabled = look.name.trim().length === 0;
    paintSoon();
  });
  ageInput.addEventListener("input", () => {
    wantedAge = Number(ageInput.value);
    look.age = wantedAge;
    get("#builder-age-value").textContent = ageInput.value;
  });
  get("#builder-change").addEventListener("click", () => {
    stopCharacterBuilder();
    cb.onChangeAnswers(look);
  });
  done.addEventListener("click", () => {
    const result = choices();
    stopCharacterBuilder();
    cb.onDone(result);
  });

  showForm();
  void paint();
}
