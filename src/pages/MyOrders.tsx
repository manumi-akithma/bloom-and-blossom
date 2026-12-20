import { useEffect, useState } from "react";

import { Link, Navigate } from "react-router-dom";

import {
  ArrowLeft,
  Package,
  Flower2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "./MyOrders.css";

type OrderItem = {
  productId: number;
  name: string;
  image: string;
  price: number;
  quantity: number;
};

type Order = {
  _id: string;
  items: OrderItem[];
  total: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
};

function OrderList() {

  const [orders, setOrders] =
    useState<Order[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {

    const controller = new AbortController();

    async function fetchOrders() {

      try {

        const response = await fetch(
          "/api/orders/my-orders",
          {
            credentials: "same-origin",
            signal: controller.signal,
          }
        );

        if (response.status === 401) {

          throw new Error(
            "Your session has expired. Please sign in again."
          );

        }

        if (!response.ok) {

          throw new Error(
            "Unable to load your orders."
          );

        }

        const data = await response.json();

        if (!Array.isArray(data)) {

          throw new Error(
            "Invalid order response."
          );

        }

        if (!controller.signal.aborted) {

          setOrders(data);

        }

      } catch (error) {

        if (!controller.signal.aborted) {

          setError(
            error instanceof Error
              ? error.message
              : "Something went wrong."
          );

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    }

    void fetchOrders();

    return () => controller.abort();

  }, []);

  return (

    <div className="orders-page">

      <header className="orders-header">

        <Link
          to="/account"
          className="orders-back"
        >
          <ArrowLeft size={18} />
          Back to My Account
        </Link>

        <div className="orders-brand">

          <Flower2 size={26} />

          Bloom &amp; Blossom

        </div>

      </header>

      <section className="orders-heading">

        <h1>My Orders</h1>

        <p>
          Every bloom tells a beautiful story.
        </p>

      </section>

      {loading ? (

        <div className="orders-empty">

          <p>Loading your orders...</p>

        </div>

      ) : error ? (

        <div className="orders-empty">

          <p role="alert">{error}</p>

          <button
            className="orders-button"
            onClick={() =>
              window.location.reload()
            }
          >
            Try Again
          </button>

        </div>

      ) : orders.length === 0 ? (

        <div className="orders-empty">

          <Package size={55} />

          <h2>No orders yet</h2>

          <p>
            Your beautiful blooms are waiting.
          </p>

          <Link
            to="/shop"
            className="orders-button"
          >
            Explore Flowers
          </Link>

        </div>

      ) : (

        <div className="orders-list">

          {orders.map((order) => (

            <article
              className="order-card"
              key={order._id}
            >

              <div className="order-card-header">

                <div>

                  <h2>
                    Order #{order._id.slice(-8).toUpperCase()}
                  </h2>

                  <p>
                    {new Date(
                      order.createdAt
                    ).toLocaleDateString("en-LK")}
                  </p>

                </div>

                <span
                  className={`order-status ${order.status}`}
                >
                  {order.status}
                </span>

              </div>

              {order.items.map((item) => (

                <div
                  className="order-product"
                  key={item.productId}
                >

                  <img
                    src={`${import.meta.env.BASE_URL}images/${item.image}`}
                    alt={item.name}
                  />

                  <div className="order-product-info">

                    <h3>{item.name}</h3>

                    <p>
                      Quantity: {item.quantity}
                    </p>

                  </div>

                  <strong>

                    Rs.{" "}
                    {(item.price * item.quantity)
                      .toLocaleString("en-LK")}

                  </strong>

                </div>

              ))}

              <div className="order-card-footer">

                <div>

                  <p>
                    Cash on Delivery
                  </p>

                  <p>
                    Payment: {order.paymentStatus}
                  </p>

                </div>

                <strong>
                  Total: Rs.{" "}
                  {order.total.toLocaleString("en-LK")}
                </strong>

              </div>

            </article>

          ))}

        </div>

      )}

    </div>

  );

}

function MyOrders() {

  const { user } = useAuth();

  if (!user) {

    return <Navigate to="/login" replace />;

  }

  return <OrderList key={user.id} />;

}

export default MyOrders;