/** Item cards — working demo catalog. Quality frames from the blank-master ladder. */

export type ItemQuality = "crude" | "plain" | "good" | "superior" | "pristine";

export type WeaponItem = {
  id: string;
  name: string;
  cardLabel: string;
  quality: ItemQuality;
  qualityLabel: string;
  slotLabel: string;
  frameSrc: string;
  plateSrc: string;
};

export const QUALITY_FRAME_SRC: Record<ItemQuality, string> = {
  crude: "/art/frame/quality-crude-keyed.png",
  plain: "/art/frame/quality-plain-keyed.png",
  good: "/art/frame/quality-good-keyed.png",
  superior: "/art/frame/quality-superior-keyed.png",
  pristine: "/art/frame/quality-pristine-keyed.png",
};

export const IRON_PIPE_PLATE = "/art/plates/plate-iron-pipe-v1.png";

/** Picture window on the 768×1024 quality frames, with a small bleed under the lip. */
export const QUALITY_ART_BOX = {
  left: 62,
  top: 190,
  right: 706,
  bottom: 544,
} as const;

/** Name parchment, inset past crude tape and corner hardware. */
export const QUALITY_NAME_BOX = {
  left: 108,
  top: 82,
  right: 668,
  bottom: 158,
} as const;

/** Lower parchment readout. */
export const QUALITY_RULES_BOX = {
  left: 110,
  top: 600,
  right: 658,
  bottom: 900,
} as const;

const QUALITY_STEPS: { id: ItemQuality; label: string }[] = [
  { id: "crude", label: "Crude" },
  { id: "plain", label: "Plain" },
  { id: "good", label: "Good" },
  { id: "superior", label: "Superior" },
  { id: "pristine", label: "Pristine" },
];

export const IRON_PIPE_CARDS: WeaponItem[] = QUALITY_STEPS.map((step) => ({
  id: `item.weapon.iron-pipe.${step.id}`,
  name: `Iron Pipe — ${step.label}`,
  cardLabel: "IRON PIPE",
  quality: step.id,
  qualityLabel: `${step.label} quality`,
  slotLabel: "Melee",
  frameSrc: QUALITY_FRAME_SRC[step.id],
  plateSrc: IRON_PIPE_PLATE,
}));
