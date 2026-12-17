import { TopBar } from "@/components/layout/TopBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartProvider } from "@/components/cart/CartProvider";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { MiniCart } from "@/components/cart/MiniCart";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <TopBar /><Header /><main>{children}</main><Footer />
      <MiniCart />
      <ScrollProgress />
    </CartProvider>
  );
}
