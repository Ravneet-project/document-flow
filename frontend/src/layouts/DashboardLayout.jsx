
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiFileText,
  FiUploadCloud,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiBell,
  FiSearch
} from "react-icons/fi";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { label: "Overview", path: "/dashboard", icon: <FiGrid /> },
    { label: "All Documents", path: "/dashboard/documents", icon: <FiFileText /> },
    { label: "Upload Document", path: "/dashboard/upload", icon: <FiUploadCloud /> }
  ];

  return (
    <div className="dashboard-shell">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`dashboard-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon"><FiFileText /></div>
          <span>DocuFlow</span>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-section-label">PREFERENCES</div>
          <button className="sidebar-link sidebar-action" type="button">
            <FiSettings />
            <span>Settings</span>
          </button>

          <div className="sidebar-user">
            <div className="user-avatar">
              {(user?.email || "U").charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <strong>{user?.email || "User"}</strong>
              <small>Workspace account</small>
            </div>
            <button
              className="logout-button"
              type="button"
              onClick={handleLogout}
              title="Logout"
            >
              <FiLogOut />
            </button>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            className="mobile-menu-button"
            onClick={() => setSidebarOpen(true)}
            type="button"
          >
            <FiMenu />
          </button>

          <div className="topbar-search">
            <FiSearch />
            <input placeholder="Search documents..." />
            <span>⌘ K</span>
          </div>

          <div className="topbar-right">
            <button className="notification-button" type="button">
              <FiBell />
              <i />
            </button>
            <div className="topbar-avatar">
              {(user?.email || "U").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="dashboard-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default DashboardLayout;
