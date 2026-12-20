
import { ArrowUpRight } from "lucide-react";
import "./Collections.css";

const collections = [
  {
    id: 1,
    name: "Roses",
    description: "Timeless romance",
    image: "roses.jpg",
  },
  {
    id: 2,
    name: "Tulips",
    description: "Simple elegance",
    image: "tulips.jpg",
  },
  {
    id: 3,
    name: "Lilies",
    description: "Pure beauty",
    image: "lilies.jpg",
  },
  {
    id: 4,
    name: "Mixed Blooms",
    description: "A little of everything",
    image: "mixed-blooms.jpg",
  },
];

function Collections() {
  return (
    <section className="collections" id="collections">

      <div className="collections-heading">
        <span className="collections-label">
          CURATED WITH LOVE
        </span>

        <h2>
          Explore Our <em>Collections</em>
        </h2>

        <p>
          Find the perfect blooms for every beautiful moment.
        </p>
      </div>

      <div className="collections-grid">

        {collections.map((item) => (
          <article
            className="collection-card"
            key={item.id}
          >
            <div className="collection-image">

              <img
                src={`${import.meta.env.BASE_URL}images/${item.image}`}
                alt={`${item.name} bouquet`}
                loading="lazy"
              />

              <span className="collection-arrow">
                <ArrowUpRight size={20} />
              </span>

            </div>

            <div className="collection-info">
              <h3>{item.name}</h3>
              <p>{item.description}</p>
            </div>

          </article>
        ))}

      </div>

    </section>
  );
}

export default Collections;
