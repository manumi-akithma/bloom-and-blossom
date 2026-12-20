import { useState } from "react";
import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";
import {
  ArrowLeft,
  Flower2,
  Plus,
  Minus,
} from "lucide-react";

import { useProducts } from "../context/ProductContext";
import "./ProductDetails.css";
import { useCart } from "../context/CartContext";

const descriptions: Record<string, string> = {
  Roses:
    "An elegant rose arrangement for expressing love, appreciation and celebrating meaningful moments.",

  Tulips:
    "A graceful tulip arrangement bringing simplicity, charm and natural beauty to any occasion.",

  Lilies:
    "A refined lily arrangement that brings elegance and beauty to special celebrations.",

  Mixed:
    "A thoughtfully composed selection of colorful flowers and greenery, perfect for unforgettable moments.",
};

function ProductDetails() {
  const products = useProducts();
  const { id } = useParams<{ id: string }>();

  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

const navigate = useNavigate();

  const product = products.find(
    (item) => item.id === Number(id)
  );

  if (!product) {
    return (
      <div className="product-not-found">

        <Flower2 size={50} />

        <h1>Bloom not found</h1>

        <p>
          This product could not be found.
        </p>

        <Link to="/shop">
          Back to Shop
        </Link>

      </div>
    );
  }

  const totalPrice = product.price * quantity;

  return (
    <div className="product-details-page">

      {/* Header */}

      <header className="product-details-header">

        <Link
          to="/shop"
          className="product-back-link"
        >
          <ArrowLeft size={19} />
          Back to Shop
        </Link>

        <div className="product-brand">
          <Flower2 size={25} />
          Bloom &amp; Blossom
        </div>

      </header>

      {/* Product Details */}

      <div className="product-details-container">

        <div className="product-image-section">

          <img
            src={`${import.meta.env.BASE_URL}images/${product.image}`}
            alt={product.name}
          />

        </div>

        <div className="product-information">

          <span className="product-category">
            {product.category} Collection
          </span>

          <h1>{product.name}</h1>

          <p className="product-price">
            Rs. {product.price.toLocaleString("en-LK")}
          </p>

          <div className="product-description">
            <p>
              {descriptions[product.category]}
            </p>
          </div>

          {/* Quantity Selector */}

          <div className="product-quantity">

            <h3>Quantity</h3>

            <div className="quantity-control">

              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() =>
                  setQuantity((previous) =>
                    Math.max(1, previous - 1)
                  )
                }
              >
                <Minus size={18} />
              </button>

              <span aria-live="polite">
                {quantity}
              </span>

              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= 20}
                onClick={() =>
                  setQuantity((previous) =>
                    Math.min(20, previous + 1)
                  )
                }
              >
                <Plus size={18} />
              </button>

            </div>

          </div>

          {/* Total Price */}

          <div className="product-total">

            <span>Total Price</span>

            <strong>
              Rs. {totalPrice.toLocaleString("en-LK")}
            </strong>

          </div>

          <button
  type="button"
  className="continue-shopping"
  onClick={() => {
    addToCart(product.id, quantity);
    navigate("/cart");
  }}
>
  Add to Cart
</button>

        </div>

      </div>

    </div>
  );
}

export default ProductDetails;