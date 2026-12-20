import { useState } from "react";
import type { FormEvent } from "react";

import { Link, useNavigate } from "react-router-dom";

import {
  Flower2,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "./Auth.css";

type AuthProps = {
  mode: "login" | "register";
};

function Auth({ mode }: AuthProps) {

  const isRegister = mode === "register";
  const navigate = useNavigate();

  const {
    user,
    login,
    register,
    logout,
  } = useAuth();

  const [showPassword, setShowPassword] =
    useState(false);

  const [status, setStatus] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  // Handle Login and Registration

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (loading) return;

    setStatus("");

    const form = e.currentTarget;
    const formData = new FormData(form);

    const fullName = String(
      formData.get("fullName") || ""
    ).trim();

    const email = String(
      formData.get("email") || ""
    ).trim();

    const password = String(
      formData.get("password") || ""
    );

    const confirmPassword = String(
      formData.get("confirmPassword") || ""
    );

    if (
      isRegister &&
      password !== confirmPassword
    ) {
      setStatus("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {

      if (isRegister) {

        await register(
          fullName,
          email,
          password
        );

        setStatus(
          "Account created successfully! You can now sign in."
        );

      } else {

        await login(
          email,
          password
        );

        navigate("/account", { replace: true });

      }

      form.reset();
      setShowPassword(false);

    } catch (error) {

      setStatus(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

    } finally {

      setLoading(false);

    }
  }

  // Handle Logout

  async function handleLogout() {

    setLoading(true);
    setStatus("");

    try {

      await logout();

      setStatus(
        "Logged out successfully."
      );

    } catch (error) {

      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to log out."
      );

    } finally {

      setLoading(false);

    }
  }

  return (
    <div className="auth-page">

      {/* Floral Image */}

      <div className="auth-visual">

        <img
          src={`${import.meta.env.BASE_URL}images/floral-banner.jpg`}
          alt="Pastel floral arrangement"
        />

        <div className="auth-visual-content">

          <Flower2 size={40} />

          <h2>Let every moment bloom.</h2>

        </div>

      </div>

      {/* Authentication Form */}

      <div className="auth-form-section">

        <Link to="/" className="auth-back">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="auth-form-container">

          <div className="auth-logo">
            <Flower2 size={30} />
            Bloom &amp; Blossom
          </div>

          {user ? (

            <>

              <h1>Welcome, {user.name}!</h1>

              <p className="auth-intro">
                You are signed in to Bloom &amp; Blossom.
              </p>

              <div className="auth-form">

                <div className="auth-field">

                  <label>Full Name</label>

                  <p>{user.name}</p>

                </div>

                <div className="auth-field">

                  <label>Email Address</label>

                  <p>{user.email}</p>

                </div>

                <button
                  type="button"
                  className="auth-submit"
                  onClick={handleLogout}
                  disabled={loading}
                >

                  {loading
                    ? "Signing Out..."
                    : "Sign Out"}

                </button>

                {status && (
                  <p
                    className="auth-status"
                    role="status"
                  >
                    {status}
                  </p>
                )}

              </div>

              <div className="auth-switch">
{user.role === "admin" && (
  <p>
    <Link to="/admin">Admin Dashboard</Link>
  </p>
)}
  <p>
    <Link to="/my-orders">
      View My Orders
    </Link>
  </p>

  <p>
    <Link to="/shop">
      Continue Shopping
    </Link>
  </p>

</div>

            </>

          ) : (

            <>

              <h1>
                {isRegister
                  ? "Create Account"
                  : "Welcome Back"}
              </h1>

              <p className="auth-intro">
                {isRegister
                  ? "Join our blooming community."
                  : "A little beauty awaits you."}
              </p>

              <form
                className="auth-form"
                onSubmit={handleSubmit}
                onChange={() => setStatus("")}
              >

                {isRegister && (

                  <div className="auth-field">

                    <label htmlFor="auth-name">
                      Full Name
                    </label>

                    <input
                      id="auth-name"
                      name="fullName"
                      type="text"
                      placeholder="Enter your full name"
                      autoComplete="name"
                      minLength={2}
                      maxLength={100}
                      required
                    />

                  </div>

                )}

                <div className="auth-field">

                  <label htmlFor="auth-email">
                    Email Address
                  </label>

                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    maxLength={254}
                    required
                  />

                </div>

                <div className="auth-field">

                  <label htmlFor="auth-password">
                    Password
                  </label>

                  <div className="auth-password">

                    <input
                      id="auth-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      autoComplete={
                        isRegister
                          ? "new-password"
                          : "current-password"
                      }
                      minLength={
                        isRegister ? 12 : undefined
                      }
                      required
                    />

                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      onClick={() =>
                        setShowPassword(
                          (previous) => !previous
                        )
                      }
                    >

                      {showPassword
                        ? <EyeOff size={20} />
                        : <Eye size={20} />}

                    </button>

                  </div>

                  {isRegister && (
                    <small className="password-hint">
                      Use at least 12 characters.
                    </small>
                  )}

                </div>

                {isRegister && (

                  <div className="auth-field">

                    <label htmlFor="confirm-password">
                      Confirm Password
                    </label>

                    <input
                      id="confirm-password"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      required
                    />

                  </div>

                )}

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={loading}
                >

                  {loading
                    ? (
                      isRegister
                        ? "Creating Account..."
                        : "Signing In..."
                    )
                    : (
                      isRegister
                        ? "Create Account"
                        : "Sign In"
                    )}

                </button>

                {status && (
                  <p
                    className="auth-status"
                    role="status"
                  >
                    {status}
                  </p>
                )}

              </form>

              <div className="auth-switch">

                {isRegister ? (

                  <p>
                    Already have an account?{" "}
                    <Link to="/login">
                      Sign In
                    </Link>
                  </p>

                ) : (

                  <p>
                    New to Bloom &amp; Blossom?{" "}
                    <Link to="/register">
                      Create Account
                    </Link>
                  </p>

                )}

              </div>

            </>

          )}

        </div>

      </div>

    </div>
  );
}

export default Auth;