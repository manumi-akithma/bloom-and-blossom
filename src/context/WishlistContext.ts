import { createContext, useContext } from "react";

type WishlistContextType = {
  wishlist: number[];
  toggleWishlist: (productId: number) => void;
  removeFromWishlist: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;
};

export const WishlistContext =
  createContext<WishlistContextType | null>(null);

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}