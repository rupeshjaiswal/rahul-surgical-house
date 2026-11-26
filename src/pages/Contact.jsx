
import { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock3,
  Headphones,
  ShieldCheck,
  Users,
  CalendarDays,
  List,
  MessageCircle,
  Send,
  ChevronRight,
  ExternalLink,
  Maximize2,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import "./Contact.css";

const WHATSAPP_NUMBER = "+977 9845857471"; // Add your number, e.g. 9779812345678
const PHONE_NUMBER = "+977 9845857471";
const EMAIL_ADDRESS = "info@rahulsurgicalhouse.com";

const whatsappLink = (
  message = "Hello Rahul Surgical House, I need help with your products."
) => {
  const number = WHATSAPP_NUMBER.replace(/\D/g, "");

  return number
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : "https://wa.me/";
};

const contactCards = [
  {
    icon: MapPin,
    title: "Our Location",
    value: "Birgunj, Madhesh, Nepal",
    description:
      "Visit our store for products, quotation and direct consultation.",
    type: "location",
  },
  {
    icon: FaWhatsapp,
    title: "Chat on WhatsApp",
    value: PHONE_NUMBER,
    description: "Get instant support, product details and quotations.",
    type: "whatsapp",
  },
  {
    icon: Phone,
    title: "Call Us",
    value: PHONE_NUMBER,
    description: "Mon – Sat, 9:00 AM – 6:00 PM",
    type: "phone",
  },
  {
    icon: Mail,
    title: "Email Us",
    value: EMAIL_ADDRESS,
    description: "Send your inquiry and we'll get back to you.",
    type: "email",
  },
];

const benefits = [
  {
    icon: Headphones,
    title: "Quick Response",
    text: "We reply as soon as possible",
  },
  {
    icon: ShieldCheck,
    title: "Reliable Support",
    text: "Expert product guidance",
  },
  {
    icon: Users,
    title: "Dedicated Team",
    text: "Always ready to help",
  },
];

export default function Contact() {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setSubmitted(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const number = WHATSAPP_NUMBER.replace(/\D/g, "");

    if (!number) {
      setSubmitted(true);
      return;
    }

    const message = [
      "Hello Rahul Surgical House!",
      "",
      `Name: ${form.fullName}`,
      `Phone: ${form.phone}`,
      `Email: ${form.email || "Not provided"}`,
      `Subject: ${form.subject}`,
      "",
      `Message: ${form.message}`,
    ].join("\n");

    window.open(
      `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleContactCard = (type) => {
    if (type === "location") {
      window.open(
        "https://www.google.com/maps/search/?api=1&query=Birgunj%2C+Madhesh%2C+Nepal",
        "_blank",
        "noopener,noreferrer"
      );
    }

    if (type === "whatsapp") {
      window.open(whatsappLink(), "_blank", "noopener,noreferrer");
    }

    if (type === "phone" && !PHONE_NUMBER.includes("X")) {
      window.location.href = `tel:${PHONE_NUMBER.replace(/\s/g, "")}`;
    }

    if (type === "email") {
      window.location.href = `mailto:${EMAIL_ADDRESS}`;
    }
  };

  return (
    <div className="contact-page">
      {/* CONTACT HERO */}
      <section
        className="contact-hero"
        style={{
          backgroundImage: 'url("/contact.png")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="contact-hero-inner">
          <div className="contact-hero-copy">
            <span className="contact-eyebrow">CONTACT US</span>

            <h1>
              Get in Touch
              <br />
              <span>We're Here to Help</span>
            </h1>

            <p>
              Have questions about our products, need a quotation, or
              want to place a bulk order? Our team is ready to assist
              you. Reach out to us anytime — we'll get back to you as
              soon as possible.
            </p>

            <div className="contact-hero-benefits">
              {benefits.map(({ icon: Icon, title, text }) => (
                <div className="contact-hero-benefit" key={title}>
                  <span className="contact-benefit-icon">
                    <Icon size={22} strokeWidth={2.2} />
                  </span>

                  <span className="contact-benefit-copy">
                    <strong>{title}</strong>
                    <small>{text}</small>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="contact-hero-art">
            <div className="contact-hero-art-overlay" />

            <div className="contact-floating-card contact-floating-support">
              <span className="contact-floating-icon">
                <Headphones size={25} />
              </span>
              <span>
                <strong>We're always</strong>
                <strong>here for you</strong>
              </span>
            </div>

            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-floating-card contact-floating-whatsapp"
            >
              <FaWhatsapp size={26} />
              <span>
                <strong>Chat with us</strong>
                <strong>on WhatsApp</strong>
              </span>
            </a>

            <div className="contact-handwritten">
              Your Healthcare
              <br />
              Supply Partner
              <span />
            </div>

            <span className="contact-hero-plus">+</span>
          </div>
        </div>
      </section>

      {/* MAIN CONTACT CONTENT */}
      <section className="contact-main">
        {/* LEFT: CONTACT INFORMATION */}
        <div className="contact-info-column">
          {contactCards.map(
            ({ icon: Icon, title, value, description, type }) => (
              <button
                type="button"
                className={`contact-info-card contact-info-${type}`}
                key={title}
                onClick={() => handleContactCard(type)}
              >
                <span className="contact-info-icon">
                  <Icon size={24} />
                </span>

                <span className="contact-info-content">
                  <strong>{title}</strong>
                  <b>{value}</b>
                  <small>{description}</small>
                </span>

                <ChevronRight className="contact-info-arrow" size={19} />
              </button>
            )
          )}
        </div>

        {/* CENTER: CONTACT FORM */}
        <div className="contact-form-card">
          <div className="contact-form-heading">
            <span className="contact-form-eyebrow">
              <span />
              SEND US A MESSAGE
            </span>

            <h2>Contact Form</h2>
            <p>
              Fill out the form below and our team will get back to you
              soon.
            </p>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-form-row">
              <label>
                <span>
                  Full Name <i>*</i>
                </span>

                <div className="contact-input-wrap">
                  <Users size={16} />
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={updateField}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </div>
              </label>

              <label>
                <span>
                  Phone Number <i>*</i>
                </span>

                
<div className="contact-input-wrap contact-phone-wrap">
  <Phone size={16} />

  <span className="contact-country-code">+977</span>

  <input
    name="phone"
    type="tel"
    value={form.phone}
    onChange={updateField}
    placeholder="Enter your phone number"
    autoComplete="tel-national"
    inputMode="numeric"
    maxLength={10}
    required
  />
</div>

              </label>
            </div>

            <label>
              <span>Email Address</span>

              <div className="contact-input-wrap">
                <Mail size={16} />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="Enter your email address"
                  autoComplete="email"
                />
              </div>
            </label>

            <label>
              <span>
                Subject <i>*</i>
              </span>

              <div className="contact-input-wrap">
                <List size={16} />
                <select
                  name="subject"
                  value={form.subject}
                  onChange={updateField}
                  required
                >
                  <option value="">Select a subject</option>
                  <option value="Product Inquiry">Product Inquiry</option>
                  <option value="Request a Quotation">
                    Request a Quotation
                  </option>
                  <option value="Bulk Order">Bulk Order</option>
                  <option value="Product Availability">
                    Product Availability
                  </option>
                  <option value="Delivery Inquiry">Delivery Inquiry</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </label>

            <label>
              <span>
                Message <i>*</i>
              </span>

              <div className="contact-input-wrap contact-message-wrap">
                <MessageCircle size={16} />
                <textarea
                  name="message"
                  value={form.message}
                  onChange={updateField}
                  placeholder="Write your message here..."
                  rows={4}
                  required
                />
              </div>
            </label>

            {submitted && (
              <p className="contact-form-notice">
                Add your WhatsApp number to WHATSAPP_NUMBER at the top
                of Contact.jsx to send inquiries directly to your shop.
              </p>
            )}

            <button type="submit" className="contact-submit-button">
              <Send size={17} />
              Send Message
            </button>
          </form>
        </div>

        {/* RIGHT: MAP, HOURS AND HELP */}
        <div className="contact-right-column">
          <div className="contact-map-card">
            <iframe
              title="Rahul Surgical House location in Birgunj, Nepal"
              src="https://maps.google.com/maps?q=Birgunj%2C%20Madhesh%2C%20Nepal&t=&z=13&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />

            <a
              className="contact-map-expand"
              href="https://www.google.com/maps/search/?api=1&query=Birgunj%2C+Madhesh%2C+Nepal"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open location in Google Maps"
            >
              <Maximize2 size={17} />
            </a>

            <div className="contact-map-label">
              <MapPin size={18} />
              <span>
                <strong>Rahul Surgical House</strong>
                <small>Birgunj, Madhesh, Nepal</small>
              </span>
            </div>
          </div>

          <div className="contact-hours-card">
            <div className="contact-hours-heading">
              <span className="contact-hours-icon">
                <Clock3 size={21} />
              </span>
              <h3>Our Working Hours</h3>
            </div>

            <div className="contact-hours-row contact-hours-weekday">
              <CalendarDays size={16} />
              <strong>Sunday - Friday</strong>
              <span>9:00 AM - 6:00 PM</span>
            </div>

            <div className="contact-hours-row contact-hours-saturday">
              <CalendarDays size={16} />
              <strong>Saturday</strong>
              <span>9:00 AM - 2:30 PM</span>
            </div>
          </div>

          <div className="contact-help-card">
            <div className="contact-help-avatar">
              <Headphones size={39} />
            </div>

            <div className="contact-help-content">
              <h3>Need Immediate Assistance?</h3>
              <p>
                Chat with our team on WhatsApp for quick responses.
              </p>

              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-help-button"
              >
                <FaWhatsapp size={17} />
                Chat on WhatsApp
                <ExternalLink size={14} />
              </a>
            </div>

            <span className="contact-help-plus">+</span>
            <span className="contact-help-plus contact-help-plus-two">
              +
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
