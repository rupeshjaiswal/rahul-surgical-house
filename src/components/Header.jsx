
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import {
  Search,
  ShoppingCart,
  Cross,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import "./Header.css";

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();

  // Add your WhatsApp number with Nepal's country code.
  // Example: 97798XXXXXXXX
  const whatsappNumber = "+977 9845857471";

  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}`
    : "/contact";

  const scrollToCategories = () => {
    const section = document.querySelector(".categories-strip");

    if (!section) return;

    const headerHeight =
      document.querySelector(".site-header")
        ?.getBoundingClientRect().height || 0;

    const position =
      window.scrollY +
      section.getBoundingClientRect().top -
      headerHeight -
      10;

    window.scrollTo({
      top: Math.max(0, position),
      behavior: "smooth",
    });
  };

  useEffect(() => {
    if (
      location.pathname !== "/" ||
      location.hash !== "#categories"
    ) {
      return;
    }

    const timer = window.setTimeout(scrollToCategories, 250);
    return () => window.clearTimeout(timer);
  }, [location.pathname, location.hash]);

  const handleHomeClick = (event) => {
    event.preventDefault();

    if (location.pathname !== "/" || location.hash) {
      navigate("/", { replace: true });
    }

    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  const handleCategoriesClick = (event) => {
    event.preventDefault();

    if (
      location.pathname !== "/" ||
      location.hash !== "#categories"
    ) {
      navigate("/#categories");
    }

    window.setTimeout(scrollToCategories, 100);
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const searchValue = event.currentTarget.elements.search.value.trim();

    navigate(
      `/products?search=${encodeURIComponent(searchValue)}`
    );
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          className="brand"
          to="/"
          onClick={handleHomeClick}
          aria-label="Rahul Surgical House home"
        >
          <span className="brand-symbol">
            <Cross size={31} strokeWidth={3} />
          </span>

          <span className="brand-text">
            <strong>
              Rahul <span>Surgical House</span>
            </strong>
            <small>SURGICAL &amp; MEDICAL SUPPLIES</small>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            onClick={handleHomeClick}
            className={() =>
              location.pathname === "/" &&
              location.hash !== "#categories"
                ? "active"
                : ""
            }
          >
            Home
          </NavLink>

          <NavLink to="/products">Products</NavLink>

          <a
            href="/#categories"
            className={`category-nav-link ${
              location.pathname === "/" &&
              location.hash === "#categories"
                ? "active"
                : ""
            }`}
            onClick={handleCategoriesClick}
          >
            Categories
          </a>

          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>

        <div className="header-actions">
          <form className="search-box" onSubmit={handleSearch}>
            <Search
              size={18}
              className="search-leading-icon"
            />

            <input
              name="search"
              type="search"
              placeholder="Search surgical instruments..."
              aria-label="Search products"
            />

            <button type="submit" aria-label="Search products">
              <Search size={18} />
            </button>
          </form>

          <Link
            className="header-icon cart-icon"
            to="/products"
            aria-label="Shopping cart"
            title="Shopping cart"
          >
            <ShoppingCart size={23} />
            <span className="cart-count">0</span>
          </Link>

          <a
            className="header-whatsapp"
            href={whatsappUrl}
            target={whatsappNumber ? "_blank" : undefined}
            rel={whatsappNumber ? "noopener noreferrer" : undefined}
          >
            <FaWhatsapp size={18} />
            <span>Order on WhatsApp</span>
          </a>
        </div>
      </div>
    </header>
  );
}
