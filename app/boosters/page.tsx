import { CatalogPage } from "@/components/CatalogPage";
import { getAll } from "@/data/index";

export const metadata = { title: "补充包" };

export default function Page() {
  const items = getAll("boosters");
  const types = [...new Set(items.map((i) => i.kind || "").filter(Boolean))];
  return (
    <CatalogPage
      title="补充包"
      description="商店中的奥秘、天体、幻灵、标准与小丑补充包。"
      items={items}
      types={types}
    />
  );
}
