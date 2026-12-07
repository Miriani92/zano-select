import { Image } from 'expo-image';
import { createContext, useContext, useEffect, type ReactNode } from 'react';

import { useCartState } from '@/features/cart/presentation/hooks/use-cart';

type Cart = ReturnType<typeof useCartState> & { itemCount: number };

const CartContext = createContext<Cart | null>(null);

// One cart subscription for the whole app, shared through context.
export function CartProvider({ children }: { children: ReactNode }) {
  const cart = useCartState();

  // Warms the thumbnails so the Cart tab opens without blank photos.
  useEffect(() => {
    const photos = cart.lines.flatMap((line) =>
      line.product.imageUrls.slice(0, 1),
    );
    if (photos.length > 0) void Image.prefetch(photos);
  });

  const value = { ...cart, itemCount: cart.summary.itemCount };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return cart;
}
