import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import "./index.css";

import App from "./App.tsx";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Contact from "./pages/Contact";
import Checkout from "./pages/Checkout";
import Auth from "./pages/Auth";
import Account from "./pages/Account";
import MyOrders from "./pages/MyOrders";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminAddProduct from "./pages/AdminAddProduct";
import AdminOrders from "./pages/AdminOrders";

import AuthProvider from "./context/AuthProvider";
import ProductProvider from "./context/ProductProvider";
import CartProvider from "./context/CartProvider";
import WishlistProvider from "./context/WishlistProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>

      <AuthProvider>
        <ProductProvider>
          <CartProvider>
            <WishlistProvider>

              <Routes>

                <Route path="/" element={<App />} />

                <Route path="/shop" element={<Shop />} />

                <Route
                  path="/shop/:id"
                  element={<ProductDetails />}
                />

                <Route path="/cart" element={<Cart />} />

                <Route
                  path="/wishlist"
                  element={<Wishlist />}
                />

                <Route
                  path="/contact"
                  element={<Contact />}
                />

                <Route
                  path="/checkout"
                  element={<Checkout />}
                />

                <Route
                  path="/login"
                  element={<Auth key="login" mode="login" />}
                />

                <Route
                  path="/register"
                  element={<Auth key="register" mode="register" />}
                />

                <Route
                  path="/account"
                  element={<Account />}
                />

                <Route
                  path="/my-orders"
                  element={<MyOrders />}
                />

                <Route
                  path="/admin"
                  element={<AdminDashboard />}
                />

                <Route
                  path="/admin/products"
                  element={<AdminProducts />}
                />

                <Route
                  path="/admin/products/new"
                  element={<AdminAddProduct />}
                />

                <Route
                  path="/admin/orders"
                  element={<AdminOrders />}
                />

              </Routes>

            </WishlistProvider>
          </CartProvider>
        </ProductProvider>
      </AuthProvider>

    </BrowserRouter>
  </StrictMode>
);