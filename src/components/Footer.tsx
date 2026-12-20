import { Flower2, ArrowUp } from "lucide-react";
import "./Footer.css";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-brand">
          <div className="footer-logo">
            <Flower2 size={32} />
            <h2>Bloom & Blossom</h2>
          </div>

          <p>
            Thoughtfully arranged flowers for
            life's beautiful moments.
          </p>

          <span className="footer-tagline">
            Let every moment bloom.
          </span>
        </div>

        <div className="footer-links">
          <h3>Explore</h3>

          <a href="#home">Home</a>
          <a href="#collections">Collections</a>
          <a href="#shop">Featured Products</a>
          <Link to="/shop">Shop All Flowers</Link>
          <a href="#about">Our Story</a>
          <Link to="/contact">Contact</Link>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Bloom & Blossom.
          All rights reserved.
        </p>

        <a href="#home" className="back-to-top">
          Back to top <ArrowUp size={16} />
        </a>
      </div>
    </footer>
  );
}

export default Footer;