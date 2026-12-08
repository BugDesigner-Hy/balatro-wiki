import { CatalogPage } from "@/components/CatalogPage";
import { getAll } from "@/data/index";

export const metadata = { title: "牌组" };

export default function Page() {
  return (
    <CatalogPage
      title="牌组"
      description="15 个可选牌组、效果与解锁条件。"
      items={getAll("decks")}
    />
  );
}
