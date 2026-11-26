
import "./AdminLayout.css";

export default function Dashboard() {
  const stats = [
    { title: "Total Products", value: "0", icon: "📦" },
    { title: "Categories", value: "0", icon: "🗂️" },
    { title: "Brands", value: "0", icon: "🏷️" },
    { title: "Low Stock Items", value: "0", icon: "⚠️" },
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to Rahul Surgical House Admin Panel.</p>
        </div>

        <span className="admin-status">
          <span className="admin-status-dot"></span>
          Admin Workspace
        </span>
      </div>

      <div className="admin-stats-grid">
        {stats.map((stat) => (
          <div className="admin-stat-card" key={stat.title}>
            <div className="admin-stat-top">
              <span>{stat.title}</span>
              <span className="admin-stat-icon">{stat.icon}</span>
            </div>

            <h2>{stat.value}</h2>
            <p>Overview</p>
          </div>
        ))}
      </div>

      <div className="admin-welcome-card">
        <div>
          <span className="admin-welcome-label">GET STARTED</span>
          <h2>Manage Your Surgical Store</h2>
          <p>
            Organize your products, categories, and brands from one place.
            Your product management tools will be added next.
          </p>
        </div>

        <div className="admin-welcome-icon">🏥</div>
      </div>
    </div>
  );
}
