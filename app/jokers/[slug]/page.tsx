import { notFound } from "next/navigation";
import { CardDetail } from "@/components/CardDetail";
import { getAll, getBySlug } from "@/data/index";

export function generateStaticParams() {
  return getAll("jokers").map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getBySlug("jokers", slug);
  return {
    title: item?.nameZh ?? "小丑牌",
    description: item?.effectZh,
  };
}

export default async function JokerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getBySlug("jokers", slug);
  if (!item) notFound();
  return <CardDetail item={item} backHref="/jokers" backLabel="小丑牌" />;
}
