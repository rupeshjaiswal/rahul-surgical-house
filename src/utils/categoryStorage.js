const CATEGORY_STORAGE_KEY = "rahul_surgical_house_categories";

export const DEFAULT_CATEGORIES = [
  {
    id: "01",
    name: "Surgical Instruments",
    image: "/surgical-instruments.png",
    color: "blue",
    description: "Surgical instruments and operating tools.",
    active: true,
  },
  {
    id: "02",
    name: "Medical Consumables",
    image: "/medical-consumables.png",
    color: "green",
    description: "Everyday medical and disposable supplies.",
    active: true,
  },
  {
    id: "03",
    name: "Wound Care",
    image: "/wound-care.png",
    color: "pink",
    description: "Dressings, bandages, and wound-care products.",
    active: true,
  },
  {
    id: "04",
    name: "Patient Care",
    image: "/patient-care.png",
    color: "purple",
    description: "Equipment and supplies for patient care.",
    active: true,
  },
  {
    id: "05",
    name: "Diagnostic Equipment",
    image: "/diagnostic-equipment.png",
    color: "orange",
    description: "Diagnostic and monitoring equipment.",
    active: true,
  },
  {
    id: "06",
    name: "Hospital Supplies",
    image: "/hospital-supplies.png",
    color: "blue",
    description: "General hospital and ward supplies.",
    active: true,
  },
  {
    id: "07",
    name: "Sterilization & PPE",
    image: "/sterilization-ppe.png",
    color: "green",
    description: "Sterilization products and personal protective equipment.",
    active: true,
  },
  {
    id: "08",
    name: "Emergency & Trauma",
    image: "/emergency-trauma.png",
    color: "pink",
    description: "Emergency medical and trauma supplies.",
    active: true,
  },
  {
    id: "09",
    name: "Laboratory Equipment",
    image: "/laboratory-equipment.png",
    color: "purple",
    description: "Laboratory tools and testing equipment.",
    active: true,
  },
];

function notifyCategoryChange() {
  window.dispatchEvent(new Event("categoriesUpdated"));
}

export function getCategories() {
  try {
    const saved = localStorage.getItem(CATEGORY_STORAGE_KEY);

    if (saved === null) {
      localStorage.setItem(
        CATEGORY_STORAGE_KEY,
        JSON.stringify(DEFAULT_CATEGORIES)
      );

      return DEFAULT_CATEGORIES;
    }

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : DEFAULT_CATEGORIES;
  } catch (error) {
    console.error("Unable to load categories:", error);
    return DEFAULT_CATEGORIES;
  }
}

export function saveCategories(categories) {
  try {
    localStorage.setItem(
      CATEGORY_STORAGE_KEY,
      JSON.stringify(categories)
    );

    notifyCategoryChange();

    return true;
  } catch (error) {
    console.error("Unable to save categories:", error);
    return false;
  }
}

export function addCategory(category) {
  const categories = getCategories();

  const newCategory = {
    ...category,
    id: String(Date.now()),
    active: category.active ?? true,
  };

  const success = saveCategories([...categories, newCategory]);

  return success ? newCategory : null;
}

export function updateCategory(id, updates) {
  const categories = getCategories();

  const updated = categories.map((category) =>
    String(category.id) === String(id)
      ? { ...category, ...updates, id: category.id }
      : category
  );

  return saveCategories(updated);
}

export function deleteCategory(id) {
  const categories = getCategories();

  const updated = categories.filter(
    (category) => String(category.id) !== String(id)
  );

  return saveCategories(updated);
}

export function resetCategories() {
  return saveCategories(DEFAULT_CATEGORIES);
}