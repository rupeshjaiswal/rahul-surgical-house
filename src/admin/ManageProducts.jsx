
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  X,
  UploadCloud,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Stethoscope,
  Scissors,
  Building2,
  ShieldCheck,
  HeartPulse,
} from "lucide-react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import "./ManageProducts.css";

// =====================================================
// Configuration
// =====================================================
const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const PAGE_SIZE = 6;

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const categories = [
  "Surgical Instruments",
  "Medical Consumables",
  "Wound Care",
  "Patient Care",
  "Diagnostic Equipment",
  "Hospital Supplies",
  "Sterilization & PPE",
  "Emergency & Trauma",
  "Laboratory Equipment",
];

const emptyForm = {
  name: "",
  category: "",
  price: "",
  discountPrice: "",
  stock: "",
  shortDescription: "",
  description: "",
  images: [],
  featured: false,
};

// =====================================================
// Helper functions
// =====================================================

// Format prices consistently using Nepalese number formatting.
function formatPrice(price) {
  if (price === null || price === undefined || price === "") {
    return null;
  }

  const number = Number(price);

  if (!Number.isFinite(number)) {
    return null;
  }

  return `NPR ${number.toLocaleString("en-NP")}`;
}

// Determine availability from the saved stock quantity.
function getStockStatus(stock) {
  if (stock === null || stock === undefined || stock === "") {
    return {
      label: "In Stock",
      className: "in-stock",
    };
  }

  const quantity = Number(stock);

  if (!Number.isFinite(quantity) || quantity <= 0) {
    return {
      label: "Out of Stock",
      className: "out-of-stock",
    };
  }

  if (quantity < 5) {
    return {
      label: "Low Stock",
      className: "low-stock",
    };
  }

  return {
    label: "In Stock",
    className: "in-stock",
  };
}

// Return a visual class based on the product category.
function getCategoryStyle(category = "") {
  const value = category.toLowerCase();

  if (value.includes("diagnostic")) return "diagnostic";
  if (value.includes("surgical")) return "surgical";
  if (value.includes("hospital")) return "hospital";
  if (value.includes("wound")) return "wound";
  if (value.includes("patient")) return "patient";
  if (value.includes("sterilization")) return "sterilization";
  if (value.includes("emergency")) return "emergency";
  if (value.includes("laboratory")) return "laboratory";

  return "consumables";
}

// Display a category-specific icon.
function CategoryIcon({ category = "" }) {
  const value = category.toLowerCase();
  const props = { size: 14, strokeWidth: 2.5 };

  if (value.includes("diagnostic")) return <Stethoscope {...props} />;
  if (value.includes("surgical")) return <Scissors {...props} />;
  if (value.includes("hospital")) return <Building2 {...props} />;
  if (value.includes("wound")) return <HeartPulse {...props} />;
  if (value.includes("patient")) return <Stethoscope {...props} />;
  if (value.includes("sterilization")) return <ShieldCheck {...props} />;

  return <Package {...props} />;
}

// Upload an image to Cloudinary and return its permanent URL.
async function uploadToCloudinary(file) {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error(
      "Cloudinary is not configured. Check VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET."
    );
  }

  const uploadData = new FormData();
  uploadData.append("file", file);
  uploadData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: uploadData,
    }
  );

  const result = await response.json();

  if (!response.ok || !result.secure_url) {
    throw new Error(
      result.error?.message || "Image upload failed. Please try again."
    );
  }

  return result.secure_url;
}

