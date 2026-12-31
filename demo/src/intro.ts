/** Intro story with questions in between. The answers build the character. */

import { INTRO_CARDS, type IntroCard } from "./introData";
import {
  ITEM_QUESTION,
  STORY_ITEMS,
  STORY_QUESTIONS,
  randomStoryAnswers,
  type StoryAnswers,
} from "./characterStory";

export type IntroOptions = {
  /** False shows only the questions. */
  withStory: boolean;
  /** Earlier answers, marked on the cards when the player changes them. */
  before?: StoryAnswers | null;
  onComplete: (story: StoryAnswers) => void;
  onAbort?: () => void;
};

type Choice = { text: string; line?: string; image?: string };

/** One card in the stack. `question` 0–4 places points; `item` picks the item. */
type Step =
  | { kind: "story"; card: IntroCard }
  | { kind: "question"; question: number }
  | { kind: "item" };

let root: HTMLElement | null = null;
let steps: Step[] = [];
let index = 0;
let animating = false;
let options: IntroOptions | null = null;
let advanceToken = 0;
let answers: (number | null)[] = [];
let itemId: string | null = null;
/** Where Back leads. Skipping the story can be undone too. */
let trail: { steps: Step[]; index: number }[] = [];

function buildSteps(withStory: boolean): Step[] {
  const questions = STORY_QUESTIONS.map(
    (_, question): Step => ({ kind: "question", question }),
  );
  if (!withStory) return [...questions, { kind: "item" }];
  const list: Step[] = [];
  for (const card of INTRO_CARDS) {
    list.push({ kind: "story", card });
    const question = STORY_QUESTIONS.findIndex((q) => q.after === card.id);
    if (question >= 0) list.push(questions[question]!);
  }
  return [...list, { kind: "item" }];
}

export function startIntro(opts: IntroOptions): void {
  stopIntro();
  options = opts;
  steps = buildSteps(opts.withStory);
  index = 0;
  answers = STORY_QUESTIONS.map(() => null);
  itemId = null;
  trail = [];

  root = document.createElement("div");
  root.id = "intro";
  root.className = "intro-root";
  root.innerHTML = `
    <div class="intro-stage">
      <div class="intro-stack"></div>
    </div>
    <button type="button" class="intro-skip intro-back" id="intro-back">Back</button>
    <button type="button" class="intro-skip" id="intro-skip"></button>
  `;
  document.querySelector("#app")?.appendChild(root);
  root.querySelector("#intro-skip")?.addEventListener("click", (e) => {
    e.stopPropagation();
    skip();
  });
  root.querySelector("#intro-back")?.addEventListener("click", goBack);
  window.addEventListener("keydown", onGlobalKey);

  rebuildStack();
}

/** On a story card: jump to the questions. On a question: answer the rest at random. */
function skip(): void {
  if (!options || animating) return;
  if (steps[index]?.kind !== "story") {
    finish(randomStoryAnswers(answers, itemId));
    return;
  }
  trail.push({ steps, index });
  steps = steps.slice(index).filter((step) => step.kind !== "story");
  index = 0;
  rebuildStack();
}

function goBack(): void {
  if (!options || animating) return;
  const last = trail.pop();
  if (!last) return;
  ({ steps, index } = last);
  rebuildStack();
  stackEl()?.querySelector(".is-top")?.classList.add("is-returning");
}

function finish(story: StoryAnswers): void {
  const done = options?.onComplete;
  stopIntro();
  done?.(story);
}

export function stopIntro(): void {
  window.removeEventListener("keydown", onGlobalKey);
  root?.remove();
  root = null;
  options = null;
  animating = false;
  advanceToken += 1;
}

function onGlobalKey(e: KeyboardEvent): void {
  if (e.key === "Escape") {
    const abort = options?.onAbort;
    stopIntro();
    abort?.();
    return;
  }
  if (e.key === "ArrowLeft" || e.key === "Backspace") {
    e.preventDefault();
    goBack();
    return;
  }
  const step = steps[index];
  if (!step) return;
  if (step.kind === "story") {
    // A focused button (Skip) keeps its own Enter and Space.
    if ((e.target as HTMLElement | null)?.closest?.("button")) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      void advance();
    }
    return;
  }
  const number = Number(e.key);
  if (Number.isInteger(number) && number >= 1 && number <= choicesFor(step).length) {
    choose(step, number - 1);
  }
}

function stackEl(): HTMLElement | null {
  return root?.querySelector(".intro-stack") ?? null;
}

function contentFor(step: Step): Omit<IntroCard, "id"> {
  if (step.kind === "story") return step.card;
  if (step.kind === "item") return ITEM_QUESTION;
  return STORY_QUESTIONS[step.question]!;
}

function choicesFor(step: Step): Choice[] {
  if (step.kind === "question") return STORY_QUESTIONS[step.question]!.answers;
  if (step.kind === "item") {
    return STORY_ITEMS.map(({ name, line, image }) => ({
      text: name,
      line: `“${line}”`,
      image,
    }));
  }
  return [];
}

