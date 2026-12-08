import { notFound } from "next/navigation";
import { CardDetail } from "@/components/CardDetail";
import { getAll, getBySlug } from "@/data/index";

export function generateStaticParams() {
  return getAll("spectrals").map((item) => ({ slug: item.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getBySlug("spectrals", slug);
  if (!item) notFound();
  return <CardDetail item={item} backHref="/spectrals" backLabel="幻灵牌" />;
}
