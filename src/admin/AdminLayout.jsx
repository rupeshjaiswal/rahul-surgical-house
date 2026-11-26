
import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Package, FolderOpen, Tags, LogOut } from "lucide-react";
import "./AdminLayout.css";

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span className="admin-logo">+</span>
          <div>
            <h2>Rahul Surgical</h2>
            <p>ADMIN PANEL</p>
          </div>
        </div>

        <div className="admin-menu-label">MAIN MENU</div>

        <nav className="admin-nav">
          <NavLink to="/admin" end className="admin-nav-link">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/admin/products" className="admin-nav-link">
            <Package size={19} />
            <span>Products</span>
          </NavLink>

          <NavLink to="/admin/categories" className="admin-nav-link">
            <FolderOpen size={19} />
            <span>Categories</span>
          </NavLink>

          <NavLink to="/admin/brands" className="admin-nav-link">
            <Tags size={19} />
            <span>Brands</span>
          </NavLink>
        </nav>

        <div className="admin-sidebar-bottom">
          <NavLink to="/" className="admin-back-link">
            <LogOut size={18} />
            <span>Back to Website</span>
          </NavLink>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-title">
              Rahul Surgical House
            </span>
            <span className="admin-topbar-subtitle">
              Store Management
            </span>
          </div>

          <div className="admin-avatar" title="Administrator">
            A
          </div>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
