import { CatalogPage } from "@/components/CatalogPage";
import { getAll } from "@/data/index";

export const metadata = {
  title: "小丑牌",
  description: "全部 150 张小丑牌效果、价格、稀有度与解锁条件。",
};

export default function JokersPage() {
  return (
    <CatalogPage
      title="小丑牌"
      description="全部 150 张小丑牌。可按稀有度筛选，点击查看完整效果与兼容性。"
      items={getAll("jokers")}
      enableRarity
    />
  );
}
