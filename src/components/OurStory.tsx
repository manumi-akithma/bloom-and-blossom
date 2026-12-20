
import { ArrowUpRight, Flower2 } from "lucide-react";
import "./OurStory.css";

function OurStory() {
  return (
    <section className="our-story" id="about">

      <div className="story-inner">

        {/* Left Side Image */}

        <div className="story-visual">

          <div className="story-image-frame">

            <img
              src={`${import.meta.env.BASE_URL}images/our-story.jpg`}
              alt="Florist carefully arranging fresh flowers"
              loading="lazy"
            />

          </div>

          <div className="story-image-border"></div>

          <div className="story-stamp">
            <Flower2 size={30} strokeWidth={1.2} />
            <span>Bloom with</span>
            <strong>Love</strong>
          </div>

        </div>

        {/* Right Side Content */}

        <div className="story-content">

          <span className="story-label">
            OUR STORY
          </span>

          <h2>
            Rooted in love.
            <em>Inspired by nature.</em>
          </h2>

          <p>
            At Bloom & Blossom, we believe flowers
            are more than gifts. They are a beautiful
            way to express what words cannot.
          </p>

          <p>
            Our floral concept brings together
            natural beauty, thoughtful arrangements
            and elegant details to celebrate
            life's most meaningful moments.
          </p>

          <a href="#shop" className="story-button">
            Discover Our Blooms
            <ArrowUpRight size={18} />
          </a>

          <div className="story-signature">
            With love,
            <span>Bloom & Blossom.</span>
          </div>

        </div>

      </div>

    </section>
  );
}

export default OurStory;
