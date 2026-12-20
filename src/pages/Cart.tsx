import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import "./Cart.css";

function Cart() {
  const {
    items,
    cartCount,
    cartTotal,
    removeFromCart,
    updateQuantity,
  } = useCart();

  return (
    <div className="cart-page">

      <Link to="/shop" className="cart-back">
        <ArrowLeft size={18} />
        Back to Shop
      </Link>

      <div className="cart-heading">

        <ShoppingBag size={35} />

        <h1>Your Shopping Bag</h1>

        <p>{cartCount} items in your bag</p>

      </div>

      {items.length === 0 ? (

        <div className="cart-empty">

          <ShoppingBag size={65} />

          <h2>Your bag is empty</h2>

          <p>
            Discover beautiful blooms in our collection.
          </p>

          <Link to="/shop">
            Explore Flowers
          </Link>

        </div>

      ) : (

        <div className="cart-layout">

          <div className="cart-items">

            {items.map(({ product, quantity }) => (

              <article
                className="cart-item"
                key={product.id}
              >

                <img
                  src={`${import.meta.env.BASE_URL}images/${product.image}`}
                  alt={product.name}
                />

                <div className="cart-item-info">

                  <Link to={`/shop/${product.id}`}>
                    <h3>{product.name}</h3>
                  </Link>

                  <p className="cart-item-price">
                    Rs.{" "}
                    {product.price.toLocaleString("en-LK")}
                  </p>

                  <div className="cart-quantity">

                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                      onClick={() =>
                        updateQuantity(
                          product.id,
                          quantity - 1
                        )
                      }
                    >
                      <Minus size={16} />
                    </button>

                    <span>{quantity}</span>

                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={quantity >= 20}
                      onClick={() =>
                        updateQuantity(
                          product.id,
                          quantity + 1
                        )
                      }
                    >
                      <Plus size={16} />
                    </button>

                  </div>

                </div>

                <div className="cart-item-total">

                  <button
                    type="button"
                    className="remove-item"
                    aria-label={`Remove ${product.name}`}
                    onClick={() =>
                      removeFromCart(product.id)
                    }
                  >
                    <Trash2 size={20} />
                  </button>

                  <strong>
                    Rs.{" "}
                    {(product.price * quantity)
                      .toLocaleString("en-LK")}
                  </strong>

                </div>

              </article>

            ))}

          </div>

          <aside className="cart-summary">

            <h2>Order Summary</h2>

            <div className="summary-row">

              <span>Subtotal</span>

              <strong>
                Rs. {cartTotal.toLocaleString("en-LK")}
              </strong>

            </div>

            <p className="cart-note">
              Delivery charges will be calculated at checkout.
            </p>
            <Link
  to="/checkout"
  className="cart-checkout"
>
  Proceed to Checkout
</Link>

            <Link
              to="/shop"
              className="cart-continue"
            >
              Continue Shopping
            </Link>

          </aside>

        </div>

      )}

    </div>
  );
}

export default Cart;