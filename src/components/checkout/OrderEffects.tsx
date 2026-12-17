"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";

/** Esvazia o carrinho ao voltar do pagamento e atualiza a página enquanto o webhook não confirma. */
export function OrderEffects({ clearCart, poll }: { clearCart: boolean; poll: boolean }) {
  const { clear, ready } = useCart();
  const router = useRouter();
  useEffect(() => { if (ready && clearCart) clear(); }, [ready, clearCart, clear]);
  useEffect(() => {
    if (!poll) return;
    let n = 0;
    const t = setInterval(() => { if (++n > 60) clearInterval(t); else router.refresh(); }, 5000);
    return () => clearInterval(t);
  }, [poll, router]);
  return null;
}
