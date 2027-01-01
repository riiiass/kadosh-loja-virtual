import { TopBar } from "@/components/layout/TopBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartProvider } from "@/components/cart/CartProvider";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { MiniCart } from "@/components/cart/MiniCart";
import { getAdmin } from "@/lib/auth";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin().catch(() => null);
  return (
    <CartProvider>
      <TopBar /><Header isAdmin={!!admin} /><main>{children}</main><Footer />
      <MiniCart />
      <ScrollProgress />
    </CartProvider>
  );
}
