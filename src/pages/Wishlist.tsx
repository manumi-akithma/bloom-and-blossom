import { Link } from "react-router-dom";

import {
  Heart,
  ArrowLeft,
  Trash2,
} from "lucide-react";

import { useProducts } from "../context/ProductContext";
import { useWishlist } from "../context/WishlistContext";

import "./Wishlist.css";

function Wishlist() {
  const products = useProducts();
  const {
    wishlist,
    removeFromWishlist,
  } = useWishlist();

  const savedProducts = products.filter(
    (product) => wishlist.includes(product.id)
  );

  return (
    <div className="wishlist-page">

      <Link to="/shop" className="wishlist-back">
        <ArrowLeft size={18} />
        Back to Shop
      </Link>

      <div className="wishlist-heading">

        <Heart size={40} />

        <h1>Your Favourite Blooms</h1>

        <p>
          {savedProducts.length} saved flowers
        </p>

      </div>

      {savedProducts.length === 0 ? (

        <div className="wishlist-empty">

          <Heart size={60} />

          <h2>Your wishlist is empty</h2>

          <p>
            Save the flowers you love and find them here.
          </p>

          <Link to="/shop">
            Explore Flowers
          </Link>

        </div>

      ) : (

        <div className="wishlist-grid">

          {savedProducts.map((product) => (

            <article
              className="wishlist-card"
              key={product.id}
            >

              <Link to={`/shop/${product.id}`}>

                <img
                  src={`${import.meta.env.BASE_URL}images/${product.image}`}
                  alt={product.name}
                  loading="lazy"
                />

              </Link>

              <div className="wishlist-card-info">

                <span>{product.category}</span>

                <h3>{product.name}</h3>

                <p>
                  Rs.{" "}
                  {product.price.toLocaleString("en-LK")}
                </p>

                <Link
                  to={`/shop/${product.id}`}
                  className="wishlist-view"
                >
                  View Product
                </Link>

                <button
                  type="button"
                  className="wishlist-remove"
                  onClick={() =>
                    removeFromWishlist(product.id)
                  }
                >
                  <Trash2 size={16} />
                  Remove
                </button>

              </div>

            </article>

          ))}

        </div>

      )}

    </div>
  );
}

export default Wishlist;