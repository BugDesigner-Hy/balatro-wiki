import type { CatalogItem } from "@/data/schema";
import { FilterBar } from "./FilterBar";

export function CatalogPage({
  title,
  description,
  items,
  enableRarity = false,
  types = [],
}: {
  title: string;
  description: string;
  items: CatalogItem[];
  enableRarity?: boolean;
  types?: string[];
}) {
  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-4 sm:py-8">
      <div className="rise-in mb-5 max-w-3xl sm:mb-8">
        <p className="font-pixel text-[10px] text-[var(--chip-red)]">COLLECTION</p>
        <h1 className="balatro-title mt-2 text-3xl sm:text-5xl">{title}</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)] sm:mt-3 sm:text-base">{description}</p>
      </div>
      <FilterBar items={items} enableRarity={enableRarity} types={types} />
    </div>
  );
}
