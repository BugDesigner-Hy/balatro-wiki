import { CatalogPage } from "@/components/CatalogPage";
import { getAll } from "@/data/index";

export const metadata = { title: "优惠券" };

export default function Page() {
  return (
    <CatalogPage
      title="优惠券"
      description="32 张优惠券：基础与升级路径。"
      items={getAll("vouchers")}
    />
  );
}
