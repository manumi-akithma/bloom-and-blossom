import { useState, useEffect } from "react";
import type { ReactNode } from "react";

import { CartContext } from "./CartContext";
import { useProducts } from "./ProductContext";
import type { Product } from "./ProductContext";

type SavedItem = {
  productId: number;
  quantity: number;
};

const STORAGE_KEY = "bloom-blossom-cart";

// Load saved cart from localStorage

function loadCart(products: Product[]): SavedItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is SavedItem =>
        item !== null &&
        typeof item === "object" &&
        Number.isInteger(item.productId) &&
        products.some(
          (product) => product.id === item.productId
        ) &&
        Number.isInteger(item.quantity) &&
        item.quantity >= 1 &&
        item.quantity <= 20
    );
  } catch {
    return [];
  }
}

function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const products = useProducts();

  const [cart, setCart] = useState<SavedItem[]>(
    () => loadCart(products)
  );

  // Save cart to localStorage

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(cart)
      );
    } catch {
      // Cart still works if storage is unavailable.
    }
  }, [cart]);

  // Add product to cart

  function addToCart(
    productId: number,
    quantity: number
  ) {
    if (
      !products.some(
        (product) => product.id === productId
      ) ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return;
    }

    setCart((previous) => {
      const existing = previous.find(
        (item) => item.productId === productId
      );

      if (existing) {
        return previous.map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity: Math.min(
                  20,
                  item.quantity + quantity
                ),
              }
            : item
        );
      }

      return [
        ...previous,
        {
          productId,
          quantity: Math.min(20, quantity),
        },
      ];
    });
  }

  // Remove product from cart

  function removeFromCart(productId: number) {
    setCart((previous) =>
      previous.filter(
        (item) => item.productId !== productId
      )
    );
  }

  // Update product quantity

  function updateQuantity(
    productId: number,
    quantity: number
  ) {
    if (!Number.isInteger(quantity)) return;

    setCart((previous) =>
      previous.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity: Math.max(
                1,
                Math.min(20, quantity)
              ),
            }
          : item
      )
    );
  }

  // Clear shopping cart

  function clearCart() {
    setCart([]);
  }

  // Get product data from database products

  const items = cart.flatMap((item) => {
    const product = products.find(
      (p) => p.id === item.productId
    );

    return product
      ? [{ product, quantity: item.quantity }]
      : [];
  });

  // Calculate total cart quantity

  const cartCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate total cart price

  const cartTotal = items.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        cartCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export default CartProvider;