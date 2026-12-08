"use client";

import { useCallback, useState } from "react";
import type { CatalogItem } from "@/data/schema";
import { CardDrawer } from "./CardDrawer";
import { CardGrid } from "./CardGrid";

export function SearchResults({ items }: { items: CatalogItem[] }) {
  const [selected, setSelected] = useState<CatalogItem | null>(null);
  const onClose = useCallback(() => setSelected(null), []);

  return (
    <>
      <CardGrid items={items} selectedId={selected?.id} onSelect={setSelected} />
      <CardDrawer item={selected} onClose={onClose} />
    </>
  );
}
