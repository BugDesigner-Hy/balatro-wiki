import Link from "next/link";
import type { CatalogItem } from "@/data/schema";
import { CardDetailPanel } from "./CardDetailPanel";

export function CardDetail({
  item,
  backHref,
  backLabel,
}: {
  item: CatalogItem;
  backHref: string;
  backLabel: string;
}) {
  return (
    <article className="rise-in mx-auto max-w-xl px-4 py-8">
      <Link
        href={backHref}
        className="text-sm text-[var(--ink-muted)] hover:text-[var(--chip-cream)]"
      >
        ← 返回{backLabel}
      </Link>
      <div className="panel mt-4 rounded-2xl p-5 sm:p-6">
        <CardDetailPanel item={item} />
      </div>
    </article>
  );
}
