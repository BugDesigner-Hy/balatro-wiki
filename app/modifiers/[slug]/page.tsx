import { notFound } from "next/navigation";
import { CardDetail } from "@/components/CardDetail";
import { getAll, getBySlug } from "@/data/index";

const MOD_CATEGORIES = ["enhancements", "editions", "seals"] as const;

export function generateStaticParams() {
  return MOD_CATEGORIES.flatMap((category) =>
    getAll(category).map((item) => ({ slug: item.slug }))
  );
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item =
    getBySlug("enhancements", slug) ||
    getBySlug("editions", slug) ||
    getBySlug("seals", slug);
  if (!item) notFound();
  return <CardDetail item={item} backHref="/modifiers" backLabel="修正" />;
}
