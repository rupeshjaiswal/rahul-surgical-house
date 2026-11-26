
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Handshake,
  MapPin,
  Gem,
  Package,
  Headset,
  Truck,
  Building2,
  Stethoscope,
  FlaskConical,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import "./About.css";

const benefits = [
  {
    icon: Gem,
    title: "Quality & Care",
    text: "Carefully selected products for safe and effective use.",
  },
  {
    icon: Package,
    title: "Wide Product Range",
    text: "Surgical, medical, laboratory and healthcare essentials.",
  },
  {
    icon: Headset,
    title: "Helpful Support",
    text: "Get guidance on products and availability.",
  },
  {
    icon: Truck,
    title: "Delivery Inquiries",
    text: "Ask about delivery options across Nepal.",
  },
];

const audiences = [
  {
    icon: Building2,
    title: "Hospitals & Clinics",
    text: "Supplying essential surgical and medical products for better patient care.",
    image: "/Medical Professionals.png",
  },
  {
    icon: Stethoscope,
    title: "Medical Professionals",
    text: "Supporting doctors, surgeons and healthcare providers with trusted supplies.",
    image: "/Hospitals & Clinics.png",
  },
  {
    icon: FlaskConical,
    title: "Laboratories & Veterinary Care",
    text: "Providing laboratory equipment, chemicals and veterinary products for research and animal care.",
    image: "/Laboratories & Veterinary Care.png",
  },
];

export default function About() {
  // Enter your Nepal WhatsApp number using digits only.
  // Example format: 97798XXXXXXXX
  const whatsappNumber = "+977 9845857471";

  const whatsappMessage =
    "Hello Rahul Surgical House, I would like to inquire about your products and availability.";

  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
        whatsappMessage
      )}`
    : "/contact";

  return (
    <div className="about-page">
      {/* HERO */}
      <section className="about-hero">
        <div className="about-hero-inner">
          <div className="about-hero-content">
            <span className="about-eyebrow">
              ABOUT RAHUL SURGICAL HOUSE
              <span />
            </span>

            <h1>
              Supporting <span>Better Care,</span>
              <br />
              Every Day.
            </h1>

            <p className="about-intro">
              Rahul Surgical House is your trusted partner for
              surgical goods, medical supplies, science laboratory
              equipment, chemicals and veterinary products. Based in
              Birgunj, Madhesh, Nepal, we aim to help healthcare
              professionals find the supplies they need.
            </p>

            <div className="about-hero-points">
              <div className="about-point">
                <span className="about-point-icon">
                  <ShieldCheck size={19} />
                </span>
                <span>Quality-focused range</span>
              </div>

              <div className="about-point">
                <span className="about-point-icon">
                  <Handshake size={19} />
                </span>
                <span>Reliable service</span>
              </div>

              <div className="about-point">
                <span className="about-point-icon">
                  <MapPin size={19} />
                </span>
                <span>Serving Nepal</span>
              </div>
            </div>
          </div>

          {/* HERO IMAGE — no caption */}
          <div className="about-hero-visual">
            <img
              src="/About.png"
              alt="Surgical instruments, medical supplies, gloves and masks"
            />
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="about-benefits-section">
        <div className="about-benefits-grid">
          {benefits.map(({ icon: Icon, title, text }) => (
            <article className="about-benefit" key={title}>
              <span className="about-benefit-icon">
                <Icon size={22} strokeWidth={1.9} />
              </span>

              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* WHO WE SERVE */}
      <section className="about-audience-section">
        <div className="about-audience-heading">
          <span className="about-section-eyebrow">
            WHO WE SUPPORT
          </span>

          <h2>
            Supporting the people
            <br />
            <span>who care for others.</span>
          </h2>

          <p>
            We proudly support healthcare and laboratory
            professionals with reliable products and dedicated
            service.
          </p>

          <Link to="/products" className="about-explore-link">
            Explore our products
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="about-audience-grid">
          {audiences.map(({ icon: Icon, title, text, image }) => (
            <article className="about-audience-card" key={title}>
              <div className="about-audience-content">
                <span className="about-audience-icon">
                  <Icon size={20} strokeWidth={1.8} />
                </span>

                <h3>{title}</h3>
                <p>{text}</p>
              </div>

              <div className="about-audience-image">
                <img src={image} alt={title} loading="lazy" />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CONTACT BANNER */}
      <section className="about-contact-banner">
        <div className="about-contact-icon">
          <MessageCircle size={25} />
        </div>

        <div className="about-contact-copy">
          <h2>Need help finding the right supplies?</h2>
          <p>
            Talk to our team about products, specifications and
            availability.
          </p>
        </div>

        <a
          href={whatsappUrl}
          className="about-contact-button"
          target={whatsappNumber ? "_blank" : undefined}
          rel={
            whatsappNumber ? "noopener noreferrer" : undefined
          }
        >
          <FaWhatsapp size={19} />
          Contact us on WhatsApp
          <ArrowRight size={16} />
        </a>
      </section>

    </div>
  );
}
