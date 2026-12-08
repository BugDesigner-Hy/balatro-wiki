"use client";

import { useCallback, useMemo, useState } from "react";
import type { CatalogItem, Rarity } from "@/data/schema";
import { CardDrawer } from "./CardDrawer";
import { CardGrid } from "./CardGrid";

const RARITIES: { value: Rarity | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "common", label: "普通" },
  { value: "uncommon", label: "罕见" },
  { value: "rare", label: "稀有" },
  { value: "legendary", label: "传奇" },
];

export function FilterBar({
  items,
  enableRarity = false,
  types = [],
}: {
  items: CatalogItem[];
  enableRarity?: boolean;
  types?: string[];
}) {
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState<Rarity | "all">("all");
  const [type, setType] = useState("all");
  const [selected, setSelected] = useState<CatalogItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (enableRarity && rarity !== "all" && item.rarity !== rarity) return false;
      if (type !== "all" && item.type !== type && item.kind !== type && item.typeZh !== type)
        return false;
      if (!q) return true;
      const hay = `${item.nameZh} ${item.nameEn} ${item.effectZh}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, query, rarity, type, enableRarity]);

  const onClose = useCallback(() => setSelected(null), []);

  return (
    <div className="space-y-5">
      <div className="game-panel flex flex-col gap-3 p-3 sm:p-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="在本页筛选名称或效果…"
          className="w-full border-[3px] border-[#140e12] bg-[rgba(0,0,0,0.4)] px-3.5 py-2.5 text-sm outline-none placeholder:text-[var(--ink-muted)] focus:shadow-[0_0_0_2px_rgba(253,202,64,0.35)]"
        />
        {enableRarity && (
          <div className="filter-scroll sm:flex sm:flex-wrap sm:overflow-visible">
            {RARITIES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRarity(r.value)}
                className={`nav-pill ${
                  rarity === r.value ? "brightness-125 ring-2 ring-[var(--chip-gold)]" : ""
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
        {types.length > 0 && (
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full border-[3px] border-[#140e12] bg-[rgba(0,0,0,0.4)] px-3 py-2.5 text-sm sm:w-auto"
          >
            <option value="all">全部类型</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        )}
      </div>
      <p className="flex flex-wrap items-center gap-2 text-sm text-[var(--ink-muted)]">
        <span className="stat-chip money">{filtered.length}</span>
        <span className="sm:hidden">项 · 点选查看</span>
        <span className="hidden sm:inline">项 · 点击卡牌弹出详情</span>
      </p>
      <CardGrid
        items={filtered}
        selectedId={selected?.id}
        onSelect={setSelected}
      />
      <CardDrawer item={selected} onClose={onClose} />
    </div>
  );
}
