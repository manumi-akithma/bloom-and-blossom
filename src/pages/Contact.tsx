import { useState } from "react";
import type { FormEvent } from "react";

import { Link } from "react-router-dom";

import {
  ArrowLeft,
  Flower2,
  Send,
  Heart,
  MessageCircle,
  Gift,
} from "lucide-react";

import "./Contact.css";

function Contact() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("General Inquiry");
  const [message, setMessage] = useState("");

  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {

    e.preventDefault();

    if (sending) return;

    if (
      !name.trim() ||
      !email.trim() ||
      !message.trim()
    ) {
      setStatus("Please complete all required fields.");
      return;
    }

    setSending(true);
    setStatus("");

    try {

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save message."
        );
      }

      setStatus(
        "Thank you! Your message has been saved successfully. This is a portfolio demo; no email has been sent."
      );

      setName("");
      setEmail("");
      setSubject("General Inquiry");
      setMessage("");

    } catch (error) {

      setStatus(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

    } finally {

      setSending(false);

    }

  }

  return (
    <div className="contact-page">

      {/* Header */}

      <header className="contact-header">

        <Link to="/" className="contact-back">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="contact-brand">
          <Flower2 size={25} />
          Bloom &amp; Blossom
        </div>

      </header>

      {/* Hero Section */}

      <section className="contact-hero">

        <Flower2 size={45} />

        <h1>Let's Bloom Together</h1>

        <p>
          Have a question about our flowers
          or a special occasion?
        </p>

      </section>

      <div className="contact-container">

        {/* Contact Information */}

        <div className="contact-information">

          <h2>We're Here to Help</h2>

          <p>
            From thoughtful gifts to unforgettable
            celebrations, let's find the perfect
            flowers for your special moments.
          </p>

          <div className="contact-feature">

            <Flower2 size={28} />

            <div>
              <h3>Flower Inquiries</h3>
              <p>
                Find the perfect bouquet for your occasion.
              </p>
            </div>

          </div>

          <div className="contact-feature">

            <Gift size={28} />

            <div>
              <h3>Special Occasions</h3>
              <p>
                Explore flowers for birthdays,
                weddings and celebrations.
              </p>
            </div>

          </div>

          <div className="contact-feature">

            <MessageCircle size={28} />

            <div>
              <h3>Customer Support</h3>
              <p>
                Ask questions about products and orders.
              </p>
            </div>

          </div>

          <div className="contact-signature">
            <Heart size={20} />
            Let every moment bloom.
          </div>

        </div>

        {/* Contact Form */}

        <form
          className="contact-form"
          onSubmit={handleSubmit}
          onChange={() => setStatus("")}
        >

          <h2>Get in Touch</h2>

          <div className="contact-field">

            <label htmlFor="contact-name">
              Your Name
            </label>

            <input
              id="contact-name"
              type="text"
              placeholder="Enter your name"
              autoComplete="name"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              maxLength={100}
              disabled={sending}
              required
            />

          </div>

          <div className="contact-field">

            <label htmlFor="contact-email">
              Email Address
            </label>

            <input
              id="contact-email"
              type="email"
              placeholder="Enter your email"
              autoComplete="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              maxLength={254}
              disabled={sending}
              required
            />

          </div>

          <div className="contact-field">

            <label htmlFor="contact-subject">
              Subject
            </label>

            <select
              id="contact-subject"
              value={subject}
              onChange={(e) =>
                setSubject(e.target.value)
              }
              disabled={sending}
            >

              <option>General Inquiry</option>
              <option>Product Inquiry</option>
              <option>Special Occasion</option>
              <option>Order Support</option>
              <option>Other</option>

            </select>

          </div>

          <div className="contact-field">

            <label htmlFor="contact-message">
              Your Message
            </label>

            <textarea
              id="contact-message"
              placeholder="How can we help you?"
              rows={5}
              value={message}
              onChange={(e) =>
                setMessage(e.target.value)
              }
              maxLength={2000}
              disabled={sending}
              required
            />

          </div>

          <p>
            Portfolio demo: Please use sample details only.
            Messages are stored for demonstration purposes.
          </p>

          <button
            type="submit"
            className="contact-submit"
            disabled={sending}
          >

            {sending ? "Sending..." : "Send Message"}

            <Send size={18} />

          </button>

          {status && (

            <p
              className="contact-status"
              role="status"
            >
              {status}
            </p>

          )}

        </form>

      </div>

    </div>
  );
}

export default Contact;