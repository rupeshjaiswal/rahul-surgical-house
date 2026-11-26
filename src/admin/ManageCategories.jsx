
import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import {
  Activity,
  ArrowDownUp,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CirclePause,
  Folder,
  Grid2X2,
  ImagePlus,
  List,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { db } from "../firebase";
import "./ManageCategories.css";

const PAGE_SIZE = 9;

const EMPTY_FORM = {
  name: "",
  description: "",
  image: "",
  active: true,
};

const FALLBACK_IMAGE =
  "https://placehold.co/640x360/f0f6ff/1677ee?text=Medical+Category";

function getCategoryImage(category) {
  return category.image || category.imageUrl || "";
}

function getCategoryName(category) {
  return category.name || category.title || "Untitled category";
}

function getProductCategory(product) {
  return String(product.category || "").trim().toLowerCase();
}

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [view, setView] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Listen to Firestore for live category updates.
  useEffect(() => {
    const unsubscribeCategories = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        setCategories(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))
        );
        setLoading(false);
      },
      (err) => {
        console.error("Unable to load categories:", err);
        setError(
          "Could not load categories. Check your Firebase settings."
        );
        setLoading(false);
      }
    );

    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setProducts(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))
        );
      },
      (err) => {
        console.error("Unable to load product counts:", err);
      }
    );

    return () => {
      unsubscribeCategories();
      unsubscribeProducts();
    };
  }, []);

  // Count products assigned to each category.
  function countProducts(category) {
    const categoryName = getCategoryName(category).toLowerCase();

    return products.filter(
      (product) => getProductCategory(product) === categoryName
    ).length;
  }

  const activeCount = categories.filter(
    (category) => category.active !== false
  ).length;

  const inactiveCount = categories.length - activeCount;

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = categories.filter((category) => {
      const name = getCategoryName(category).toLowerCase();
      const description = String(
        category.description || ""
      ).toLowerCase();

      const matchesSearch =
        name.includes(query) || description.includes(query);

      const isActive = category.active !== false;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && isActive) ||
        (statusFilter === "inactive" && !isActive);

      return matchesSearch && matchesStatus;
    });

    return result.sort((a, b) => {
      if (sortBy === "name") {
        return getCategoryName(a).localeCompare(getCategoryName(b));
      }

      if (sortBy === "products") {
        return countProducts(b) - countProducts(a);
      }

      if (sortBy === "status") {
        return (
          Number(b.active !== false) -
          Number(a.active !== false)
        );
      }

      return 0;
    });
  }, [categories, products, search, statusFilter, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCategories.length / PAGE_SIZE)
  );

  const safePage = Math.min(currentPage, totalPages);

  const visibleCategories = filteredCategories.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const firstItem =
    filteredCategories.length === 0
      ? 0
      : (safePage - 1) * PAGE_SIZE + 1;

  const lastItem = Math.min(
    safePage * PAGE_SIZE,
    filteredCategories.length
  );

  function changeSearch(value) {
    setSearch(value);
    setCurrentPage(1);
  }

  function changeStatus(value) {
    setStatusFilter(value);
    setCurrentPage(1);
  }

  // Open the add-category form.
  function openAddForm() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  // Open the edit-category form.
  function openEditForm(category) {
    setEditingId(category.id);

    setForm({
      name:
        getCategoryName(category) === "Untitled category"
          ? ""
          : getCategoryName(category),
      description: category.description || "",
      image: getCategoryImage(category),
      active: category.active !== false,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setError("");
  }

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // Add a new category or update an existing category.
  async function handleSubmit(event) {
    event.preventDefault();

    const name = form.name.trim();

    if (!name) {
      setError("Please enter a category name.");
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.id !== editingId &&
        getCategoryName(category).toLowerCase() ===
          name.toLowerCase()
    );

    if (duplicate) {
      setError("A category with this name already exists.");
      return;
    }

    const categoryData = {
      name,
      description: form.description.trim(),
      image: form.image.trim(),
      active: Boolean(form.active),
      updatedAt: serverTimestamp(),
    };

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        await updateDoc(
          doc(db, "categories", editingId),
          categoryData
        );
        setSuccess("Category updated successfully.");
      } else {
        await addDoc(collection(db, "categories"), {
          ...categoryData,
          createdAt: serverTimestamp(),
        });
        setSuccess("Category added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm({ ...EMPTY_FORM });
      setCurrentPage(1);
    } catch (err) {
      console.error("Unable to save category:", err);

      setError(
        err.code === "permission-denied"
          ? "Permission denied. Check your Firestore security rules."
          : err.message || "Unable to save the category."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete only after confirmation.
  async function confirmDelete() {
    if (!deleteTarget || deleting) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "categories", deleteTarget.id));

      setSuccess("Category deleted successfully.");
      setDeleteTarget(null);
    } catch (err) {
      console.error("Unable to delete category:", err);

      setError(
        err.code === "permission-denied"
          ? "Permission denied. Check your Firestore security rules."
          : err.message || "Unable to delete the category."
      );

      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  // Close dialogs with Escape and lock background scrolling.
  useEffect(() => {
    if (!showForm && !deleteTarget) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !saving && !deleting) {
        setShowForm(false);
        setDeleteTarget(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [showForm, deleteTarget, saving, deleting]);

  return (
    <div className="manage-categories">
      {/* Page heading */}
      <header className="categories-page-heading">
        <div>
          <span className="categories-eyebrow">
            INVENTORY MANAGEMENT
          </span>

          <h1>Categories</h1>

          <p>
            Manage your product categories. Add, edit, and organize
            categories for your store.
          </p>
        </div>

        <button
          type="button"
          className="categories-primary-button"
          onClick={openAddForm}
        >
          <Plus size={19} />
          <span>Add Category</span>
        </button>
      </header>

      {/* Statistics */}
      <section
        className="categories-stats"
        aria-label="Category statistics"
      >
        <article className="category-stat-card">
          <span className="category-stat-icon stat-blue">
            <Folder size={23} />
          </span>

          <div>
            <span>Total Categories</span>
            <strong>{categories.length}</strong>
          </div>
        </article>

        <article className="category-stat-card">
          <span className="category-stat-icon stat-green">
            <CircleCheck size={23} />
          </span>

          <div>
            <span>Active Categories</span>
            <strong>{activeCount}</strong>
          </div>
        </article>

        <article className="category-stat-card">
          <span className="category-stat-icon stat-orange">
            <CirclePause size={23} />
          </span>

          <div>
            <span>Inactive Categories</span>
            <strong>{inactiveCount}</strong>
          </div>
        </article>

        <article className="category-stat-card">
          <span className="category-stat-icon stat-purple">
            <Package size={23} />
          </span>

          <div>
            <span>Total Products</span>
            <strong>{products.length}</strong>
          </div>
        </article>
      </section>

      {/* Main management panel */}
      <section className="categories-management-panel">
        <div className="categories-panel-heading">
          <div>
            <h2>All Categories</h2>
            <p>
              Manage category details and product organization.
            </p>
          </div>

          <label className="categories-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search categories..."
              value={search}
              onChange={(event) =>
                changeSearch(event.target.value)
              }
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => changeSearch("")}
              >
                <X size={15} />
              </button>
            )}
          </label>
        </div>

        {/* Filters and view controls */}
        <div className="categories-toolbar">
          <div
            className="categories-filter-tabs"
            aria-label="Filter categories"
          >
            {[
              ["all", "All"],
              ["active", "Active"],
              ["inactive", "Inactive"],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={
                  statusFilter === value ? "selected" : ""
                }
                onClick={() => changeStatus(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="categories-toolbar-right">
            <label className="categories-sort">
              <ArrowDownUp size={15} />
              <span>Sort by</span>

              <select
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="name">Name</option>
                <option value="products">Product count</option>
                <option value="status">Status</option>
              </select>
            </label>

            <div className="categories-view-toggle">
              <button
                type="button"
                className={view === "grid" ? "selected" : ""}
                aria-label="Grid view"
                title="Grid view"
                onClick={() => setView("grid")}
              >
                <Grid2X2 size={18} />
              </button>

              <button
                type="button"
                className={view === "list" ? "selected" : ""}
                aria-label="List view"
                title="List view"
                onClick={() => setView("list")}
              >
                <List size={19} />
              </button>
            </div>
          </div>
        </div>

        {/* Success and error messages */}
        {success && (
          <div
            className="categories-alert categories-alert-success"
            role="status"
          >
            <Check size={18} />
            <span>{success}</span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {error && (
          <div
            className="categories-alert categories-alert-error"
            role="alert"
          >
            <Activity size={18} />
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Category content */}
        {loading ? (
          <div className="categories-loading">
            <LoaderCircle
              size={30}
              className="categories-spinner"
            />
            <span>Loading categories...</span>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="categories-empty">
            <span>
              <Folder size={30} />
            </span>

            <h3>
              {search
                ? "No matching categories"
                : "No categories yet"}
            </h3>

            <p>
              {search
                ? "Try another search or change the status filter."
                : "Add your first category to start organizing products."}
            </p>

            {!search && (
              <button
                type="button"
                className="categories-primary-button"
                onClick={openAddForm}
              >
                <Plus size={18} />
                Add Category
              </button>
            )}
          </div>
        ) : (
          <div
            className={`categories-card-grid ${
              view === "list" ? "list-view" : ""
            }`}
          >
            {visibleCategories.map((category, index) => {
              const name = getCategoryName(category);
              const image = getCategoryImage(category);
              const active = category.active !== false;
              const productCount = countProducts(category);

              const categoryNumber = String(
                (safePage - 1) * PAGE_SIZE + index + 1
              ).padStart(2, "0");

              return (
                <article
                  className="admin-category-card"
                  key={category.id}
                  style={{ "--category-index": index }}
                >
                  {/* Left-side category image */}
                  <div className="admin-category-image">
                    <img
                      src={image || FALLBACK_IMAGE}
                      alt={name}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                  </div>

                  {/* Right-side details */}
                  <div className="admin-category-body">
                    <div className="admin-category-title-row">
                      <div className="admin-category-title-copy">
                        <div className="admin-category-heading-line">
                          <span className="admin-category-number">
                            {categoryNumber}
                          </span>

                          <h3 title={name}>{name}</h3>
                        </div>

                        <span className="admin-category-product-total">
                          {productCount}{" "}
                          {productCount === 1
                            ? "Product"
                            : "Products"}
                        </span>
                      </div>
                    </div>

                    {/* Status and action buttons */}
                    <div className="admin-category-footer">
                      <span
                        className={`admin-category-status ${
                          active ? "is-active" : "is-inactive"
                        }`}
                      >
                        <span />
                        {active ? "Active" : "Inactive"}
                      </span>

                      <div className="admin-category-actions">
                        <button
                          type="button"
                          className="category-action-edit"
                          title={`Edit ${name}`}
                          aria-label={`Edit ${name}`}
                          onClick={() => openEditForm(category)}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          className="category-action-delete"
                          title={`Delete ${name}`}
                          aria-label={`Delete ${name}`}
                          onClick={() =>
                            setDeleteTarget(category)
                          }
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && filteredCategories.length > 0 && (
          <footer className="categories-pagination">
            <span>
              Showing <strong>{firstItem}–{lastItem}</strong> of{" "}
              <strong>{filteredCategories.length}</strong> categories
            </span>

            <div className="categories-pagination-buttons">
              <button
                type="button"
                aria-label="Previous page"
                disabled={safePage === 1}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.max(1, page - 1)
                  )
                }
              >
                <ChevronLeft size={18} />
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  type="button"
                  key={page}
                  className={
                    safePage === page ? "selected" : ""
                  }
                  aria-label={`Page ${page}`}
                  aria-current={
                    safePage === page ? "page" : undefined
                  }
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                aria-label="Next page"
                disabled={safePage === totalPages}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </footer>
        )}
      </section>

      {/* Add/edit category dialog */}
      {showForm && (
        <div
          className="category-dialog-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeForm();
            }
          }}
        >
          <section
            className="category-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-dialog-title"
          >
            <header className="category-dialog-header">
              <div>
                <span className="categories-eyebrow">
                  CATEGORY MANAGEMENT
                </span>

                <h2 id="category-dialog-title">
                  {editingId ? "Edit Category" : "Add Category"}
                </h2>

                <p>
                  {editingId
                    ? "Update the category details below."
                    : "Create a new category for your store."}
                </p>
              </div>

              <button
                type="button"
                className="category-dialog-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </header>

            <form onSubmit={handleSubmit}>
              {error && (
                <div className="categories-alert categories-alert-error">
                  <span>{error}</span>
                </div>
              )}

              <label className="category-form-label">
                Category Name <span>*</span>

                <input
                  autoFocus
                  type="text"
                  maxLength={80}
                  placeholder="e.g. Surgical Instruments"
                  value={form.name}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  required
                />
              </label>

              <label className="category-form-label">
                Description

                <textarea
                  rows={3}
                  maxLength={300}
                  placeholder="Describe the products in this category..."
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                />
              </label>

              <label className="category-form-label">
                Category Image URL

                <input
                  type="url"
                  placeholder="https://example.com/category-image.jpg"
                  value={form.image}
                  onChange={(event) =>
                    updateField("image", event.target.value)
                  }
                />
              </label>

              <div className="category-image-preview">
                {form.image ? (
                  <img
                    src={form.image}
                    alt="Category preview"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                    onLoad={(event) => {
                      event.currentTarget.style.display = "block";
                    }}
                  />
                ) : (
                  <div>
                    <ImagePlus size={25} />
                    <span>Category image preview</span>
                  </div>
                )}
              </div>

              <label className="category-active-toggle">
                <span>
                  <strong>Active category</strong>
                  <small>
                    Active categories can appear on the public website.
                  </small>
                </span>

                <input
                  type="checkbox"
                  checked={Boolean(form.active)}
                  onChange={(event) =>
                    updateField("active", event.target.checked)
                  }
                />
              </label>

              <footer className="category-dialog-footer">
                <button
                  type="button"
                  className="category-secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="categories-primary-button"
                  disabled={saving}
                >
                  {saving ? (
                    <LoaderCircle
                      size={18}
                      className="categories-spinner"
                    />
                  ) : (
                    <Check size={18} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Category"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {/* Delete confirmation dialog */}
      {deleteTarget && (
        <div
          className="category-dialog-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !deleting
            ) {
              setDeleteTarget(null);
            }
          }}
        >
          <section
            className="category-delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="category-delete-title"
          >
            <span className="category-delete-icon">
              <Trash2 size={25} />
            </span>

            <h2 id="category-delete-title">
              Delete Category?
            </h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{getCategoryName(deleteTarget)}</strong>?
              This action cannot be undone.
            </p>

            <div className="category-dialog-footer">
              <button
                type="button"
                className="category-secondary-button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="category-danger-button"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <LoaderCircle
                    size={17}
                    className="categories-spinner"
                  />
                ) : (
                  <Trash2 size={17} />
                )}

                {deleting ? "Deleting..." : "Delete Category"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
