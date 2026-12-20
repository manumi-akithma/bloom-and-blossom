import { useEffect, useState } from "react";

import { Link, Navigate } from "react-router-dom";

import {
  ArrowLeft,
  Flower2,
  RefreshCw,
  ShoppingBag,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "./AdminProducts.css";
import "./AdminOrders.css";

type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

type OrderItem = {
  productId: number;
  name: string;
  image: string;
  price: number;
  quantity: number;
};

type Order = {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
};

type OrderResponse = {
  orders: Order[];
  total: number;
  page: number;
  totalPages: number;
};

const transitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

function OrderManagement() {

  const [data, setData] = useState<OrderResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {

    const controller = new AbortController();

    async function loadOrders() {
      try {

        const response = await fetch(
          `/api/admin/orders?page=${page}`,
          {
            credentials: "same-origin",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? "Your session has expired. Please sign in again."
              : "Unable to load orders."
          );
        }

        const result: OrderResponse =
          await response.json();

        setData(result);

      } catch (err) {

        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load orders."
          );
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    }

    void loadOrders();

    return () => controller.abort();

  }, [page, refresh]);

  function refreshOrders() {
    setError("");
    setSuccess("");
    setLoading(true);
    setRefresh((previous) => previous + 1);
  }

  function changePage(nextPage: number) {
    setError("");
    setSuccess("");
    setLoading(true);
    setPage(nextPage);
  }

  async function updateStatus(
    order: Order,
    nextStatus: OrderStatus
  ) {

    if (saving) return;

    const confirmed = window.confirm(
      nextStatus === "cancelled"
        ? "Cancel this order and restore its product stock?"
        : `Change order status to ${nextStatus}?`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {

      const response = await fetch(
        `/api/admin/orders/${order._id}/status`,
        {
          method: "PATCH",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: nextStatus,
            expectedStatus: order.status,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to update order."
        );
      }

      setData((previous) => {

        if (!previous) return previous;

        return {
          ...previous,
          orders: previous.orders.map((item) =>
            item._id === order._id
              ? {
                  ...item,
                  status: nextStatus,
                }
              : item
          ),
        };

      });

      setSuccess("Order status updated successfully.");

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update order."
      );

    } finally {

      setSaving(false);

    }
  }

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
            <h1>Order Management</h1>
            <p>Manage and track your customer orders.</p>
          </div>

          <button
            className="ap-refresh"
            onClick={refreshOrders}
            disabled={loading || saving}
          >
            <RefreshCw size={18} />
            Refresh
          </button>

        </div>

        <div className="ao-overview">

          <ShoppingBag size={30} />

          <div>
            <span>Total Customer Orders</span>
            <strong>{data?.total ?? "—"}</strong>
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

        {loading ? (

          <p className="ap-message">Loading orders...</p>

        ) : (

          <div className="ao-orders">

            {data?.orders.map((order) => (

              <article
                className="ao-card"
                key={order._id}
              >

                <div className="ao-card-header">

                  <div>

                    <small>ORDER ID</small>

                    <h2>
                      #{order._id.slice(-8).toUpperCase()}
                    </h2>

                    <p>
                      {new Date(order.createdAt)
                        .toLocaleString("en-LK")}
                    </p>

                  </div>

                  <span className={`ao-status ${order.status}`}>
                    {order.status}
                  </span>

                </div>

                <div className="ao-customer">

                  <div>
                    <span>Customer</span>
                    <strong>{order.fullName}</strong>
                  </div>

                  <div>
                    <span>Order Total</span>
                    <strong>
                      Rs. {order.total.toLocaleString("en-LK")}
                    </strong>
                  </div>

                  <div>
                    <span>Payment</span>
                    <strong>{order.paymentStatus}</strong>
                  </div>

                </div>

                <div className="ao-items">

                  {order.items.map((item) => (

                    <div
                      className="ao-item"
                      key={item.productId}
                    >

                      <img
                        src={`${import.meta.env.BASE_URL}images/${item.image}`}
                        alt={item.name}
                      />

                      <div className="ao-item-info">

                        <strong>{item.name}</strong>

                        <span>
                          Quantity: {item.quantity}
                        </span>

                      </div>

                      <strong>
                        Rs. {(item.price * item.quantity)
                          .toLocaleString("en-LK")}
                      </strong>

                    </div>

                  ))}

                </div>

                <details className="ao-details">

                  <summary>View Delivery Details</summary>

                  <div className="ao-delivery">

                    <p>
                      <strong>Email:</strong> {order.email}
                    </p>

                    <p>
                      <strong>Phone:</strong> {order.phone}
                    </p>

                    <p>
                      <strong>Address:</strong> {order.address}
                    </p>

                    <p>
                      <strong>City:</strong> {order.city}
                    </p>

                    <p>
                      <strong>Notes:</strong>{" "}
                      {order.notes || "No additional notes"}
                    </p>

                  </div>

                </details>

                <div className="ao-footer">

                  <span>Update Order Status</span>

                  <div className="ao-actions">

                    {(transitions[order.status] ?? []).map(
                      (nextStatus) => (

                        <button
                          key={nextStatus}
                          className={`ao-action ${
                            nextStatus === "cancelled"
                              ? "cancel"
                              : ""
                          }`}
                          onClick={() =>
                            updateStatus(order, nextStatus)
                          }
                          disabled={saving}
                        >

                          {nextStatus === "cancelled"
                            ? "Cancel Order"
                            : `Mark as ${nextStatus}`}

                        </button>

                      )
                    )}

                    {(transitions[order.status] ?? [])
                      .length === 0 && (

                      <span className="ao-final">
                        No further status changes.
                      </span>

                    )}

                  </div>

                </div>

              </article>

            ))}

            {data && data.orders.length === 0 && (
              <p className="ap-message">
                No orders found.
              </p>
            )}

          </div>

        )}

        {data && !loading && (

          <div className="ao-pagination">

            <button
              className="ap-edit-button"
              disabled={page <= 1 || saving}
              onClick={() => changePage(page - 1)}
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            <span>
              Page {page} of {data.totalPages}
            </span>

            <button
              className="ap-edit-button"
              disabled={page >= data.totalPages || saving}
              onClick={() => changePage(page + 1)}
            >
              Next
              <ChevronRight size={18} />
            </button>

          </div>

        )}

      </main>

    </div>
  );
}

function AdminOrders() {

  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/account" replace />;
  }

  return <OrderManagement key={user.id} />;
}

export default AdminOrders;