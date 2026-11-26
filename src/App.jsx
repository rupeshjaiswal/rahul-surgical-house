
import { Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";

import Header from "./components/Header";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Categories from "./pages/Categories";
import Products from "./pages/Products";
import Brands from "./pages/Brands";
import About from "./pages/About";
import Contact from "./pages/Contact";

import AdminLayout from "./admin/AdminLayout";
import Dashboard from "./admin/Dashboard";
import ManageProducts from "./admin/ManageProducts";
import ManageCategories from "./admin/ManageCategories";
import AdminLogin from "./admin/AdminLogin";
import AdminProtectedRoute from "./admin/AdminProtectedRoute";

import "./App.css";

function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  return null;
}

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <div className={isAdmin ? "admin-site-shell" : "site-shell"}>
      <ScrollToTop />

      {/* Show the public header only on customer pages */}
      {!isAdmin && <Header />}

      <main>
        <Routes>
          {/* HOME */}
          <Route
            path="/"
            element={
              <>
                <Home />
                <Categories />
                <Products />
              </>
            }
          />

          {/* PUBLIC PAGES */}
          <Route path="/categories" element={<Categories />} />
          <Route path="/products" element={<Products />} />
          <Route path="/brands" element={<Brands />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          {/* ADMIN LOGIN */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* PROTECTED ADMIN PANEL */}
          <Route
            path="/admin"
            element={
              <AdminProtectedRoute>
                <AdminLayout />
              </AdminProtectedRoute>
            }
          >
            {/* Admin dashboard */}
            <Route index element={<Dashboard />} />

            {/* Product management */}
            <Route path="products" element={<ManageProducts />} />

            {/* Category management */}
            <Route path="categories" element={<ManageCategories />} />
          </Route>
        </Routes>
      </main>

      {/* Show the public footer only on customer pages */}
      {!isAdmin && <Footer />}
    </div>
  );
}
