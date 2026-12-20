import { useState } from "react";
import type { FormEvent } from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  Flower2,
  Plus,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "./AdminProducts.css";

function AdminAddProduct() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/account" replace />;
  }

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (saving) return;

    const formData = new FormData(e.currentTarget);

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        "/api/admin/products",
        {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: String(formData.get("name") || ""),
            category: String(
              formData.get("category") || ""
            ),
            price: Number(formData.get("price")),
            stock: Number(formData.get("stock")),
            image: String(
              formData.get("image") || ""
            ),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to add product."
        );
      }

      navigate("/admin/products", {
        replace: true,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ap-page">

      <header className="ap-header">

        <Link
          to="/admin/products"
          className="ap-back"
        >
          <ArrowLeft size={18} />
          Back to Products
        </Link>

        <div className="ap-brand">
          <Flower2 size={25} />
          Bloom &amp; Blossom
        </div>

      </header>

      <main className="ap-main">

        <div className="ap-heading">
          <div>
            <h1>Add New Product</h1>
            <p>Add a new flower to your collection.</p>
          </div>
        </div>

        <form
          className="ap-edit-form ap-add-form"
          onSubmit={handleSubmit}
        >

          <h2>Product Information</h2>

          <fieldset disabled={saving}>

            <div className="ap-fields">

              <label>
                Product Name

                <input
                  name="name"
                  type="text"
                  placeholder="Enter flower name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Category

                <select name="category" required>
                  <option value="">Select category</option>
                  <option value="Roses">Roses</option>
                  <option value="Tulips">Tulips</option>
                  <option value="Lilies">Lilies</option>
                  <option value="Mixed">Mixed Blooms</option>
                </select>

              </label>

              <label>
                Price (Rs.)

                <input
                  name="price"
                  type="number"
                  placeholder="4500"
                  min="1"
                  max="10000000"
                  step="1"
                  required
                />
              </label>

              <label>
                Stock Quantity

                <input
                  name="stock"
                  type="number"
                  min="0"
                  max="100000"
                  step="1"
                  placeholder="20"
                  required
                />
              </label>

              <label className="ap-full-field">
                Image File Name

                <input
                  name="image"
                  type="text"
                  placeholder="product-roses.jpg"
                  maxLength={105}
                  required
                />

                <small>
                  Use an existing image from public/images.
                </small>

              </label>

            </div>

            {error && (
              <p className="ap-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="ap-button"
              disabled={saving}
            >
              <Plus size={18} />

              {saving ? "Adding Product..." : "Add Product"}
            </button>

          </fieldset>

        </form>

      </main>
    </div>
  );
}

export default AdminAddProduct;