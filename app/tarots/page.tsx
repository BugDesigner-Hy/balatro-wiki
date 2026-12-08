import { CatalogPage } from "@/components/CatalogPage";
import { getAll } from "@/data/index";

export const metadata = { title: "塔罗牌" };

export default function Page() {
  return (
    <CatalogPage
      title="塔罗牌"
      description="22 张塔罗牌：改造牌组、增强与转换。"
      items={getAll("tarots")}
    />
  );
}
