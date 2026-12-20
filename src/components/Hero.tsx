
import {
  ArrowUpRight,
  Flower2,
  Heart,
  Gift
} from 'lucide-react';

import './Hero.css';

function Hero() {
  return (
    <>
      <section className="hero" id="home">

        {/* Left Side Content */}
        <div className="hero-content">

          <span className="hero-label">
            01 / THE FLORAL COLLECTION
          </span>

          <h1>
            Life is <br />
            better in <br />
            <em>bloom.</em>
          </h1>

          <p className="hero-description">
            Thoughtfully arranged flowers for
            life's most beautiful moments.
            Let every petal tell your story.
          </p>

          <a href="#collections" className="hero-button">
            Explore Collection
            <ArrowUpRight size={19} />
          </a>

          <span className="hero-note">
            FRESH FLOWERS · HANDCRAFTED WITH LOVE
          </span>

        </div>

        {/* Right Side Image */}
        <div className="hero-visual">

          <div className="hero-outline"></div>

          <div className="hero-image-wrapper">
            <img
              src={`${import.meta.env.BASE_URL}images/hero-flowers.jpg`}
              alt="Pink and ivory handcrafted flower bouquet"
              className="hero-image"
            />
          </div>

          <div className="hero-stamp">
            <Flower2 size={30} />
            <span>Made with</span>
            <strong>Love</strong>
          </div>

          <Flower2
            className="decorative-flower flower-one"
            size={65}
            aria-hidden="true"
          />

          <Flower2
            className="decorative-flower flower-two"
            size={40}
            aria-hidden="true"
          />

          <span className="image-caption">
            THE SIGNATURE COLLECTION — No. 01
          </span>

        </div>

      </section>

      {/* Brand Features */}
      <section className="brand-features">

        <div className="feature">
          <Flower2 size={24} />
          <span>Freshly Picked</span>
        </div>

        <div className="feature">
          <Heart size={24} />
          <span>Made with Love</span>
        </div>

        <div className="feature">
          <Gift size={24} />
          <span>Beautifully Wrapped</span>
        </div>

      </section>
    </>
  );
}

export default Hero;
