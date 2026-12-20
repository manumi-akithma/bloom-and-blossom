import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { ProductContext } from "./ProductContext";
import type { Product } from "./ProductContext";

const API_URL = "/api";

function ProductProvider({
  children,
}: {
  children: ReactNode;
}) {

  const [products, setProducts] =
    useState<Product[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {

    const controller = new AbortController();

    async function fetchProducts() {

      try {

        const response = await fetch(
          `${API_URL}/products`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            "Failed to load products"
          );
        }

        const data: Product[] =
          await response.json();

        if (!Array.isArray(data)) {
          throw new Error(
            "Invalid product data"
          );
        }

        setProducts(data);

      } catch {

        if (!controller.signal.aborted) {

          setError(
            "Unable to load our flower collection."
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    }

    void fetchProducts();

    return () => controller.abort();

  }, []);

  if (loading || error) {

    return (
      <div className="product-loading-screen">

        <h1>Bloom &amp; Blossom</h1>

        <p>
          {loading
            ? "Preparing your beautiful blooms..."
            : error}
        </p>

        {error && (

          <button
            type="button"
            onClick={() =>
              window.location.reload()
            }
          >
            Try Again
          </button>

        )}

      </div>
    );

  }

  return (
    <ProductContext.Provider value={products}>
      {children}
    </ProductContext.Provider>
  );

}

export default ProductProvider;