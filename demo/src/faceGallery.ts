/** Library → Faces: every person and enemy picture, filtered by tag. */

import { assembleCharacterCard } from "./cards/assembleCharacterCard";
import { startingGrowth, type CharacterCard } from "./characterData";
import {
  ENEMY_FACES,
  FACES,
  PERSON_FACES,
  faceSrc,
  type Face,
} from "./faceData";

export type FaceGroup = "all" | "people" | "enemies";

type Filter = {
  id: string;
  label: string;
  /** Tag values of one face. Empty means the tag does not apply. */
  read: (face: Face) => readonly string[];
};

const person = (read: (face: Extract<Face, { kind: "person" }>) => readonly string[]) =>
  (face: Face) => (face.kind === "person" ? read(face) : []);
const enemy = (read: (face: Extract<Face, { kind: "enemy" }>) => readonly string[]) =>
  (face: Face) => (face.kind === "enemy" ? read(face) : []);

const AGE_STEPS = [20, 30, 40, 50, 60, 70] as const;

const FILTERS: Filter[] = [
  { id: "sex", label: "Sex", read: person((f) => [f.sex]) },
  {
    id: "age",
    label: "Age",
    read: person((f) =>
      AGE_STEPS.filter((step) => f.age[0] < step + 10 && f.age[1] >= step).map(
        (step) => `${step}s`,
      ),
    ),
  },
  { id: "role", label: "Role", read: person((f) => f.roles) },
  { id: "fits", label: "Fits", read: person((f) => (f.fits.length ? f.fits : ["anyone"])) },
  { id: "place", label: "Place", read: person((f) => [f.place]) },
  { id: "mood", label: "Mood", read: person((f) => [f.mood]) },
  { id: "faction", label: "Group", read: enemy((f) => [f.faction]) },
  { id: "rank", label: "Rank", read: enemy((f) => [f.rank]) },
  { id: "attack", label: "Attack", read: enemy((f) => [f.attack]) },
];

/** Kept while the page is open, so the filters survive a look elsewhere. */
const chosen = new Map<string, string>();

export function faceTags(face: Face): string[] {
  if (face.kind === "enemy") {
    return [
      face.faction,
      face.rank,
      face.attack,
      face.reusable ? "reusable" : "one person",
    ];
  }
  return [
    face.sex,
    `${face.age[0]}–${face.age[1]}`,
    ...face.roles,
    ...(face.fits.length ? face.fits : ["fits anyone"]),
    face.place,
    face.mood,
  ];
}

function faceTitle(face: Face): string {
  const name = face.kind === "enemy" ? face.id.replace("-", " ") : face.id;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function faceCard(face: Face): CharacterCard {
  const name = faceTitle(face);
  return {
    id: `face.${face.id}`,
    name,
    cardLabel: (face.kind === "enemy" ? face.id.split("-")[1]! : name).toUpperCase(),
    frameSeries: "character.armor",
    armorHardware: "xp",
    side: face.kind === "enemy" ? "enemy" : "friend",
    portraitSrc: faceSrc(face),
    ...startingGrowth({}),
    health: 0,
    ammo: 0,
    rations: 0,
  };
}

function facePicture(face: Face): HTMLElement {
  if (face.planned) {
    const blank = document.createElement("div");
    blank.className = "face-tile-blank";
    blank.textContent = "No picture yet";
    return blank;
  }
  const img = document.createElement("img");
  img.src = faceSrc(face);
  img.alt = faceTitle(face);
  img.loading = "lazy";
  return img;
}

function tagRow(face: Face): HTMLElement {
  const row = document.createElement("div");
  row.className = "face-tags";
  for (const tag of faceTags(face)) {
    const el = document.createElement("span");
    el.textContent = tag;
    row.appendChild(el);
  }
  return row;
}

function openFace(face: Face): void {
  const dialog = document.createElement("dialog");
  dialog.className = "face-dialog";
  const card = document.createElement("div");
  card.className = "face-dialog-card";
  card.appendChild(face.planned ? facePicture(face) : assembleCharacterCard(faceCard(face)));
  const info = document.createElement("div");
  info.className = "face-dialog-info";
  const title = document.createElement("h2");
  title.textContent = faceTitle(face);
  const id = document.createElement("code");
  id.textContent = face.id;
  const look = document.createElement("p");
  look.textContent = face.look;
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "Close";
  close.addEventListener("click", () => dialog.close());
  info.append(title, id, facePicture(face), tagRow(face), look, close);
  dialog.append(card, info);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  // Esc closes the picture, not the whole library.
  dialog.addEventListener("keydown", (event) => event.stopPropagation());
  dialog.addEventListener("close", () => dialog.remove());
  document.querySelector("#card-gallery")?.appendChild(dialog);
  dialog.showModal();
}

export function addFaceSection(stage: HTMLElement, group: FaceGroup): void {
  const faces =
    group === "people" ? PERSON_FACES : group === "enemies" ? ENEMY_FACES : FACES;
  const section = document.createElement("section");
  section.className = "face-section";
  const heading = document.createElement("h2");
  heading.className = "card-gallery-lane-title";
  const bar = document.createElement("div");
  bar.className = "face-filters";
  const grid = document.createElement("div");
  grid.className = "face-grid";
  section.append(heading, bar, grid);
  stage.appendChild(section);

  const filters = FILTERS.filter((filter) =>
    faces.some((face) => filter.read(face).length > 0),
  );
  const matches = (face: Face, except?: Filter) =>
    filters.every((filter) => {
      const value = chosen.get(filter.id);
      return !value || filter === except || filter.read(face).includes(value);
    });

  const render = () => {
    const shown = faces.filter((face) => matches(face));
    heading.textContent = `Faces — ${shown.length} of ${faces.length}`;
    bar.replaceChildren();
    for (const filter of filters) {
      const label = document.createElement("label");
      label.textContent = filter.label;
      const select = document.createElement("select");
      select.dataset.filter = filter.id;
      const counts = new Map<string, number>();
      for (const face of faces) {
        for (const value of filter.read(face)) {
          const add = matches(face, filter) ? 1 : 0;
          counts.set(value, (counts.get(value) ?? 0) + add);
        }
      }
      select.add(new Option("All", ""));
      for (const [value, count] of [...counts].sort(([a], [b]) => a.localeCompare(b))) {
        select.add(new Option(`${value} (${count})`, value));
      }
      select.value = chosen.get(filter.id) ?? "";
      select.addEventListener("change", () => {
        if (select.value) chosen.set(filter.id, select.value);
        else chosen.delete(filter.id);
        render();
        bar.querySelector<HTMLElement>(`[data-filter="${filter.id}"]`)?.focus();
      });
      label.appendChild(select);
      bar.appendChild(label);
    }
    const clear = document.createElement("button");
    clear.type = "button";
    clear.textContent = "Clear filters";
    clear.disabled = !filters.some((filter) => chosen.has(filter.id));
    clear.addEventListener("click", () => {
      for (const filter of filters) chosen.delete(filter.id);
      render();
    });
    bar.appendChild(clear);

    grid.replaceChildren(
      ...shown.map((face) => {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "face-tile";
        tile.dataset.face = face.id;
        const name = document.createElement("strong");
        name.textContent = faceTitle(face);
        tile.append(facePicture(face), name, tagRow(face));
        tile.addEventListener("click", () => openFace(face));
        return tile;
      }),
    );
    if (shown.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "No face has all of these tags.";
      grid.appendChild(empty);
    }
  };
  render();
}
