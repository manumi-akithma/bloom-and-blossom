
import { useState } from 'react';
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  UserRound,
} from "lucide-react";

import './Navbar.css';
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cartCount } = useCart();

  return (
    <header className="site-header">

      {/* Announcement Bar */}
      <div className="announcement-bar">
        Freshly handcrafted blooms, made with love.
      </div>

      {/* Brand and Icons */}
      <div className="navbar-main">

        <button
          className="mobile-menu icon-button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        {/* Custom Flower Logo */}
        <a href="#home" className="brand">

          <svg
            className="brand-icon"
            viewBox="0 0 48 48"
            fill="none"
            aria-hidden="true"
          >
            <g stroke="currentColor" strokeWidth="1.2">
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse
                  key={angle}
                  cx="24"
                  cy="14"
                  rx="6"
                  ry="11"
                  transform={`rotate(${angle} 24 24)`}
                />
              ))}
            </g>

            <circle
              cx="24"
              cy="24"
              r="3"
              fill="#B69A70"
            />
          </svg>

          <div className="brand-text">
            <span className="brand-name">
              Bloom &amp; Blossom
            </span>

            <span className="brand-tagline">
              THE ART OF BLOOMING
            </span>
          </div>

        </a>

        {/* Action Icons */}
        <div className="navbar-actions">

          <Link
  to="/shop?focus=search"
  className="icon-button"
  aria-label="Search"
>
  <Search size={21} />
</Link>
<Link
  to="/account"
  className="icon-button"
  aria-label="My Account"
>
  <UserRound size={21} />
</Link>

          <Link
  to="/wishlist"
  className="icon-button"
  aria-label="Wishlist"
>
  <Heart size={21} />
</Link>

          <Link
  to="/cart"
  className="icon-button cart-button"
  aria-label={`Shopping cart, ${cartCount} items`}
>
  <ShoppingBag size={21} />
  <span className="cart-count">
    {cartCount}
  </span>
</Link>

        </div>

      </div>

      {/* Navigation Links */}
      <nav
        id="main-navigation"
        className={`navbar-links ${menuOpen ? 'is-open' : ''}`}
        aria-label="Main navigation"
      >
        <a href="#home" className="active"
          onClick={() => setMenuOpen(false)}>
          Home
        </a>

       <Link
  to="/shop"
  onClick={() => setMenuOpen(false)}
>
  Shop
</Link>

        <a href="#collections"
          onClick={() => setMenuOpen(false)}>
          Collections
        </a>

        <a href="#about"
          onClick={() => setMenuOpen(false)}>
          Our Story
        </a>

        <Link
  to="/contact"
  onClick={() => setMenuOpen(false)}
>
  Contact
</Link>
      </nav>

    </header>
  );
}

export default Navbar;
