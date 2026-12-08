import type { CatalogCategory, CatalogItem } from "./schema";
import { CATEGORY_META } from "./schema";
import jokers from "./jokers.json";
import tarots from "./tarots.json";
import planets from "./planets.json";
import spectrals from "./spectrals.json";
import vouchers from "./vouchers.json";
import decks from "./decks.json";
import enhancements from "./enhancements.json";
import editions from "./editions.json";
import seals from "./seals.json";
import boosters from "./boosters.json";
import blinds from "./blinds.json";
import tags from "./tags.json";
import hands from "./hands.json";

export { CATEGORY_META };
export type { CatalogCategory, CatalogItem };

const catalogs: Record<CatalogCategory, CatalogItem[]> = {
  jokers: jokers as CatalogItem[],
  tarots: tarots as CatalogItem[],
  planets: planets as CatalogItem[],
  spectrals: spectrals as CatalogItem[],
  vouchers: vouchers as CatalogItem[],
  decks: decks as CatalogItem[],
  enhancements: enhancements as CatalogItem[],
  editions: editions as CatalogItem[],
  seals: seals as CatalogItem[],
  boosters: boosters as CatalogItem[],
  blinds: blinds as CatalogItem[],
  tags: tags as CatalogItem[],
  hands: hands as CatalogItem[],
};

export const ALL_ITEMS: CatalogItem[] = Object.values(catalogs).flat();

export function getAll(category: CatalogCategory): CatalogItem[] {
  return catalogs[category] ?? [];
}

export function getBySlug(
  category: CatalogCategory,
  slug: string
): CatalogItem | undefined {
  return getAll(category).find((item) => item.slug === slug);
}

export function searchAll(query: string): CatalogItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return ALL_ITEMS.filter((item) => {
    const hay = [
      item.nameZh,
      item.nameEn,
      item.effectZh,
      item.effectEn,
      item.unlockZh,
      item.type,
      item.rarityZh,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}

export function getCategoryHref(category: CatalogCategory): string {
  if (
    category === "enhancements" ||
    category === "editions" ||
    category === "seals"
  ) {
    return "/modifiers";
  }
  return CATEGORY_META[category].href;
}

export const NAV_CATEGORIES: CatalogCategory[] = [
  "jokers",
  "tarots",
  "planets",
  "spectrals",
  "vouchers",
  "decks",
  "blinds",
  "tags",
  "boosters",
  "hands",
];
