
import { Link } from "react-router-dom";
import { Plus, MapPin, ExternalLink } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
} from "react-icons/fa";
import "./Footer.css";

const quickLinks = [
  { label: "Home", path: "/" },
  { label: "Products", path: "/products" },
  { label: "Categories", path: "/categories" },
  { label: "Brands", path: "/brands" },
  { label: "About Us", path: "/about" },
  { label: "Contact", path: "/contact" },
];

const socialLinks = [
  {
    label: "Facebook",
    icon: FaFacebookF,
    url: "https://www.facebook.com/",
    className: "footer-facebook",
  },
  {
    label: "Instagram",
    icon: FaInstagram,
    url: "https://www.instagram.com/",
    className: "footer-instagram",
  },
  {
    label: "YouTube",
    icon: FaYoutube,
    url: "https://www.youtube.com/",
    className: "footer-youtube",
  },
  {
    label: "LinkedIn",
    icon: FaLinkedinIn,
    url: "https://www.linkedin.com/",
    className: "footer-linkedin",
  },
];

export default function Footer() {
  return (
    <footer className="shop-footer">
      <div className="shop-footer-main">
        {/* BRAND AND SOCIAL ICONS */}
        <div className="footer-brand-column">
          <Link to="/" className="footer-brand" aria-label="Rahul Surgical House home">
            <span className="footer-brand-icon">
              <Plus size={38} strokeWidth={3.5} />
            </span>

            <span className="footer-brand-text">
              <span className="footer-brand-name">
                Rahul <span>Surgical House</span>
              </span>
              <span className="footer-brand-tagline">
                SURGICAL &amp; MEDICAL SUPPLIES
              </span>
            </span>
          </Link>

          <div className="footer-socials">
            {socialLinks.map(({ label, icon: Icon, url, className }) => (
              <a
                key={label}
                href={url}
                className={`footer-social-icon ${className}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
              >
                <Icon size={19} />
              </a>
            ))}
          </div>
        </div>

        {/* QUICK LINKS */}
        <div className="footer-links-column">
          <h3>Quick Links</h3>

          <nav className="footer-quick-links" aria-label="Footer navigation">
            {quickLinks.map((item, index) => (
              <span className="footer-link-item" key={item.path}>
                {index > 0 && (
                  <span className="footer-link-divider" aria-hidden="true">
                    |
                  </span>
                )}

                <Link to={item.path}>{item.label}</Link>
              </span>
            ))}
          </nav>
        </div>

        {/* LOCATION */}
        <div className="footer-location-column">
          <h3>Location</h3>

          <a
            className="footer-location-link"
            href="https://www.google.com/maps?q=27.0064772,84.8720465"
            target="_blank"
            rel="noopener noreferrer"
          >
            <MapPin size={28} fill="currentColor" strokeWidth={2.5} />
            <span>Birgunj, Madhesh, Nepal</span>
          </a>
        </div>
      </div>

      {/* COPYRIGHT BAR */}
      <div className="shop-footer-bottom">
        <p>
          © {new Date().getFullYear()} Rahul Surgical House. All rights
          reserved.
        </p>

        <Link to="/admin" className="footer-admin-link">
          Admin Portal <ExternalLink size={17} strokeWidth={2.5} />
        </Link>
      </div>
    </footer>
  );
}
