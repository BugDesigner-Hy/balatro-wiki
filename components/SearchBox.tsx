"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function SearchBox({
  initialQuery = "",
  large = false,
  placeholder = "搜索小丑、塔罗、效果关键词…",
}: {
  initialQuery?: string;
  large?: boolean;
  placeholder?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className={`search-shell ${large ? "px-4 py-3" : "px-3 py-2"}`}>
        <span className="font-pixel hidden text-[9px] text-[var(--chip-gold)] sm:inline">
          FIND
        </span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className={`w-full bg-transparent text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)] ${
            large ? "text-base sm:text-lg" : "text-sm"
          }`}
          aria-label="搜索"
        />
        <button type="submit" className="btn-game btn-mult shrink-0 text-sm">
          搜索
        </button>
      </div>
    </form>
  );
}
