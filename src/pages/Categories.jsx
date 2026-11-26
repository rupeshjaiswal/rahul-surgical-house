
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getCategories } from "../utils/categoryStorage";
import "./Categories.css";

export default function Categories() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const loadCategories = () => {
      setCategories(
        getCategories().filter((category) => category.active !== false)
      );
    };

    loadCategories();

    window.addEventListener("categoriesUpdated", loadCategories);
    window.addEventListener("storage", loadCategories);

    return () => {
      window.removeEventListener("categoriesUpdated", loadCategories);
      window.removeEventListener("storage", loadCategories);
    };
  }, []);

  return (
    <section id="categories" className="categories-strip">
      <div className="categories-strip-heading">
        <span className="heading-accent" />
        <h1>Shop Our Product Categories</h1>
      </div>

      <div className="categories-strip-grid">
        {categories.map((category, index) => (
          <Link
            key={category.id}
            to={`/products?category=${encodeURIComponent(category.name)}`}
            className={`strip-category-card ${category.color || "blue"}`}
          >
            <span className="strip-category-number">
              {String(index + 1).padStart(2, "0")}
            </span>

            <div className="strip-category-image">
              <img
                src={category.image || "/placeholder.png"}
                alt={category.name}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.visibility = "hidden";
                }}
              />
            </div>

            <h2>{category.name}</h2>

            <span className="strip-category-arrow">
              <ArrowRight size={17} strokeWidth={2.5} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
