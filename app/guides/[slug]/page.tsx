import { notFound } from "next/navigation";
import Link from "next/link";
import { GuideArticle } from "@/components/GuideArticle";
import { getGuide, getGuides } from "@/lib/markdown";

export async function generateStaticParams() {
  const guides = await getGuides();
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = await getGuide(slug);
  return {
    title: guide?.title ?? "技巧",
    description: guide?.description,
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = await getGuide(slug);
  if (!guide) notFound();

  return (
    <div>
      <div className="mx-auto max-w-3xl px-4 pt-8">
        <Link href="/guides" className="text-sm text-[var(--ink-muted)] hover:text-[var(--chip-cream)]">
          ← 返回技巧列表
        </Link>
      </div>
      <GuideArticle
        title={guide.title}
        description={guide.description}
        html={guide.html}
      />
    </div>
  );
}
