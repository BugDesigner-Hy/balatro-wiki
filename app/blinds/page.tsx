import { CatalogPage } from "@/components/CatalogPage";
import { getAll } from "@/data/index";

export const metadata = { title: "盲注" };

export default function Page() {
  const items = getAll("blinds");
  const types = [...new Set(items.map((i) => i.typeZh || i.type || "").filter(Boolean))];
  return (
    <CatalogPage
      title="盲注"
      description="普通盲注、Boss 盲注与决战 Boss。"
      items={items}
      types={types}
    />
  );
}
