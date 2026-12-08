import { CatalogPage } from "@/components/CatalogPage";
import { getAll } from "@/data/index";

export const metadata = { title: "标签" };

export default function Page() {
  return (
    <CatalogPage
      title="标签"
      description="跳过盲注可获得的奖励标签。"
      items={getAll("tags")}
    />
  );
}