// =====================================================
// Manage Products Page
// =====================================================
export default function ManageProducts() {
  // Product inventory and table state.
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Add/Edit form state.
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  // Custom delete confirmation state.
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Page and form feedback.
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Keep product data synchronized with Firestore.
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setProducts(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))
        );

        setLoading(false);
      },
      (err) => {
        console.error("Error loading products:", err);
        setError(
          "Unable to load products. Check Firebase configuration and Firestore rules."
        );
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  // Search by product name, category, or SKU without displaying the SKU.
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const searchableText = [
        product.name,
        product.category,
        product.sku,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [products, search]);

  // Calculate pagination from the filtered product list.
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE)
  );

  // Keep the page number valid when searching or deleting products.
  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;

    return filteredProducts.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredProducts, currentPage]);

  const firstItem =
    filteredProducts.length === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1;

  const lastItem = Math.min(
    currentPage * PAGE_SIZE,
    filteredProducts.length
  );

  // Update one form field without replacing the other values.
  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // Prepare a blank form for creating a product.
  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm, images: [] });
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  // Load existing product information into the edit form.
  function openEditForm(product) {
    const savedImages = Array.isArray(product.images)
      ? product.images.filter(
          (image) => typeof image === "string" && image
        )
      : product.image
        ? [product.image]
        : [];

    setEditingId(product.id);

    setForm({
      name: product.name || "",
      category: product.category || "",
      price:
        product.price !== undefined && product.price !== null
          ? String(product.price)
          : "",
      discountPrice:
        product.discountPrice !== undefined &&
        product.discountPrice !== null
          ? String(product.discountPrice)
          : "",
      stock:
        product.stock !== undefined && product.stock !== null
          ? String(product.stock)
          : "",
      shortDescription: product.shortDescription || "",
      description: product.description || "",
      images: savedImages.map((src, index) => ({
        src,
        name: `Product image ${index + 1}`,
      })),
      featured: Boolean(product.featured),
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  // Validate and upload selected product images.
  async function handleImageSelection(event) {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = "";

    if (!selectedFiles.length) return;

    setError("");
    setSuccess("");

    const availableSlots = MAX_IMAGES - form.images.length;

    if (availableSlots <= 0) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    if (selectedFiles.length > availableSlots) {
      setError(
        `You can add only ${availableSlots} more image(s). The maximum is ${MAX_IMAGES}.`
      );
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        setError("Please select JPG, PNG, or WebP images.");
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setError(`${file.name} exceeds the 5 MB limit.`);
        return;
      }
    }

    setUploadingImages(true);

    try {
      const uploadedImages = [];

      for (const file of selectedFiles) {
        const url = await uploadToCloudinary(file);

        uploadedImages.push({
          src: url,
          name: file.name,
        });
      }

      setForm((current) => ({
        ...current,
        images: [...current.images, ...uploadedImages].slice(
          0,
          MAX_IMAGES
        ),
      }));

      setSuccess("Image upload completed successfully.");
    } catch (err) {
      console.error("Image upload failed:", err);
      setError(err.message || "Unable to upload images.");
    } finally {
      setUploadingImages(false);
    }
  }

  // Remove an image from the current form.
  function removeImage(index) {
    setForm((current) => ({
      ...current,
      images: current.images.filter(
        (_, imageIndex) => imageIndex !== index
      ),
    }));
  }

  // Validate form values and save the product to Firestore.
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Please enter a product name.");
      return;
    }

    if (form.images.length === 0) {
      setError("Please upload at least one product image.");
      return;
    }

    if (uploadingImages) {
      setError("Please wait until all images finish uploading.");
      return;
    }

    const optionalNumbers = [
      ["Price", form.price],
      ["Discount price", form.discountPrice],
      ["Stock quantity", form.stock],
    ];

    for (const [label, value] of optionalNumbers) {
      if (value === "") continue;

      const number = Number(value);

      if (!Number.isFinite(number) || number < 0) {
        setError(`${label} must be a valid non-negative number.`);
        return;
      }

      if (label === "Stock quantity" && !Number.isInteger(number)) {
        setError("Stock quantity must be a whole number.");
        return;
      }
    }

    const images = form.images.map((image) => image.src);

    // Preserve the existing Firestore field names for compatibility.
    const productData = {
      name: form.name.trim(),
      category: form.category || "",
      price: form.price === "" ? null : Number(form.price),
      discountPrice:
        form.discountPrice === "" ? null : Number(form.discountPrice),
      stock: form.stock === "" ? null : Number(form.stock),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      image: images[0],
      images,
      featured: Boolean(form.featured),
      updatedAt: serverTimestamp(),
    };

    setSaving(true);

    try {
      if (editingId) {
        await updateDoc(doc(db, "products", editingId), productData);
        setSuccess("Product updated successfully.");
      } else {
        await addDoc(collection(db, "products"), {
          ...productData,
          createdAt: serverTimestamp(),
        });

        setSuccess("Product added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm({ ...emptyForm });
    } catch (err) {
      console.error("Error saving product:", err);

      setError(
        err.code === "permission-denied"
          ? "Permission denied. Check your Firestore security rules."
          : err.message || "Unable to save the product."
      );
    } finally {
      setSaving(false);
    }
  }

  // Open the custom confirmation dialog for the selected product.
  function deleteProduct(product) {
    setError("");
    setSuccess("");
    setProductToDelete(product);
  }

  // Delete only after the user confirms.
  async function confirmDeleteProduct() {
    if (!productToDelete || deleting) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "products", productToDelete.id));

      setSuccess("Product deleted successfully.");
      setProductToDelete(null);
    } catch (err) {
      console.error("Error deleting product:", err);
      setError(
        err.message || "Unable to delete the product. Check Firestore rules."
      );
    } finally {
      setDeleting(false);
    }
  }

  // Close the Add/Edit form when Escape is pressed.
  useEffect(() => {
    if (!showForm) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !saving) {
        setShowForm(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showForm, saving]);

  // =====================================================
  // Page UI
  // =====================================================
  return (
    <div className="manage-products">
      {/* Page heading */}
      <div className="admin-page-heading">
        <div>
          <h1>Products</h1>
          <p>Add and manage your surgical store products.</p>
        </div>

        <button
          type="button"
          className="product-add-button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Product count */}
      <div className="product-summary">
        <div className="product-summary-icon">
          <Package size={23} />
        </div>

        <div>
          <span>Total Products</span>
          <h2>{products.length}</h2>
        </div>
      </div>

      {error && !showForm && !productToDelete && (
        <p role="alert" className="product-page-error">
          {error}
        </p>
      )}

      {success && !showForm && (
        <p role="status" className="product-page-success">
          {success}
        </p>
      )}

      {/* Main product inventory card */}
      <section className="products-table-card">
        <div className="products-table-toolbar">
          <div>
            <h2>All Products</h2>
            <p>Manage your product inventory</p>
          </div>

          <label className="product-search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
            />
          </label>
        </div>

        <div className="products-table-scroll">
          <table className="admin-products-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price (NPR)</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="products-empty">
                    Loading products...
                  </td>
                </tr>
              ) : paginatedProducts.length > 0 ? (
                paginatedProducts.map((product) => {
                  // Support both multi-image and older single-image records.
                  const image =
                    (Array.isArray(product.images) &&
                      product.images.find(
                        (item) => typeof item === "string" && item
                      )) ||
                    product.image ||
                    "";

                  const stockStatus = getStockStatus(product.stock);
                  const formattedPrice = formatPrice(product.price);

                  return (
                    <tr key={product.id}>
                      {/* Product image and name; SKU is not displayed */}
                      <td>
                        <div className="product-name-cell">
                          {image ? (
                            <img
                              className="product-table-image"
                              src={image}
                              alt={product.name || "Product"}
                              loading="lazy"
                              onError={(event) => {
                                event.currentTarget.style.visibility = "hidden";
                              }}
                            />
                          ) : (
                            <span className="product-table-icon">
                              <Package size={21} />
                            </span>
                          )}

                          <div className="product-name-details">
                            <strong>
                              {product.name || "Unnamed Product"}
                            </strong>
                          </div>
                        </div>
                      </td>

                      {/* Category badge */}
                      <td>
                        {product.category ? (
                          <span
                            className={`product-category-badge ${getCategoryStyle(
                              product.category
                            )}`}
                          >
                            <CategoryIcon category={product.category} />
                            {product.category}
                          </span>
                        ) : (
                          <span className="product-category-empty">—</span>
                        )}
                      </td>

                      {/* Price */}
                      <td>
                        {formattedPrice ? (
                          <span className="product-table-price">
                            {formattedPrice}
                          </span>
                        ) : (
                          <span className="product-table-price price-on-request">
                            Price on Request
                          </span>
                        )}
                      </td>

                      {/* Stock quantity */}
                      <td>
                        <span
                          className={`product-stock-badge ${stockStatus.className}`}
                        >
                          {product.stock ?? "—"}
                        </span>
                      </td>

                      {/* Availability status */}
                      <td>
                        <span
                          className={`product-status-badge ${stockStatus.className}`}
                        >
                          <span className="status-dot" />
                          {stockStatus.label}
                        </span>
                      </td>

                      {/* Edit and delete actions */}
                      <td>
                        <div className="product-row-actions">
                          <button
                            type="button"
                            className="product-edit-button"
                            title="Edit product"
                            aria-label={`Edit ${product.name || "product"}`}
                            onClick={() => openEditForm(product)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            className="product-delete-button"
                            title="Delete product"
                            aria-label={`Delete ${product.name || "product"}`}
                            onClick={() => deleteProduct(product)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="products-empty">
                    {search
                      ? "No matching products found."
                      : "No products yet. Click Add Product to create one."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer and pagination */}
        <div className="products-table-footer">
          <span>
            Showing {firstItem} to {lastItem} of {filteredProducts.length}{" "}
            products
          </span>

          <div className="product-pagination">
            <button
              type="button"
              aria-label="Previous page"
              title="Previous page"
              disabled={currentPage <= 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
            >
              <ChevronLeft size={17} />
            </button>

            <button
              type="button"
              className="active"
              aria-current="page"
              aria-label={`Page ${currentPage}`}
              disabled
            >
              {currentPage}
            </button>

            <button
              type="button"
              aria-label="Next page"
              title="Next page"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Add/Edit product form */}
      {showForm && (
        <div
          className="product-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowForm(false);
            }
          }}
        >
          <div
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <div className="product-modal-header">
              <div>
                <h2 id="product-modal-title">
                  {editingId ? "Edit Product" : "Add New Product"}
                </h2>

                <p>
                  Product name and at least one image are required.
                  Everything else is optional.
                </p>
              </div>

              <button
                type="button"
                className="product-modal-close"
                onClick={() => !saving && setShowForm(false)}
                aria-label="Close form"
                disabled={saving}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="product-form-field">
                <label htmlFor="product-name">
                  Product Name <span className="required-star">*</span>
                </label>

                <input
                  id="product-name"
                  type="text"
                  required
                  maxLength={150}
                  value={form.name}
                  placeholder="e.g. Digital Pulse Oximeter"
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                />
              </div>

              <div className="product-form-field">
                <label htmlFor="product-category">Category (Optional)</label>

                <select
                  id="product-category"
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                >
                  <option value="">Select category</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="product-form-row product-three-columns">
                <div className="product-form-field">
                  <label htmlFor="product-price">Price (NPR)</label>

                  <input
                    id="product-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    placeholder="e.g. 1200"
                    onChange={(event) =>
                      updateField("price", event.target.value)
                    }
                  />
                </div>

                <div className="product-form-field">
                  <label htmlFor="product-discount">
                    Discount Price (NPR)
                  </label>

                  <input
                    id="product-discount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.discountPrice}
                    placeholder="e.g. 1000"
                    onChange={(event) =>
                      updateField("discountPrice", event.target.value)
                    }
                  />
                </div>

                <div className="product-form-field">
                  <label htmlFor="product-stock">Stock Quantity</label>

                  <input
                    id="product-stock"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    placeholder="e.g. 20"
                    onChange={(event) =>
                      updateField("stock", event.target.value)
                    }
                  />
                </div>
              </div>

              <div className="product-form-field">
                <label htmlFor="product-short-description">
                  Short Description (Optional)
                </label>

                <textarea
                  id="product-short-description"
                  maxLength={200}
                  rows={2}
                  value={form.shortDescription}
                  placeholder="A short description shown in the product list."
                  onChange={(event) =>
                    updateField("shortDescription", event.target.value)
                  }
                />

                <span className="product-character-count">
                  {form.shortDescription.length}/200
                </span>
              </div>

              <div className="product-form-field">
                <div className="product-image-label">
                  <label>
                    Product Images <span className="required-star">*</span>
                  </label>

                  <span>
                    {form.images.length}/{MAX_IMAGES} images
                  </span>
                </div>

                <div className="product-image-upload-area">
                  {form.images.map((image, index) => (
                    <div
                      className="product-image-preview"
                      key={`${image.name}-${index}`}
                    >
                      <img src={image.src} alt={image.name} />

                      {index === 0 && (
                        <span className="product-primary-image-label">
                          Main
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        aria-label={`Remove image ${index + 1}`}
                        title="Remove image"
                        disabled={saving || uploadingImages}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}

                  {form.images.length < MAX_IMAGES && (
                    <label className="product-image-upload-button">
                      <UploadCloud size={23} />

                      <strong>
                        {uploadingImages ? "Uploading..." : "Click to upload"}
                      </strong>

                      <span>JPG, PNG, WebP · Max 5 MB each</span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        hidden
                        disabled={uploadingImages || saving}
                        onChange={handleImageSelection}
                      />
                    </label>
                  )}
                </div>

                <p className="product-image-help">
                  Upload at least one image. The first image becomes the main
                  product image.
                </p>
              </div>

              <label className="product-featured-option">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) =>
                    updateField("featured", event.target.checked)
                  }
                />

                <span className="product-featured-icon">
                  <Sparkles size={17} />
                </span>

                <span>
                  <strong>Featured Product (Optional)</strong>
                  <small>
                    Show this product as featured on your homepage.
                  </small>
                </span>
              </label>

              {error && (
                <p role="alert" className="product-form-error">
                  {error}
                </p>
              )}

              {success && (
                <p role="status" className="product-form-success">
                  {success}
                </p>
              )}

              <div className="product-modal-actions">
                <button
                  type="button"
                  className="product-cancel-button"
                  onClick={() => !saving && setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="product-save-button"
                  disabled={saving || uploadingImages}
                >
                  <Package size={15} />

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom delete confirmation modal */}
      {productToDelete && (
        <div
          className="delete-confirm-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
              setProductToDelete(null);
            }
          }}
        >
          <div
            className="delete-confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
            aria-describedby="delete-confirm-description"
          >
            <div className="delete-confirm-icon">
              <Trash2 size={25} />
            </div>

            <h2 id="delete-confirm-title">Delete Product?</h2>

            <p id="delete-confirm-description">
              Are you sure you want to delete{" "}
              <strong>{productToDelete.name || "this product"}</strong>?
              This action cannot be undone.
            </p>

            {/* Show deletion errors inside the confirmation dialog. */}
            {error && (
              <p role="alert" className="product-form-error">
                {error}
              </p>
            )}

            <div className="delete-confirm-actions">
              <button
                type="button"
                className="delete-cancel-button"
                disabled={deleting}
                onClick={() => {
                  setProductToDelete(null);
                  setError("");
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-button"
                disabled={deleting}
                onClick={confirmDeleteProduct}
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Delete Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
