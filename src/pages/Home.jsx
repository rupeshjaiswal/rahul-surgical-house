
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Layers3,
  Headset,
  BadgeCheck,
  UsersRound,
  Activity,
  HeartPulse,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import "./HomeStyles.css";

// ==========================================
// WHATSAPP CONFIGURATION
// Update the number here whenever required.
// ==========================================
const WHATSAPP_NUMBER = "+977 9845857471";

const WHATSAPP_MESSAGE =
  "Hello Rahul Surgical House, I would like to enquire about your products.";

const getWhatsAppUrl = (message = WHATSAPP_MESSAGE) => {
  const number = WHATSAPP_NUMBER.replace(/\D/g, "");

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};

// ==========================================
// HERO FEATURES
// ==========================================
const features = [
  { icon: ShieldCheck, title: "100% Genuine", subtitle: "Products" },
  { icon: Truck, title: "Fast & Safe", subtitle: "Delivery" },
  { icon: Layers3, title: "Bulk Orders", subtitle: "& Custom Supply" },
  { icon: Headset, title: "Dedicated", subtitle: "Support Team" },
];

// ==========================================
// TRUST POINTS
// ==========================================
const trustPoints = [
  { icon: BadgeCheck, title: "Trusted by", subtitle: "Hospitals & Clinics" },
  { icon: UsersRound, title: "13+", subtitle: "Product Categories" },
  { icon: Truck, title: "Pan Nepal", subtitle: "Delivery Service" },
  { icon: Headset, title: "24/7", subtitle: "Customer Support" },
];

// ==========================================
// FEATURED PRODUCT CARDS
// ==========================================
const productCards = [
  {
    title: "Surgical Instruments",
    image:
      "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=600&q=85",
    className: "product-card-one",
  },
  {
    title: "Medical Equipment",
    image:
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=600&q=85",
    className: "product-card-two",
  },
  {
    title: "Medical Consumables",
    image:
      "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=600&q=85",
    className: "product-card-three",
  },
];

// ==========================================
// HOME COMPONENT
// ==========================================
export default function Home() {
  // Shared WhatsApp URL for every WhatsApp button.
  const whatsappUrl = getWhatsAppUrl();

  return (
    <main className="home-page">
      {/* HERO SECTION */}
      <section
        className="home-hero"
        id="home"
        aria-labelledby="home-title"
      >
        <div className="home-hero-background" aria-hidden="true" />
        <div className="home-hero-glow" aria-hidden="true" />

        <motion.div
          className="hero-decoration hero-decoration-one"
          aria-hidden="true"
          animate={{ y: [0, -9, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          <Activity size={35} />
        </motion.div>

        <motion.div
          className="hero-decoration hero-decoration-two"
          aria-hidden="true"
          animate={{ scale: [0.95, 1.08, 0.95] }}
          transition={{ duration: 3.5, repeat: Infinity }}
        >
          <HeartPulse size={39} />
        </motion.div>

        <motion.div
          className="home-hero-copy"
          initial={{ opacity: 0, x: -25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="home-hero-label">
            YOUR TRUSTED SURGICAL SUPPLY PARTNER
          </span>

          <h1 id="home-title">
            Quality Surgical
            <br />
            Solutions for a
            <br />
            <span className="home-title-highlight">
              Healthier Tomorrow
            </span>
          </h1>

          <p className="home-hero-description">
            Explore surgical instruments, medical consumables, hospital
            equipment and clinical essentials — all in one trusted place.
          </p>

          <div className="home-feature-list">
            {features.map(({ icon: Icon, title, subtitle }, index) => (
              <motion.div
                className="home-feature"
                key={title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + index * 0.1 }}
              >
                <span className="home-feature-icon">
                  <Icon size={21} strokeWidth={2.2} />
                </span>

                <span className="home-feature-copy">
                  <strong>{title}</strong>
                  <strong>{subtitle}</strong>
                </span>
              </motion.div>
            ))}
          </div>

          <div className="home-hero-buttons">
            <Link className="home-browse-button" to="/products">
              Browse Products <ArrowRight size={19} />
            </Link>

            {/* WHATSAPP BUTTON */}
            <a
              className="home-whatsapp-button"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaWhatsapp size={22} />
              Chat on WhatsApp
            </a>
          </div>

          <div className="home-assurances">
            <span>
              <b>✓</b> Quality Assured
            </span>
            <span>
              <b>✓</b> Competitive Pricing
            </span>
            <span>
              <b>✓</b> Delivery Across Nepal
            </span>
          </div>
        </motion.div>

        {/* TRUST PANEL */}
        <motion.aside
          className="home-trust-panel"
          aria-label="Shop highlights"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.25 }}
        >
          {trustPoints.map(({ icon: Icon, title, subtitle }) => (
            <div className="home-trust-item" key={title}>
              <span className="home-trust-icon">
                <Icon size={22} strokeWidth={2.2} />
              </span>

              <span className="home-trust-copy">
                <strong>{title}</strong>
                <small>{subtitle}</small>
              </span>
            </div>
          ))}
        </motion.aside>

        {/* FLOATING PRODUCT CARDS */}
        <div
          className="floating-products"
          aria-label="Featured products"
        >
          {productCards.map((card, index) => (
            <motion.div
              className={`floating-product-card ${card.className}`}
              key={card.title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.35 + index * 0.15,
                duration: 0.55,
              }}
              whileHover={{ scale: 1.045, y: -5 }}
            >
              <Link to="/products" aria-label={`Explore ${card.title}`}>
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />

                <span className="floating-product-caption">
                  <strong>{card.title}</strong>
                  <ArrowRight size={17} />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* FEATURED PRODUCT BANNER */}
        <motion.div
          className="home-featured-product"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.55 }}
        >
          <div className="home-featured-copy">
            <strong>Premium Surgical Instruments</strong>
            <span>Precision. Performance. Trust.</span>

            <Link to="/products">
              Shop Now <ArrowRight size={15} />
            </Link>
          </div>

          <img
            src={productCards[0].image}
            alt="Surgical instruments"
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        </motion.div>
      </section>
    </main>
  );
}
