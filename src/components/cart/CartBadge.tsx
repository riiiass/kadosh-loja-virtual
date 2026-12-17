"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "./CartProvider";

export function CartBadge() {
  const { count } = useCart();
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.span key={count} aria-label={`${count} itens no carrinho`}
          initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-ink">
          {count > 99 ? "99+" : count}
        </motion.span>
      )}
    </AnimatePresence>
  );
}
