
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import {
  ArrowRight,
  Heart,
  Grid2X2,
  List,
  Star,
  X,
  ChevronLeft,
  ChevronRight,
  Share2,
  ShoppingCart,
  Maximize2,
  Search,
  ShieldCheck,
  Settings,
  Truck,
  Package,
  Info,
} from "lucide-react";
import "./Products.css";

// Category images are used when a product has no usable image.
function getProductImage(category = "") {
  const categoryImages = {
    "Surgical Instruments": "/surgical-instruments.png",
    "Medical Consumables": "/medical-consumables.png",
    "Wound Care": "/wound-care.png",
    "Patient Care": "/patient-care.png",
    "Diagnostic Equipment": "/diagnostic-equipment.png",
    "Hospital Supplies": "/hospital-supplies.png",
    "Sterilization & PPE": "/sterilization-ppe.png",
    "Emergency & Trauma": "/emergency-trauma.png",
    "Laboratory Equipment": "/laboratory-equipment.png",
  };

  return categoryImages[category] || "/surgical-instruments.png";
}

// Enter the shop's Nepal WhatsApp number using digits only.
// Example: 97798XXXXXXXX
const WHATSAPP_NUMBER = "+977 9845857471";

function WhatsAppIcon({ size = 21 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20.52 3.48A11.85 11.85 0 0 0 12.08 0C5.5 0 .14 5.35.14 11.93c0 2.1.55 4.16 1.6 5.98L.05 24l6.25-1.64a11.93 11.93 0 0 0 5.78 1.47h.01c6.58 0 11.94-5.35 11.94-11.93c0-3.19-1.24-6.19-3.51-8.42ZM12.09 21.8a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.46 4.45-9.9 9.92-9.9a9.84 9.84 0 0 1 7.01 2.9 9.84 9.84 0 0 1 2.9 7.01c0 5.46-4.45 9.9-9.91 9.9Zm5.44-7.41c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.88-.78-1.47-1.74-1.64-2.04-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"
        fill="currentColor"
      />
    </svg>
  );
}