function choiceBefore(step: Step): number {
  const before = options?.before;
  if (step.kind === "question") {
    return answers[step.question] ?? before?.answers[step.question] ?? -1;
  }
  const chosen = itemId ?? before?.itemId;
  return STORY_ITEMS.findIndex((item) => item.itemId === chosen);
}

function choose(step: Step, choice: number): void {
  if (animating || steps[index] !== step) return;
  if (step.kind === "question") answers[step.question] = choice;
  if (step.kind === "item") itemId = STORY_ITEMS[choice]!.itemId;
  stackEl()
    ?.querySelectorAll(".intro-card.is-top .intro-answer")
    .forEach((el, i) => el.classList.toggle("is-chosen", i === choice));
  void advance();
}

function createCardEl(step: Step, cardIndex: number): HTMLElement {
  const isStory = step.kind === "story";
  const card = document.createElement("article");
  card.className = isStory ? "intro-card" : "intro-card is-question";
  card.innerHTML = `
    <header class="intro-card-header">
      <p class="intro-card-progress"></p>
      <h2 class="intro-card-title"></h2>
    </header>
    <div class="intro-card-image-wrap">
      <img class="intro-card-image" alt="" />
    </div>
    <div class="intro-card-body">
      <p class="intro-card-text"></p>
      <div class="intro-answers"></div>
    </div>
    <p class="intro-card-hint"></p>
  `;
  const data = contentFor(step);
  const set = (selector: string, text: string) => {
    card.querySelector(selector)!.textContent = text;
  };
  set(".intro-card-progress", `${cardIndex + 1} / ${steps.length}`);
  set(".intro-card-title", data.year ? `${data.title} (${data.year})` : data.title);
  set(".intro-card-text", data.text);
  set(".intro-card-hint", isStory ? "Click to continue" : "Choose one");
  const img = card.querySelector<HTMLImageElement>(".intro-card-image")!;
  img.src = data.image;
  img.alt = data.title;

  const list = card.querySelector(".intro-answers")!;
  if (isStory) {
    list.remove();
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Advance story");
    card.addEventListener("click", () => void advance());
    return card;
  }
  if (step.kind === "item") list.classList.add("has-images");
  const before = choiceBefore(step);
  choicesFor(step).forEach((choice, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "intro-answer";
    btn.classList.toggle("is-chosen", i === before);
    if (choice.image) {
      const picture = document.createElement("img");
      picture.src = choice.image;
      picture.alt = "";
      btn.appendChild(picture);
    }
    const text = document.createElement("span");
    text.textContent = choice.text;
    btn.appendChild(text);
    if (choice.line) {
      const line = document.createElement("em");
      line.textContent = choice.line;
      btn.appendChild(line);
    }
    btn.addEventListener("click", () => choose(step, i));
    list.appendChild(btn);
  });
  return card;
}

function addUnderCard(stack: HTMLElement): void {
  const next = steps[index + 1];
  if (!next) return;
  const under = createCardEl(next, index + 1);
  under.classList.add("is-under");
  under.inert = true;
  stack.insertBefore(under, stack.firstChild);
}

function showTop(card: HTMLElement): void {
  card.classList.remove("is-under");
  card.classList.add("is-top");
  card.inert = false;
  if (steps[index]?.kind === "story") card.focus({ preventScroll: true });
  const backButton = root?.querySelector<HTMLElement>("#intro-back");
  if (backButton) backButton.hidden = trail.length === 0;
  const skipButton = root?.querySelector("#intro-skip");
  if (skipButton) {
    skipButton.textContent =
      steps[index]?.kind === "story" ? "Skip to the questions" : "Surprise me";
  }
}

/** Keep current card on top and next card already underneath. */
function rebuildStack(): void {
  const stack = stackEl();
  const step = steps[index];
  if (!stack || !step) return;
  const top = createCardEl(step, index);
  stack.replaceChildren(top);
  addUnderCard(stack);
  showTop(top);
}

function waitAnimation(el: HTMLElement, token: number): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finishWait = () => {
      if (done || token !== advanceToken) return;
      done = true;
      el.removeEventListener("animationend", onEnd);
      resolve();
    };
    const onEnd = (e: AnimationEvent) => {
      if (e.target !== el) return;
      finishWait();
    };
    el.addEventListener("animationend", onEnd);
    window.setTimeout(finishWait, 650);
  });
}

async function advance(): Promise<void> {
  if (!root || animating || !options) return;
  const stack = stackEl();
  const top = stack?.querySelector<HTMLElement>(".intro-card.is-top");
  if (!stack || !top) return;

  animating = true;
  const token = ++advanceToken;

  top.classList.add("is-leaving");
  await waitAnimation(top, token);
  if (token !== advanceToken) return;

  top.remove();
  trail.push({ steps, index });
  index += 1;
  animating = false;

  if (index >= steps.length) {
    finish(randomStoryAnswers(answers, itemId));
    return;
  }

  // Former under card becomes the new top; preload the following card beneath
  const formerUnder = stack.querySelector<HTMLElement>(".intro-card.is-under");
  if (formerUnder) showTop(formerUnder);
  addUnderCard(stack);
}
