import { useState } from "react";
import type { FormEvent } from "react";

import { Link } from "react-router-dom";

import {
  ArrowLeft,
  Flower2,
  Banknote,
  ShoppingBag,
  CheckCircle,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

import "./Checkout.css";

type OrderResult = {
  orderId: string;
  total: number;
  status: string;
};

type OrderRequest = {
  requestId: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
  paymentMethod: string;
  items: {
    productId: number;
    quantity: number;
  }[];
};

function Checkout() {

  const {
    items,
    cartCount,
    cartTotal,
    clearCart,
  } = useCart();

  const { user } = useAuth();

  const [order, setOrder] =
    useState<OrderResult | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [pending, setPending] =
    useState<OrderRequest | null>(null);

  const locked = loading || pending !== null;

  // Place Order

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {

    e.preventDefault();

    if (!user || loading || items.length === 0) {
      return;
    }

    setError("");

    const formData = new FormData(
      e.currentTarget
    );

    const orderData: OrderRequest = pending || {

      requestId: crypto.randomUUID(),

      fullName: String(
        formData.get("fullName") || ""
      ).trim(),

      email: String(
        formData.get("email") || ""
      ).trim(),

      phone: String(
        formData.get("phone") || ""
      ).trim(),

      address: String(
        formData.get("address") || ""
      ).trim(),

      city: String(
        formData.get("city") || ""
      ).trim(),

      notes: String(
        formData.get("notes") || ""
      ).trim(),

      paymentMethod: "cash-on-delivery",

      items: items.map(
        ({ product, quantity }) => ({
          productId: product.id,
          quantity,
        })
      ),
    };

    setPending(orderData);
    setLoading(true);

    try {

      const response = await fetch(
        "/api/orders",
        {
          method: "POST",

          credentials: "same-origin",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(orderData),
        }
      );

      const data = await response.json()
        .catch(() => null);

      if (!response.ok) {

        if (
          !pending &&
          response.status >= 400 &&
          response.status < 500 &&
          response.status !== 408
        ) {
          setPending(null);
        }

        throw new Error(
          data?.message ||
          "Unable to place your order."
        );

      }

      if (
        !data ||
        typeof data.orderId !== "string" ||
        typeof data.total !== "number" ||
        typeof data.status !== "string"
      ) {
        throw new Error(
          "Unable to confirm order. Please retry."
        );
      }

      setOrder({
        orderId: data.orderId,
        total: data.total,
        status: data.status,
      });

      setPending(null);

      clearCart();

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

    } finally {

      setLoading(false);

    }
  }

  // Order Confirmation

  if (order) {

    return (
      <div className="checkout-empty">

        <CheckCircle
          size={65}
          color="#597B61"
        />

        <h1>Thank You for Your Order!</h1>

        <p>
          Your order has been placed successfully.
        </p>

        <p>
          <strong>Order ID:</strong>{" "}
          {order.orderId}
        </p>

        <p>
          <strong>Total:</strong> Rs.{" "}
          {order.total.toLocaleString("en-LK")}
        </p>

        <p>
          <strong>Order Status:</strong>{" "}
          {order.status}
        </p>

        <p>
          Payment Method: Cash on Delivery
        </p>

        <p>
          Portfolio demo. No payment collected.
        </p>

        <Link
          to="/shop"
          className="checkout-button"
        >
          Continue Shopping
        </Link>
        <Link to="/my-orders">
  View My Orders
</Link>

      </div>
    );

  }

  // Empty Shopping Bag

  if (items.length === 0) {

    return (
      <div className="checkout-empty">

        <ShoppingBag size={55} />

        <h1>Your shopping bag is empty</h1>

        <p>
          Add your favourite flowers before checkout.
        </p>

        <Link
          to="/shop"
          className="checkout-button"
        >
          Explore Flowers
        </Link>

      </div>
    );

  }

  // Login Required

  if (!user) {

    return (
      <div className="checkout-empty">

        <Flower2 size={55} />

        <h1>Please Sign In</h1>

        <p>
          Sign in to your account to complete your order.
        </p>

        <Link
          to="/login"
          className="checkout-button"
        >
          Sign In
        </Link>

        <Link to="/cart">
          Back to Shopping Bag
        </Link>

      </div>
    );

  }

  return (

    <div className="checkout-page">

      {/* Header */}

      <header className="checkout-header">

        <Link to="/cart" className="checkout-back">
          <ArrowLeft size={18} />
          Back to Shopping Bag
        </Link>

        <div className="checkout-brand">

          <Flower2 size={25} />

          Bloom &amp; Blossom

        </div>

      </header>

      {/* Heading */}

      <section className="checkout-heading">

        <h1>Complete Your Order</h1>

        <p>
          Beautiful blooms for beautiful moments.
        </p>

      </section>

      <form
        className="checkout-container"
        onSubmit={handleSubmit}
        onChange={() => setError("")}
      >

        {/* Delivery Details */}

        <div className="checkout-form">

          <h2>Delivery Details</h2>

          <div className="checkout-field">

            <label htmlFor="full-name">
              Full Name
            </label>

            <input
              id="full-name"
              name="fullName"
              type="text"
              placeholder="Enter your full name"
              autoComplete="name"
              defaultValue={user.name}
              maxLength={100}
              disabled={locked}
              required
            />

          </div>

          <div className="checkout-field">

            <label htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email address"
              autoComplete="email"
              defaultValue={user.email}
              maxLength={254}
              disabled={locked}
              required
            />

          </div>

          <div className="checkout-field">

            <label htmlFor="phone">
              Phone Number
            </label>

            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="Enter your phone number"
              autoComplete="tel"
              maxLength={30}
              disabled={locked}
              required
            />

          </div>

          <div className="checkout-field">

            <label htmlFor="address">
              Delivery Address
            </label>

            <textarea
              id="address"
              name="address"
              placeholder="Enter your delivery address"
              autoComplete="street-address"
              rows={3}
              maxLength={500}
              disabled={locked}
              required
            />

          </div>

          <div className="checkout-field">

            <label htmlFor="city">
              City
            </label>

            <input
              id="city"
              name="city"
              type="text"
              placeholder="Enter your city"
              autoComplete="address-level2"
              maxLength={100}
              disabled={locked}
              required
            />

          </div>

          <div className="checkout-field">

            <label htmlFor="notes">
              Order Notes (Optional)
            </label>

            <textarea
              id="notes"
              name="notes"
              placeholder="Special delivery instructions..."
              rows={3}
              maxLength={1000}
              disabled={locked}
            />

          </div>

          {/* Payment Method */}

          <h2>Payment Method</h2>

          <label className="checkout-payment">

            <input
              type="radio"
              name="payment"
              value="cash-on-delivery"
              defaultChecked
              disabled={locked}
              required
            />

            <Banknote size={24} />

            <div>

              <strong>Cash on Delivery</strong>

              <p>
                Portfolio demo payment method.
              </p>

            </div>

          </label>

        </div>

        {/* Order Summary */}

        <aside className="checkout-summary">

          <h2>Order Summary</h2>

          <p className="checkout-count">
            {cartCount} items
          </p>

          {items.map(
            ({ product, quantity }) => (

              <div
                className="checkout-item"
                key={product.id}
              >

                <img
                  src={`${import.meta.env.BASE_URL}images/${product.image}`}
                  alt={product.name}
                />

                <div className="checkout-item-info">

                  <h3>{product.name}</h3>

                  <p>Qty: {quantity}</p>

                  <strong>
                    Rs.{" "}
                    {(product.price * quantity)
                      .toLocaleString("en-LK")}
                  </strong>

                </div>

              </div>

            )
          )}

          <div className="checkout-subtotal">

            <span>Subtotal</span>

            <strong>
              Rs. {cartTotal.toLocaleString("en-LK")}
            </strong>

          </div>

          <div className="checkout-subtotal">

            <span>Delivery Fee</span>

            <strong>Rs. 0</strong>

          </div>

          <div className="checkout-subtotal">

            <strong>Total</strong>

            <strong>
              Rs. {cartTotal.toLocaleString("en-LK")}
            </strong>

          </div>

          <p className="checkout-note">

            Free delivery for demo orders.
            Final total is verified by the server.

          </p>

          <button
            type="submit"
            className="checkout-button"
            disabled={loading}
          >

            {loading
              ? "Placing Order..."
              : pending
                ? "Retry Order"
                : "Place Order"}

          </button>

          {error && (

            <p
              className="checkout-note"
              role="alert"
              style={{ color: "#B91C1C" }}
            >

              {error}

            </p>

          )}

          {pending && !loading && (

            <p className="checkout-note">

              Your order is not yet confirmed.
              Retry without refreshing this page.

            </p>

          )}

        </aside>

      </form>

    </div>
  );
}

export default Checkout;