function makeWhatsAppUrl(product, quantity) {
  const message = [
    "Hello Rahul Surgical House,",
    "",
    `I am interested in: ${product.name}`,
    `Category: ${product.category}`,
    `Quantity: ${quantity}`,
    "",
    "Please share the quotation, availability, and product details.",
  ].join("\n");

  const number = WHATSAPP_NUMBER.replace(/\D/g, "");
  const baseUrl = number
    ? `https://wa.me/${number}`
    : "https://wa.me/";

  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

function firstValidImage(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return "";
}

// Normalize Firestore data for the product UI.
function normalizeProduct(item) {
  const data = item.data();
  const category = data.category || "Other";
  const fallbackImage = getProductImage(category);

  const savedImages = Array.isArray(data.images)
    ? data.images
        .map((image) => {
          if (typeof image === "string") {
            return image.trim();
          }

          if (image && typeof image === "object") {
            return firstValidImage(
              image.url,
              image.imageUrl,
              image.src,
              image.downloadURL
            );
          }

          return "";
        })
        .filter(Boolean)
    : [];

  const primaryImage = firstValidImage(
    data.imageUrl,
    data.imageURL,
    data.image,
    data.photoURL,
    data.photoUrl,
    data.productImage,
    data.thumbnail,
    data.thumbnailUrl,
    savedImages[0],
    fallbackImage
  );

  const images = [
    primaryImage,
    ...savedImages.filter((image) => image !== primaryImage),
  ];

  return {
    id: item.id,
    name: data.name || "Unnamed Product",
    category,
    price: Number(data.price || 0),
    stock: Number(data.stock ?? 0),
    image: primaryImage,
    images,
    fallbackImage,
    description:
      String(data.description || data.shortDescription || "").trim() ||
      `${data.name || "This product"} is available from Rahul Surgical House. Contact us for product details and a quotation.`,
    rating: Number(data.rating || 0),
    reviews: Number(data.reviews || 0),
    sold: Number(data.sold || 0),
    badge: data.badge || "",
  };
}

export default function Products() {
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [favorites, setFavorites] = useState([]);
  const [sortBy, setSortBy] = useState("latest");
  const [view, setView] = useState("grid");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Listen to the existing Firestore collection in real time.
  useEffect(() => {
    const productsRef = collection(db, "products");

    const unsubscribe = onSnapshot(
      productsRef,
      (snapshot) => {
        const productList = snapshot.docs.map(normalizeProduct);
        setProducts(productList);
        setProductsLoading(false);
        setProductsError("");
      },
      (error) => {
        console.error("Error loading public products:", error);
        setProductsError(
          "Unable to load products right now. Please check your connection or try again later."
        );
        setProductsLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const searchQuery = (searchParams.get("search") || "")
    .trim()
    .toLowerCase();

  const categoryQuery = (searchParams.get("category") || "")
    .trim()
    .toLowerCase();

  const sortedProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery) {
      result = result.filter((product) =>
        [product.name, product.category, product.description].some(
          (value) =>
            String(value || "").toLowerCase().includes(searchQuery)
        )
      );
    }

    if (categoryQuery) {
      result = result.filter(
        (product) =>
          String(product.category || "").toLowerCase() === categoryQuery
      );
    }

    if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, searchQuery, categoryQuery, sortBy]);

  const toggleFavorite = (id) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const openProductDetails = (product) => {
    setSelectedProduct(product);
    setActiveImage(0);
    setQuantity(1);
  };

  const closeProductDetails = () => {
    setSelectedProduct(null);
    setActiveImage(0);
    setQuantity(1);
  };

  const productImages = selectedProduct
    ? selectedProduct.images?.length
      ? selectedProduct.images
      : [selectedProduct.image || selectedProduct.fallbackImage]
    : [];

  const changeImage = (direction) => {
    setActiveImage((current) => {
      if (!productImages.length) return 0;

      return (
        (current + direction + productImages.length) %
        productImages.length
      );
    });
  };

  // Keyboard controls and page scroll locking for the details modal.
  useEffect(() => {
    if (!selectedProduct) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeProductDetails();
      if (event.key === "ArrowRight") changeImage(1);
      if (event.key === "ArrowLeft") changeImage(-1);
    };

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProduct, productImages.length]);

  const shareProduct = async () => {
    if (!selectedProduct) return;

    const shareData = {
      title: selectedProduct.name,
      text: `${selectedProduct.name} — contact Rahul Surgical House for a quotation.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          `${shareData.title}\n${shareData.text}\n${shareData.url}`
        );

        window.alert("Product details copied.");
      } else {
        window.alert(`${shareData.title}\n${shareData.text}`);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Unable to share product:", error);
      }
    }
  };

  const handleProductImageError = (event, product) => {
    const imageElement = event.currentTarget;

    if (
      imageElement.dataset.fallbackApplied !== "true" &&
      product.fallbackImage &&
      imageElement.src !==
        new URL(product.fallbackImage, window.location.origin).href
    ) {
      imageElement.dataset.fallbackApplied = "true";
      imageElement.src = product.fallbackImage;
      return;
    }

    imageElement.style.visibility = "hidden";
  };

  return (
    <>
      <section className="products-section" id="all-products">
        <div className="products-heading">
          <div className="products-title">
            <span className="products-heading-accent" />
            <h1>
              {categoryQuery
                ? searchParams.get("category")
                : searchQuery
                ? "Search Results"
                : "All Products"}
            </h1>
          </div>

          <div className="products-toolbar">
            <span className="products-count">
              Showing {sortedProducts.length} of {products.length} products
            </span>

            <label className="products-sort">
              <span>Sort by:</span>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Sort products"
              >
                <option value="latest">Latest</option>
                <option value="rating">Top Rated</option>
              </select>
            </label>

            <div className="products-view-controls">
              <button
                type="button"
                className={view === "grid" ? "active" : ""}
                onClick={() => setView("grid")}
                aria-label="Grid view"
                title="Grid view"
              >
                <Grid2X2 size={17} />
              </button>

              <button
                type="button"
                className={view === "list" ? "active" : ""}
                onClick={() => setView("list")}
                aria-label="List view"
                title="List view"
              >
                <List size={18} />
              </button>
            </div>
          </div>
        </div>

        {(searchQuery || categoryQuery) && (
          <div className="products-active-filter">
            <div className="filter-result-info">
              <span className="filter-result-icon">
                <Search size={19} />
              </span>

              <div className="filter-result-text">
                <span className="filter-result-label">
                  {categoryQuery
                    ? "Browsing category"
                    : "Your search results"}
                </span>

                <strong>
                  {categoryQuery
                    ? searchParams.get("category")
                    : searchParams.get("search")}
                </strong>

                <span className="filter-result-count">
                  {sortedProducts.length}{" "}
                  {sortedProducts.length === 1 ? "product" : "products"} found
                </span>
              </div>
            </div>

            <Link className="clear-filter-button" to="/products">
              <X size={15} />
              Clear filter
            </Link>
          </div>
        )}

        {productsLoading ? (
          <div
            className="no-products-message"
            role="status"
            aria-live="polite"
          >
            <p>Loading products...</p>
          </div>
        ) : productsError ? (
          <div className="no-products-message" role="alert">
            <h2>Products could not be loaded</h2>
            <p>{productsError}</p>
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="no-products-message">
            <SearchIconFallback />
            <h2>No products found</h2>
            <p>Try another product name or select a different category.</p>
            <Link to="/products">View all products</Link>
          </div>
        ) : (
          <div
            className={`products-grid ${
              view === "list" ? "products-list-view" : ""
            }`}
          >
            {sortedProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image-area">
                  {product.badge && (
                    <span
                      className={`product-badge badge-${product.badge
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {product.badge}
                    </span>
                  )}

                  <button
                    type="button"
                    className={`product-favorite ${
                      favorites.includes(product.id) ? "favorited" : ""
                    }`}
                    onClick={() => toggleFavorite(product.id)}
                    aria-label={
                      favorites.includes(product.id)
                        ? `Remove ${product.name} from favorites`
                        : `Add ${product.name} to favorites`
                    }
                  >
                    <Heart
                      size={17}
                      fill={
                        favorites.includes(product.id)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>

                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    onError={(event) =>
                      handleProductImageError(event, product)
                    }
                  />
                </div>

                <div className="product-card-content">
                  <Link
                    className="product-category"
                    to={`/products?category=${encodeURIComponent(
                      product.category
                    )}`}
                  >
                    {product.category}
                  </Link>

                  <h2>{product.name}</h2>

                  <div className="product-rating">
                    <span
                      className="product-stars"
                      aria-label={`${product.rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={14}
                          fill={
                            star <= Math.round(product.rating)
                              ? "currentColor"
                              : "none"
                          }
                          strokeWidth={1.5}
                        />
                      ))}
                    </span>

                    <span>{Number(product.rating || 0).toFixed(1)}</span>
                    <span>({product.reviews})</span>
                  </div>

                  <p className="product-description">
                    {product.description}
                  </p>

                  <div className="product-inquiry-label">
                    <span className="inquiry-status-dot" />
                    <span>Price on Request</span>
                  </div>

                  <div className="product-actions">
                    <button
                      type="button"
                      className="product-details-button"
                      onClick={() => openProductDetails(product)}
                    >
                      View Details
                    </button>

                    <a
                      className="product-whatsapp-button"
                      href={makeWhatsAppUrl(product, 1)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <WhatsAppIcon size={16} />
                      Request a Quote
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {!searchQuery && !categoryQuery && (
          <div className="products-bottom-link">
            <Link to="/#categories">
              Explore Categories <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </section>

      {/* ======================================
          PRODUCT DETAILS MODAL
          ====================================== */}

      {selectedProduct && (
        <div
          className="product-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeProductDetails();
            }
          }}
        >
          <div
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedProduct.name} details`}
          >
            <button
              type="button"
              className="product-modal-close"
              onClick={closeProductDetails}
              aria-label="Close product details"
            >
              <X size={21} />
            </button>

            {/* LEFT: PRODUCT IMAGE GALLERY */}

            <div className="product-modal-gallery">
              <div className="product-modal-main-image">
                <img
                  key={`${selectedProduct.id}-${activeImage}`}
                  src={
                    productImages[activeImage] ||
                    selectedProduct.fallbackImage
                  }
                  alt={selectedProduct.name}
                  onError={(event) =>
                    handleProductImageError(event, selectedProduct)
                  }
                />

                {productImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="product-image-nav previous"
                      onClick={() => changeImage(-1)}
                      aria-label="Previous image"
                    >
                      <ChevronLeft size={23} />
                    </button>

                    <button
                      type="button"
                      className="product-image-nav next"
                      onClick={() => changeImage(1)}
                      aria-label="Next image"
                    >
                      <ChevronRight size={23} />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  className="product-image-expand"
                  onClick={() =>
                    window.open(
                      productImages[activeImage] ||
                        selectedProduct.fallbackImage,
                      "_blank",
                      "noopener,noreferrer"
                    )
                  }
                  aria-label="Open full-size image"
                  title="View full-size image"
                >
                  <Maximize2 size={19} />
                </button>

                <span className="product-image-counter">
                  {activeImage + 1} / {Math.max(productImages.length, 1)}
                </span>
              </div>

              <div className="product-modal-thumbnails">
                {(
                  productImages.length
                    ? productImages
                    : [selectedProduct.fallbackImage]
                ).map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    className={activeImage === index ? "active" : ""}
                    onClick={() => setActiveImage(index)}
                    aria-label={`View image ${index + 1}`}
                  >
                    <img
                      src={image}
                      alt={`${selectedProduct.name} ${index + 1}`}
                    />
                  </button>
                ))}
              </div>

              <div className="product-gallery-caption">
                <ShieldCheck size={17} />
                <span>
                  Quality medical supplies from Rahul Surgical House
                </span>
              </div>
            </div>

            {/* RIGHT: PRODUCT DETAILS */}

            <div className="product-modal-info">
              <div className="product-modal-topline">
                <Link
                  className="product-modal-category"
                  to={`/products?category=${encodeURIComponent(
                    selectedProduct.category
                  )}`}
                  onClick={closeProductDetails}
                >
                  <Package size={15} />
                  {selectedProduct.category}
                </Link>

                <span
                  className={`product-modal-stock ${
                    Number(selectedProduct.stock) > 0
                      ? ""
                      : "out-of-stock"
                  }`}
                >
                  <span />
                  {Number(selectedProduct.stock) > 0
                    ? "In Stock"
                    : "Out of Stock"}
                </span>
              </div>

              <h2>{selectedProduct.name}</h2>

              <p className="product-modal-intro">
                {selectedProduct.description ||
                  "Contact Rahul Surgical House for product details, availability, and a quotation."}
              </p>

              {/* FEATURE CARDS */}

              <div className="product-modal-features">
                <div className="product-feature-card">
                  <ShieldCheck size={23} />
                  <span>Quality</span>
                  <small>Materials</small>
                </div>

                <div className="product-feature-card">
                  <Settings size={23} />
                  <span>Reliable</span>
                  <small>Products</small>
                </div>

                <div className="product-feature-card">
                  <Truck size={23} />
                  <span>Fast</span>
                  <small>Supply</small>
                </div>

                <div className="product-feature-card">
                  <Package size={23} />
                  <span>Suitable for</span>
                  <small>Medical Use</small>
                </div>
              </div>

              {/* PRICE AND QUOTATION */}

              <div className="product-modal-price-row">
                <div className="product-modal-price">
                  <span>Price</span>
                  <strong>Price on Request</strong>
                  <small>
                    Contact us for current pricing and availability.
                  </small>
                </div>

                <div className="product-modal-quote-note">
                  <Info size={17} />
                  <span>
                    For bulk orders or special pricing, please request a
                    quote.
                  </span>
                </div>
              </div>

              {/* QUANTITY AND DELIVERY */}

              <div className="product-modal-quantity-box">
                <div className="product-modal-quantity">
                  <strong>Quantity</strong>

                  <div className="product-quantity-control">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((current) =>
                          Math.max(1, current - 1)
                        )
                      }
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>

                    <span>{quantity}</span>

                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((current) => current + 1)
                      }
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="product-modal-delivery">
                  <span className="product-delivery-icon">
                    <Truck size={22} />
                  </span>

                  <div>
                    <strong>Ask About Availability</strong>
                    <small>Delivery options across Nepal</small>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS */}

              <div className="product-modal-actions">
                <a
                  className={`product-modal-whatsapp ${
                    Number(selectedProduct.stock) <= 0
                      ? "is-disabled"
                      : ""
                  }`}
                  href={makeWhatsAppUrl(selectedProduct, quantity)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => {
                    if (Number(selectedProduct.stock) <= 0) {
                      event.preventDefault();
                    }
                  }}
                  aria-disabled={Number(selectedProduct.stock) <= 0}
                >
                  <WhatsAppIcon size={23} />
                  <span>Request a Quote on WhatsApp</span>
                  <ChevronRight size={20} />
                </a>

                <button
                  type="button"
                  className="product-modal-continue"
                  onClick={closeProductDetails}
                >
                  <ShoppingCart size={20} />
                  <span>Continue Shopping</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function SearchIconFallback() {
  return (
    <div
      aria-hidden="true"
      style={{
        fontSize: "28px",
        color: "#0878ff",
        marginBottom: "10px",
      }}
    >
      ⌕
    </div>
  );
}
