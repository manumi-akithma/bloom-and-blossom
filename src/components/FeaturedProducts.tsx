import {
  Heart,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import { useProducts } from "../context/ProductContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

import "./FeaturedProducts.css";

// Product Badges

const badges: Record<number, string> = {
  1: "Bestseller",
  2: "New Arrival",
  4: "Signature",
};

function FeaturedProducts() {
  const products = useProducts();

  const featuredProducts = products.filter(
    (product) => [1, 2, 3, 4].includes(product.id)
  );

  const { addToCart } = useCart();

  const {
    toggleWishlist,
    isInWishlist,
  } = useWishlist();

  const navigate = useNavigate();

  return (
    <section className="featured-products" id="shop">

      {/* Section Heading */}

      <div className="featured-heading">

        <span className="featured-label">
          ✧ HANDPICKED WITH LOVE ✧
        </span>

        <h2>Our <em>Bestsellers</em></h2>

        <p>
          A little beauty for every beautiful moment.
        </p>

      </div>

      {/* Featured Product Grid */}

      <div className="featured-grid">

        {featuredProducts.map((product) => (

          <article
            className="product-card"
            key={product.id}
          >

            <div className="product-image">

              {/* Product Details Link */}

              <Link
                to={`/shop/${product.id}`}
                className="featured-product-link"
                aria-label={`View ${product.name}`}
              >

                <img
                  src={`${import.meta.env.BASE_URL}images/${product.image}`}
                  alt={product.name}
                  loading="lazy"
                />

              </Link>

              {/* Product Badge */}

              {badges[product.id] && (

                <span className="product-badge">
                  {badges[product.id]}
                </span>

              )}

              {/* Wishlist Button */}

              <button
                type="button"
                className={`product-favorite ${
                  isInWishlist(product.id)
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  toggleWishlist(product.id)
                }
                aria-label={
                  isInWishlist(product.id)
                    ? `Remove ${product.name} from wishlist`
                    : `Save ${product.name} to wishlist`
                }
                aria-pressed={
                  isInWishlist(product.id)
                }
              >

                <Heart
                  size={19}
                  fill={
                    isInWishlist(product.id)
                      ? "currentColor"
                      : "none"
                  }
                />

              </button>

            </div>

            {/* Product Information */}

            <div className="product-info">

              <span className="product-category">
                {product.category === "Mixed"
                  ? "Mixed Blooms"
                  : product.category}
              </span>

              <h3>{product.name}</h3>

              <p className="product-price">
                Rs.{" "}
                {product.price.toLocaleString("en-LK")}
              </p>

              {/* Add to Cart Button */}

              <button
                type="button"
                className="product-cart-btn"
                onClick={() => {
                  addToCart(product.id, 1);
                  navigate("/cart");
                }}
              >

                <ShoppingBag size={17} />

                Add to Bag

                <ArrowUpRight size={16} />

              </button>

            </div>

          </article>

        ))}

      </div>

    </section>
  );
}

export default FeaturedProducts;