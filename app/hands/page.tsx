import { CatalogPage } from "@/components/CatalogPage";
import { getAll } from "@/data/index";

export const metadata = { title: "牌型" };

export default function Page() {
  return (
    <CatalogPage
      title="牌型"
      description="基础与特殊牌型说明。"
      items={getAll("hands")}
    />
  );
}
