import { useState } from "react";
import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  Flower2,
  ArrowLeft,
  Search,
  X,
  Heart,
} from "lucide-react";

import "./Shop.css";
import { useProducts } from "../context/ProductContext";
import { useWishlist } from "../context/WishlistContext";

const categories = [
  "All Flowers",
  "Roses",
  "Tulips",
  "Lilies",
  "Mixed",
];

function Shop() {
  const products = useProducts();
    const [searchParams] = useSearchParams();

const focusSearch =
  searchParams.get("focus") === "search";
  const [selectedCategory, setSelectedCategory] =
    useState("All Flowers");

  const [searchTerm, setSearchTerm] = useState("");

  const [sortOption, setSortOption] = useState("default");

  const {
    toggleWishlist,
    isInWishlist,
  } = useWishlist();

  // Product Filtering and Sorting

  const filteredProducts = products
    .filter((product) => {
      const matchesCategory =
        selectedCategory === "All Flowers" ||
        product.category === selectedCategory;

      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortOption === "price-low") {
        return a.price - b.price;
      }

      if (sortOption === "price-high") {
        return b.price - a.price;
      }

      if (sortOption === "name") {
        return a.name.localeCompare(b.name);
      }

      return 0;
    });

  function resetFilters() {
    setSearchTerm("");
    setSelectedCategory("All Flowers");
    setSortOption("default");
  }

  return (
    <div className="shop-page">

      {/* Header */}

      <header className="shop-header">

        <Link to="/" className="shop-back">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="shop-brand">
          <Flower2 size={25} />
          Bloom &amp; Blossom
        </div>

      </header>

      {/* Hero Section */}

      <section className="shop-hero">

        <h1>Find Your Perfect Bloom</h1>

        <p>
          Flowers for every feeling and every occasion.
        </p>

      </section>

      {/* Category Filters */}

      <div className="shop-filters">

        {categories.map((category) => (

          <button
            key={category}
            type="button"
            aria-pressed={selectedCategory === category}
            className={
              selectedCategory === category
                ? "filter-button active"
                : "filter-button"
            }
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>

        ))}

      </div>

      {/* Search and Sorting */}

      <div className="shop-toolbar">

        <div className="shop-search">

          <Search size={20} />

          <input
  type="search"
  placeholder="Search flowers..."
  aria-label="Search flowers"
  autoFocus={focusSearch}
  value={searchTerm}
  onChange={(e) =>
    setSearchTerm(e.target.value)
  }
/>

          {searchTerm && (
            <button
              type="button"
              className="clear-search"
              aria-label="Clear search"
              onClick={() => setSearchTerm("")}
            >
              <X size={18} />
            </button>
          )}

        </div>

        <div className="shop-sort">

          <label htmlFor="sort-products">
            Sort by:
          </label>

          <select
            id="sort-products"
            value={sortOption}
            onChange={(e) =>
              setSortOption(e.target.value)
            }
          >

            <option value="default">
              Featured
            </option>

            <option value="price-low">
              Price: Low to High
            </option>

            <option value="price-high">
              Price: High to Low
            </option>

            <option value="name">
              Name: A to Z
            </option>

          </select>

        </div>

      </div>

      {/* Product Count */}

      <div
        className="shop-results"
        aria-live="polite"
      >
        {filteredProducts.length}{" "}
        {filteredProducts.length === 1
          ? "product"
          : "products"}
      </div>

      {/* Empty State */}

      {filteredProducts.length === 0 ? (

        <div className="shop-empty">

          <Flower2 size={45} />

          <h2>No blooms found</h2>

          <p>
            Try another search or explore our flower
            collections.
          </p>

          <button
            type="button"
            onClick={resetFilters}
          >
            View All Flowers
          </button>

        </div>

      ) : (

        /* Product Grid */

        <div className="shop-grid">

          {filteredProducts.map((product) => (

            <article
              className="shop-card"
              key={product.id}
            >

              {/* Wishlist Heart Button */}

              <button
                type="button"
                className={`shop-wishlist-button ${
                  isInWishlist(product.id) ? "saved" : ""
                }`}
                aria-label={
                  isInWishlist(product.id)
                    ? `Remove ${product.name} from wishlist`
                    : `Save ${product.name} to wishlist`
                }
                aria-pressed={
                  isInWishlist(product.id)
                }
                onClick={() =>
                  toggleWishlist(product.id)
                }
              >

                <Heart
                  size={21}
                  fill={
                    isInWishlist(product.id)
                      ? "currentColor"
                      : "none"
                  }
                />

              </button>

              {/* Product Details Link */}

              <Link
                to={`/shop/${product.id}`}
                className="shop-product-link"
              >

                <img
                  src={`${import.meta.env.BASE_URL}images/${product.image}`}
                  alt={product.name}
                  loading="lazy"
                />

                <div className="shop-card-info">

                  <span>{product.category}</span>

                  <h3>{product.name}</h3>

                  <p>
                    Rs.{" "}
                    {product.price.toLocaleString("en-LK")}
                  </p>

                </div>

              </Link>

            </article>

          ))}

        </div>

      )}

    </div>
  );
}

export default Shop;