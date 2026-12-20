import { useEffect, useState } from "react";

import { Link, Navigate } from "react-router-dom";

import {
  Flower2,
  LayoutDashboard,
  ShoppingBag,
  Users,
  Package,
  Wallet,
  Clock,
  AlertTriangle,
  LogOut,
  ExternalLink,
  RefreshCw,
  Boxes,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "./AdminDashboard.css";

type RecentOrder = {
  _id: string;
  fullName: string;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
};

type DashboardData = {
  totalProducts: number;
  totalCustomers: number;
  totalOrders: number;
  pendingOrders: number;
  lowStockProducts: number;
  totalOrderValue: number;
  recentOrders: RecentOrder[];
};

function DashboardContent() {

  const { user, logout } = useAuth();

  const [data, setData] =
    useState<DashboardData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [logoutLoading, setLogoutLoading] =
    useState(false);

  const [refresh, setRefresh] =
    useState(0);

  // Load Dashboard Statistics

  useEffect(() => {

    const controller = new AbortController();

    async function loadDashboard() {

      try {

        const response = await fetch(
          "/api/admin/dashboard",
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

        if (response.status === 403) {
          throw new Error(
            "Admin access required."
          );
        }

        if (!response.ok) {
          throw new Error(
            "Unable to load dashboard."
          );
        }

        const result = await response.json();

        if (!controller.signal.aborted) {

          setData(result);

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

    void loadDashboard();

    return () => controller.abort();

  }, [refresh]);

  // Refresh Dashboard

  function handleRefresh() {

    setLoading(true);
    setError("");
    setRefresh((previous) => previous + 1);

  }

  // Logout

  async function handleLogout() {

    setLogoutLoading(true);

    try {

      await logout();

    } catch {

      setError("Unable to log out.");

    } finally {

      setLogoutLoading(false);

    }

  }

  const statistics = [

    {
      title: "Total Order Value",
      value: data
        ? `Rs. ${data.totalOrderValue.toLocaleString("en-LK")}`
        : "—",
      icon: Wallet,
      color: "green",
    },

    {
      title: "Total Orders",
      value: data?.totalOrders ?? "—",
      icon: ShoppingBag,
      color: "rose",
    },

    {
      title: "Total Customers",
      value: data?.totalCustomers ?? "—",
      icon: Users,
      color: "blue",
    },

    {
      title: "Total Products",
      value: data?.totalProducts ?? "—",
      icon: Flower2,
      color: "gold",
    },

  ];

  return (

    <div className="admin-layout">

      {/* Sidebar */}

      <aside className="admin-sidebar">

        <Link to="/admin" className="admin-brand">

          <Flower2 size={34} />

          <div>
            <h2>Bloom &amp; Blossom</h2>
            <span>Administration</span>
          </div>

        </Link>

        <nav className="admin-navigation">

          <a
            href="#overview"
            className="admin-nav-link active"
          >
            <LayoutDashboard size={20} />
            Overview
          </a>

          <a
            href="#inventory"
            className="admin-nav-link"
          >
            <Boxes size={20} />
            Inventory Overview
          </a>

          <a
            href="#recent-orders"
            className="admin-nav-link"
          >
            <Package size={20} />
            Recent Orders
          </a>
<Link to="/admin/products">
  <Flower2 size={20} />
  Manage Products
</Link>

<Link to="/admin/orders">
  <ShoppingBag size={20} />
  Manage Orders
</Link>
          <Link
            to="/"
            className="admin-nav-link"
          >
            <ExternalLink size={20} />
            View Website
          </Link>

        </nav>

        <div className="admin-sidebar-bottom">

          <button
            className="admin-logout"
            onClick={handleLogout}
            disabled={logoutLoading}
          >

            <LogOut size={20} />

            {logoutLoading
              ? "Signing Out..."
              : "Sign Out"}

          </button>

        </div>

      </aside>

      {/* Main Content */}

      <main className="admin-main">

        <header className="admin-header">

          <div>

            <h1>Dashboard Overview</h1>

            <p>
              Manage your Bloom &amp; Blossom flower shop.
            </p>

          </div>

          <div className="admin-profile">

            <div className="admin-avatar">
              A
            </div>

            <div>
              <strong>{user?.name}</strong>
              <span>Administrator</span>
            </div>

          </div>

        </header>

        <section
          className="admin-welcome"
          id="overview"
        >

          <div>

            <h2>
              Welcome back, {user?.name}!
            </h2>

            <p>
              Here is what is happening with your store.
            </p>

          </div>

          <Flower2 size={75} strokeWidth={1} />

        </section>

        <div className="admin-section-heading">

          <h2>Store Performance</h2>

          <button
            className="admin-refresh"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw size={16} />

            {loading ? "Loading..." : "Refresh"}

          </button>

        </div>

        {error ? (

          <div className="admin-message" role="alert">

            <p>{error}</p>

            <button onClick={() =>
              window.location.reload()
            }>
              Reload Page
            </button>

          </div>

        ) : loading ? (

          <div className="admin-message">
            Loading dashboard statistics...
          </div>

        ) : data && (

          <>

            {/* Statistics Cards */}

            <div className="admin-stat-grid">

              {statistics.map((stat) => (

                <article
                  className="admin-stat-card"
                  key={stat.title}
                >

                  <div
                    className={`admin-stat-icon ${stat.color}`}
                  >
                    <stat.icon size={24} />
                  </div>

                  <p>{stat.title}</p>

                  <h3>{stat.value}</h3>

                </article>

              ))}

            </div>

            {/* Inventory Overview */}

            <section
              className="admin-alert-grid"
              id="inventory"
            >

              <article className="admin-alert-card">

                <Clock size={27} />

                <div>

                  <h3>Pending Orders</h3>

                  <strong>
                    {data.pendingOrders}
                  </strong>

                  <p>Orders awaiting processing</p>

                </div>

              </article>

              <article className="admin-alert-card">

                <AlertTriangle size={27} />

                <div>

                  <h3>Low Stock Products</h3>

                  <strong>
                    {data.lowStockProducts}
                  </strong>

                  <p>Products with 5 or fewer items</p>

                </div>

              </article>

            </section>

            {/* Recent Orders */}

            <section
              className="admin-table-card"
              id="recent-orders"
            >

              <div className="admin-section-heading">

                <h2>Recent Orders</h2>

              </div>

              {data.recentOrders.length === 0 ? (

                <p>No orders available.</p>

              ) : (

                <div className="admin-table-wrapper">

                  <table className="admin-table">

                    <thead>

                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>

                    </thead>

                    <tbody>

                      {data.recentOrders.map((order) => (

                        <tr key={order._id}>

                          <td>
                            #{order._id.slice(-8).toUpperCase()}
                          </td>

                          <td>{order.fullName}</td>

                          <td>
                            {new Date(
                              order.createdAt
                            ).toLocaleDateString("en-LK")}
                          </td>

                          <td>

                            Rs.{" "}
                            {order.total.toLocaleString("en-LK")}

                          </td>

                          <td>

                            <span
                              className={`admin-status ${order.status}`}
                            >

                              {order.status}

                            </span>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              )}

            </section>

          </>

        )}

      </main>

    </div>

  );

}

// Protect Admin Dashboard

function AdminDashboard() {

  const { user } = useAuth();

  if (!user) {

    return <Navigate to="/login" replace />;

  }

  if (user.role !== "admin") {

    return <Navigate to="/account" replace />;

  }

  return <DashboardContent key={user.id} />;

}

export default AdminDashboard;