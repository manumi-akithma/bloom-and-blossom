import { ArrowUpRight, Flower2 } from "lucide-react";
import "./FloralBanner.css";

function FloralBanner() {
  return (
    <section className="floral-banner">
      <div className="floral-banner-inner">

        <div className="floral-banner-content">

          <div className="floral-banner-label">
            <Flower2 size={18} />
            <span>THE BEAUTY OF GIVING</span>
          </div>

          <h2>
            Every flower
            <br />
            tells a story.
            <em>Make yours unforgettable.</em>
          </h2>

          <p>
            Beautifully handcrafted bouquets for
            the moments that matter most.
            Celebrate love, joy, and everything
            in between.
          </p>

          <a href="#collections" className="floral-banner-btn">
            Explore Collection
            <ArrowUpRight size={18} />
          </a>

          <span className="floral-banner-note">
            Thoughtfully crafted. Beautifully delivered.
          </span>

        </div>

        <div className="floral-banner-visual">

          <div className="floral-banner-frame">
            <img
              src="/images/floral-banner.jpg"
              alt="Handcrafted pink and cream flower bouquet"
              loading="lazy"
            />
          </div>

          <div className="floral-banner-stamp">
            <Flower2 size={28} />
            <span>Made with</span>
            <strong>Love</strong>
          </div>

        </div>

      </div>
    </section>
  );
}

export default FloralBanner;