import { createContext, useContext } from "react";

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  stock: number;
}

export const ProductContext =
  createContext<Product[] | null>(null);

export function useProducts() {
  const context = useContext(ProductContext);

  if (context === null) {
    throw new Error(
      "useProducts must be used inside ProductProvider"
    );
  }

  return context;
}