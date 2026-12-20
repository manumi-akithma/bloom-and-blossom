import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { Link, Navigate } from "react-router-dom";

import {
  ArrowLeft,
  Flower2,
  Pencil,
  RefreshCw,
  Package,
  CheckCircle,
  X,
  Archive,
  RotateCcw,
  Plus,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "./AdminProducts.css";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  stock: number;
  active?: boolean;
};

function ProductManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [refresh, setRefresh] = useState(0);

  const [editing, setEditing] = useState<Product | null>(null);
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        const response = await fetch("/api/admin/products", {
          credentials: "same-origin",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? "Your session has expired. Please sign in again."
              : "Unable to load products."
          );
        }

        const data: Product[] = await response.json();

        setProducts(data);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => controller.abort();
  }, [refresh]);

  function startEdit(product: Product) {
    setEditing(product);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setError("");
    setSuccess("");
  }

  function refreshProducts() {
    setEditing(null);
    setError("");
    setSuccess("");
    setLoading(true);
    setRefresh((previous) => previous + 1);
  }

  async function saveProduct(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!editing || saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/admin/products/${editing.id}`,
        {
          method: "PATCH",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            price: Number(price),
            stock: Number(stock),
            expectedStock: editing.stock,
            expectedPrice: editing.price,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update product."
        );
      }

      setProducts((previous) =>
        previous.map((product) =>
          product.id === editing.id
            ? data.product
            : product
        )
      );

      setSuccess("Product updated successfully!");
      setEditing(null);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update product."
      );
    } finally {
      setSaving(false);
    }
  }

  // Archive or Restore Product

  async function toggleProductStatus(product: Product) {

    if (saving) return;

    const nextActive = product.active === false;

    const confirmed = window.confirm(
      nextActive
        ? `Restore ${product.name} to the shop?`
        : `Archive ${product.name}? It will be hidden from the shop.`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setSuccess("");
    setEditing(null);

    try {
      const response = await fetch(
        `/api/admin/products/${product.id}/active`,
        {
          method: "PATCH",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            active: nextActive,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update product status."
        );
      }

      setProducts((previous) =>
        previous.map((item) =>
          item.id === product.id
            ? data.product
            : item
        )
      );

      setSuccess(data.message);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update product status."
      );
    } finally {
      setSaving(false);
    }
  }

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeProducts = products.filter(
    (product) => product.active !== false
  ).length;

  const archivedProducts = products.filter(
    (product) => product.active === false
  ).length;

  const lowStock = products.filter(
    (product) =>
      product.active !== false &&
      product.stock <= 5
  ).length;

  return (
    <div className="ap-page">

      <header className="ap-header">

        <Link to="/admin" className="ap-back">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="ap-brand">
          <Flower2 size={25} />
          Bloom &amp; Blossom
        </div>

      </header>

      <main className="ap-main">

        <div className="ap-heading">

          <div>
            <h1>Product Management</h1>
            <p>Manage your flower collection and inventory.</p>
          </div>

          <button
            className="ap-refresh"
            onClick={refreshProducts}
            disabled={loading || saving}
          >
            <RefreshCw size={18} />
            Refresh
          </button>

        </div>

        <div className="ap-stats">

          <div className="ap-stat">
            <Flower2 size={26} />
            <span>Total Products</span>
            <strong>{products.length}</strong>
          </div>

          <div className="ap-stat">
            <CheckCircle size={26} />
            <span>Active Products</span>
            <strong>{activeProducts}</strong>
          </div>

          <div className="ap-stat">
            <Archive size={26} />
            <span>Archived Products</span>
            <strong>{archivedProducts}</strong>
          </div>

          <div className="ap-stat">
            <Package size={26} />
            <span>Low Stock Products</span>
            <strong>{lowStock}</strong>
          </div>

        </div>

        {error && (
          <p className="ap-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="ap-success" role="status">
            <CheckCircle size={18} />
            {success}
          </p>
        )}

        {editing && (

          <form
            className="ap-edit-form"
            onSubmit={saveProduct}
          >

            <div className="ap-edit-heading">

              <h2>Edit {editing.name}</h2>

              <button
                type="button"
                onClick={() => setEditing(null)}
                disabled={saving}
                aria-label="Cancel editing"
              >
                <X size={22} />
              </button>

            </div>

            <div className="ap-fields">

              <label>
                Price (Rs.)

                <input
                  type="number"
                  min="1"
                  max="10000000"
                  step="1"
                  value={price}
                  onChange={(e) =>
                    setPrice(e.target.value)
                  }
                  disabled={saving}
                  required
                />

              </label>

              <label>
                Stock Quantity

                <input
                  type="number"
                  min="0"
                  max="100000"
                  step="1"
                  value={stock}
                  onChange={(e) =>
                    setStock(e.target.value)
                  }
                  disabled={saving}
                  required
                />

              </label>

            </div>

            <button
              type="submit"
              className="ap-button"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>

          </form>

        )}

        <div className="ap-table-container">

          <div className="ap-toolbar">

            <h2>All Products</h2>

            <input
              type="search"
              placeholder="Search flowers..."
              aria-label="Search flowers"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            <Link
              to="/admin/products/new"
              className="ap-button"
            >
              <Plus size={18} />
              Add Product
            </Link>

          </div>

          {loading ? (

            <p className="ap-message">
              Loading products...
            </p>

          ) : (

            <div className="ap-table-scroll">

              <table className="ap-table">

                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredProducts.map((product) => (

                    <tr key={product.id}>

                      <td>
                        <div className="ap-product">

                          <img
                            src={`${import.meta.env.BASE_URL}images/${product.image}`}
                            alt={product.name}
                          />

                          <strong>
                            {product.name}
                          </strong>

                        </div>
                      </td>

                      <td>{product.category}</td>

                      <td>
                        Rs. {product.price.toLocaleString("en-LK")}
                      </td>

                      <td>{product.stock}</td>

                      <td>

                        <span
                          className={`ap-status ${
                            product.active === false
                              ? "archived"
                              : product.stock === 0
                                ? "out"
                                : product.stock <= 5
                                  ? "low"
                                  : "available"
                          }`}
                        >

                          {product.active === false
                            ? "Archived"
                            : product.stock === 0
                              ? "Out of Stock"
                              : product.stock <= 5
                                ? "Low Stock"
                                : "In Stock"}

                        </span>

                      </td>

                      <td>

                        <div className="ap-actions">

                          <button
                            className="ap-edit-button"
                            onClick={() => startEdit(product)}
                            disabled={saving}
                          >
                            <Pencil size={15} />
                            Edit
                          </button>

                          <button
                            className={`ap-archive-button ${
                              product.active === false
                                ? "restore"
                                : ""
                            }`}
                            onClick={() =>
                              toggleProductStatus(product)
                            }
                            disabled={saving}
                          >

                            {product.active === false ? (
                              <>
                                <RotateCcw size={15} />
                                Restore
                              </>
                            ) : (
                              <>
                                <Archive size={15} />
                                Archive
                              </>
                            )}

                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={6} className="ap-message">
                        No products found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </main>

    </div>
  );
}

function AdminProducts() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/account" replace />;
  }

  return <ProductManagement key={user.id} />;
}

export default AdminProducts;