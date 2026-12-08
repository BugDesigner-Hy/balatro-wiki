"use client";

import type { CatalogItem } from "@/data/schema";
import { RARITY_CLASS } from "@/lib/rarity";
import { CardImage } from "./CardImage";
import { EffectText } from "./EffectText";

export function CardTile({
  item,
  selected = false,
  onSelect,
  priority = false,
}: {
  item: CatalogItem;
  selected?: boolean;
  onSelect?: (item: CatalogItem) => void;
  priority?: boolean;
}) {
  const rarityClass = item.rarity ? RARITY_CLASS[item.rarity] : "";

  return (
    <button
      type="button"
      onClick={() => onSelect?.(item)}
      className={`card-tile group text-left ${selected ? "is-selected" : ""} ${rarityClass}`}
    >
      <div className="card-tile-glow" aria-hidden />
      <div className="card-tile-art">
        <CardImage
          image={item.image}
          alt={item.nameZh}
          sizes="(max-width:768px) 42vw, 150px"
          priority={priority}
          className="object-contain p-2.5 transition duration-300 group-hover:scale-[1.04] group-hover:-translate-y-0.5"
        />
      </div>
      <div className="card-tile-meta">
        <div className="flex items-start justify-between gap-1.5">
          <h3 className="balatro-title-sm text-[13px] leading-tight sm:text-base">
            {item.nameZh}
          </h3>
          {typeof item.cost === "number" && (
            <span className="card-cost">${item.cost}</span>
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-[var(--ink-muted)] sm:text-xs">
          <EffectText text={item.effectZh || item.nameEn} />
        </p>
        {(item.rarityZh || item.typeZh || item.kind) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1 sm:mt-2 sm:gap-1.5">
            {item.rarityZh && (
              <span className={`card-chip ${rarityClass}`}>{item.rarityZh}</span>
            )}
            {(item.typeZh || item.kind) && !item.rarityZh && (
              <span className="card-chip">{item.typeZh || item.kind}</span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
