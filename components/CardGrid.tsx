"use client";

import type { CatalogItem } from "@/data/schema";
import { CardTile } from "./CardTile";

export function CardGrid({
  items,
  selectedId,
  onSelect,
}: {
  items: CatalogItem[];
  selectedId?: string | null;
  onSelect?: (item: CatalogItem) => void;
}) {
  if (!items.length) {
    return (
      <p className="rounded-2xl border border-dashed border-[var(--line)] bg-[rgba(0,0,0,0.2)] px-4 py-12 text-center text-[var(--ink-muted)]">
        没有匹配的卡牌
      </p>
    );
  }

  return (
    <div className="card-grid">
      {items.map((item, index) => (
        <CardTile
          key={item.id}
          item={item}
          selected={selectedId === item.id}
          onSelect={onSelect}
          priority={index < 12}
        />
      ))}
    </div>
  );
}
