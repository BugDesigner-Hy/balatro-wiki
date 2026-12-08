import type { Rarity } from "@/data/schema";

export const RARITY_CLASS: Record<Rarity, string> = {
  common: "rarity-common",
  uncommon: "rarity-uncommon",
  rare: "rarity-rare",
  legendary: "rarity-legendary",
};

export const RARITY_LABEL: Record<Rarity, string> = {
  common: "普通",
  uncommon: "罕见",
  rare: "稀有",
  legendary: "传奇",
};
