import { CatalogPage } from "@/components/CatalogPage";
import { getAll } from "@/data/index";

export const metadata = { title: "增强 / 版本 / 蜡封" };

export default function Page() {
  const items = [
    ...getAll("enhancements"),
    ...getAll("editions"),
    ...getAll("seals"),
  ];
  const types = ["enhancement", "edition", "seal"];
  return (
    <CatalogPage
      title="增强 / 版本 / 蜡封"
      description="游戏牌增强、版本与蜡封修正一览。"
      items={items}
      types={types}
    />
  );
}
