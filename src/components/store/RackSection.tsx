import { getRackProducts } from "@/modules/products/queries";
import { getSettings, lowStockThreshold } from "@/modules/settings/service";
import { ProductRack } from "./ProductRack";

export async function RackSection() {
  const items = await getRackProducts(10, lowStockThreshold(await getSettings()));
  return <ProductRack items={items} />;
}
