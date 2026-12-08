import Link from "next/link";
import { getGuides } from "@/lib/markdown";

export const metadata = { title: "通关技巧" };

export default async function GuidesPage() {
  const guides = await getGuides();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-4xl text-[var(--chip-gold)]">通关技巧</h1>
      <p className="mt-3 text-[var(--ink-muted)]">
        从开局经济到 Boss 应对，按篇学习再回图鉴查卡。
      </p>
      <div className="mt-8 space-y-4">
        {guides.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="panel card-tilt block rounded-2xl p-5 transition hover:border-[var(--chip-gold)]"
          >
            <h2 className="font-display text-2xl text-[var(--chip-cream)]">{guide.title}</h2>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">{guide.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
