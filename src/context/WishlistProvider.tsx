import { useState, useEffect } from "react";
import type { ReactNode } from "react";

import { WishlistContext } from "./WishlistContext";
import { products } from "../data/products";

const STORAGE_KEY = "bloom-blossom-wishlist";

function loadWishlist(): number[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (id): id is number =>
        typeof id === "number" &&
        products.some((product) => product.id === id)
    );
  } catch {
    return [];
  }
}

function WishlistProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [wishlist, setWishlist] =
    useState<number[]>(loadWishlist);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(wishlist)
      );
    } catch {
      // Wishlist works in memory if storage is unavailable.
    }
  }, [wishlist]);

  function toggleWishlist(productId: number) {
    if (
      !products.some((product) => product.id === productId)
    ) {
      return;
    }

    setWishlist((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId]
    );
  }

  function removeFromWishlist(productId: number) {
    setWishlist((previous) =>
      previous.filter((id) => id !== productId)
    );
  }

  function isInWishlist(productId: number) {
    return wishlist.includes(productId);
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        removeFromWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export default WishlistProvider;