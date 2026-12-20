
import {
  Flower2,
  HeartHandshake,
  Truck,
  Gift
} from "lucide-react";

import "./WhyChooseUs.css";

const benefits = [
  {
    id: 1,
    icon: Flower2,
    title: "Freshness First",
    description:
      "Carefully selected fresh flowers to bring natural beauty to your special moments.",
  },
  {
    id: 2,
    icon: HeartHandshake,
    title: "Handcrafted with Love",
    description:
      "Every bouquet is thoughtfully arranged with creativity, passion and care.",
  },
  {
    id: 3,
    icon: Truck,
    title: "Careful Delivery",
    description:
      "Your beautiful blooms, delivered with attention and care.",
  },
  {
    id: 4,
    icon: Gift,
    title: "Beautifully Wrapped",
    description:
      "Elegant wrapping that makes every bouquet feel like a special gift.",
  },
];

function WhyChooseUs() {
  return (
    <section className="why-choose-us">

      <div className="why-heading">

        <span className="why-label">
          OUR PROMISE TO YOU
        </span>

        <h2>
          The Bloom & Blossom
          <em> Difference.</em>
        </h2>

        <p>
          Beautiful flowers, thoughtfully
          crafted for you.
        </p>

      </div>

      <div className="why-grid">

        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <article
              className="benefit-card"
              key={benefit.id}
            >

              <div className="benefit-icon">
                <Icon
                  size={34}
                  strokeWidth={1.3}
                  aria-hidden="true"
                />
              </div>

              <h3>{benefit.title}</h3>

              <p>{benefit.description}</p>

              <div className="benefit-line"></div>

            </article>
          );
        })}

      </div>

    </section>
  );
}

export default WhyChooseUs;
