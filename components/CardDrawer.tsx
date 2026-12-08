"use client";

import { useEffect } from "react";
import type { CatalogItem } from "@/data/schema";
import { CardDetailPanel } from "./CardDetailPanel";

export function CardDrawer({
  item,
  onClose,
}: {
  item: CatalogItem | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) {
      document.body.style.paddingRight = `${scrollbar}px`;
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      window.removeEventListener("keydown", onKey);
    };
  }, [item, onClose]);

  return (
    <div
      className={`drawer-root ${item ? "is-open" : ""}`}
      aria-hidden={!item}
    >
      <button
        type="button"
        className="drawer-backdrop"
        aria-label="关闭详情"
        onClick={onClose}
      />
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label={item ? `${item.nameZh} 详情` : "卡牌详情"}
      >
        <div className="drawer-handle" aria-hidden />
        <div className="drawer-toolbar flex items-center justify-between gap-3 border-b-[3px] border-[#140e12] py-3">
          <p className="min-w-0 truncate font-pixel text-[10px] text-[var(--chip-gold)]">
            CARD INFO
          </p>
          <button
            type="button"
            onClick={onClose}
            className="btn-game btn-ghost shrink-0 text-sm"
          >
            关闭
          </button>
        </div>
        <div className="drawer-body min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain py-4">
          {item && <CardDetailPanel item={item} />}
        </div>
      </aside>
    </div>
  );
}
