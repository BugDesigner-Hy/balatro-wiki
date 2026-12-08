import { CatalogPage } from "@/components/CatalogPage";
import { getAll } from "@/data/index";

export const metadata = { title: "星球牌" };

export default function Page() {
  return (
    <CatalogPage
      title="星球牌"
      description="12 张星球牌，对应各牌型升级。"
      items={getAll("planets")}
    />
  );
}
