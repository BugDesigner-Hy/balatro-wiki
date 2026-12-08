"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { searchAll } from "@/data/index";
import { SearchBox } from "./SearchBox";
import { SearchResults } from "./SearchResults";

function SearchPageInner() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const results = useMemo(() => (q ? searchAll(q) : []), [q]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <p className="font-pixel text-[10px] text-[var(--chip-red)]">FIND A CARD</p>
      <h1 className="balatro-title mt-2 text-4xl">搜索</h1>
      <div className="mt-6 max-w-2xl">
        <SearchBox initialQuery={q} large />
      </div>
      <p className="mt-4 text-sm text-[var(--ink-muted)]">
        {q ? `“${q}” 的结果：${results.length} 条 · 点击卡片查看详情` : "输入关键词开始搜索"}
      </p>
      <div className="mt-6">
        <SearchResults items={results} />
      </div>
    </div>
  );
}

export function SearchPageClient() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8">
          <p className="font-pixel text-[10px] text-[var(--chip-red)]">FIND A CARD</p>
          <h1 className="balatro-title mt-2 text-4xl">搜索</h1>
          <p className="mt-6 text-sm text-[var(--ink-muted)]">加载中…</p>
        </div>
      }
    >
      <SearchPageInner />
    </Suspense>
  );
}
