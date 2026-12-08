import { notFound } from "next/navigation";
import { CardDetail } from "@/components/CardDetail";
import { getAll, getBySlug } from "@/data/index";

export function generateStaticParams() {
  return getAll("blinds").map((item) => ({ slug: item.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getBySlug("blinds", slug);
  if (!item) notFound();
  return <CardDetail item={item} backHref="/blinds" backLabel="盲注" />;
}
