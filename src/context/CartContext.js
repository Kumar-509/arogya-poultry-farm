'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { FARM_INFO, getPackImageUrl, buildWhatsAppUrl } from '@/lib/constants';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem('arogya_cart');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setCart(parsed);
        }
      } catch {
        // Ignore corrupted localStorage
      }
      setHydrated(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('arogya_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart, hydrated]);

  const totalPacks = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  const totalEggs = cart.reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.piece_count || 0),
    0
  );
  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0),
    0
  );

  // Returns false if adding would exceed the 5-pack online limit (triggers bulk popup modal)
  const updatePackQty = useCallback(
    (pack, delta) => {
      const existing = cart.find((i) => i.id === pack.id);
      const currentQty = existing ? existing.qty : 0;
      const nextQty = currentQty + delta;

      if (nextQty < 0) return true;
      if (delta > 0 && totalEggs + delta * Number(pack.piece_count) > FARM_INFO.maxEggsPerOrder) {
        window.open(buildWhatsAppUrl("Hello Arogya Poultry Farm, I would like to order " + (totalEggs + delta * Number(pack.piece_count)) + " eggs."), "_blank", "noopener,noreferrer");
        return false;
      }

      if (nextQty === 0) {
        setCart((prev) => prev.filter((i) => i.id !== pack.id));
      } else if (existing) {
        setCart((prev) =>
          prev.map((i) => (i.id === pack.id ? { ...i, qty: nextQty } : i))
        );
      } else {
        setCart((prev) => [
          ...prev,
          {
            id: pack.id,
            title: pack.title,
            piece_count: Number(pack.piece_count),
            price: Number(pack.price),
            image_url: getPackImageUrl(pack),
            qty: nextQty,
          },
        ]);
      }
      return true;
    },
    [cart, totalEggs]
  );

  const removePack = useCallback((packId) => {
    setCart((prev) => prev.filter((i) => i.id !== packId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    try {
      localStorage.removeItem('arogya_cart');
    } catch {
      // ignore
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        totalPacks,
        totalEggs,
        subtotal,
        hydrated,
        drawerOpen,
        setDrawerOpen,
        updatePackQty,
        removePack,
        clearCart,
        setCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

