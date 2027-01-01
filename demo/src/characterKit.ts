/** The nine places in a person's kit, and what fits where. */

import { isEdibleItem } from "./hunger";
import type { ItemCard } from "./itemData";

export const CHARACTER_KIT_SLOTS = [
  { id: "medkit", label: "Medkit" },
  { id: "helmet", label: "Helmet" },
  { id: "rations", label: "Rations" },
  { id: "tool", label: "Tool" },
  { id: "armor", label: "Armor" },
  { id: "backpack", label: "Backpack" },
  { id: "melee", label: "Melee" },
  { id: "ranged", label: "Ranged" },
  { id: "ammo", label: "Ammo" },
] as const;

export type CharacterKitSlotId = (typeof CHARACTER_KIT_SLOTS)[number]["id"];

export function itemFitsKitSlot(item: ItemCard, slotId: CharacterKitSlotId): boolean {
  if (slotId === "rations") return isEdibleItem(item);
  return (item.slotLabel.split("·")[0]?.trim().toLowerCase() ?? "") === slotId;
}

export function kitSlotFor(item: ItemCard): CharacterKitSlotId | null {
  return CHARACTER_KIT_SLOTS.find((slot) => itemFitsKitSlot(item, slot.id))?.id ?? null;
}
