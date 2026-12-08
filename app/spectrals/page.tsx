import { CatalogPage } from "@/components/CatalogPage";
import { getAll } from "@/data/index";

export const metadata = { title: "幻灵牌" };

export default function Page() {
  return (
    <CatalogPage
      title="幻灵牌"
      description="18 张幻灵牌：高风险特殊效果。"
      items={getAll("spectrals")}
    />
  );
}
