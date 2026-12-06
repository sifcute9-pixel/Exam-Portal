
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaBookOpen,
  FaChartLine,
  FaClipboardList,
  FaCog,
  FaHome,
  FaSearch,
  FaSignOutAlt,
  FaTimes,
  FaUser,
  FaUsers,
} from "react-icons/fa";

import "./Dashboard.css";

const DashboardLayout = ({
  role,
  title,
  subtitle,
  children,
  menuItems = [],
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  let currentUser = {};

  try {
    currentUser = JSON.parse(localStorage.getItem("user")) || {};
  } catch (error) {
    currentUser = {};
  }

  const displayName =
    currentUser.name ||
    currentUser.fullName ||
    currentUser.username ||
    "Người dùng";

  const avatarLetter = displayName.charAt(0).toUpperCase();

  const isAdmin =
    role === "Admin" || role === "Quản trị viên";

  // Menu dùng chung cho toàn bộ trang Admin.
  const adminMenuItems = [
    {
      label: "Tổng quan",
      path: "/adminDashboard",
      icon: "home",
    },
    {
      label: "Quản lý lớp học",
      path: "/adminClasses",
      icon: "courses",
    },
    {
      label: "Đề kiểm tra",
      path: "/adminQuizzes",
      icon: "exams",
    },
    {
      label: "Kết quả kiểm tra",
      path: "/adminallResult",
      icon: "results",
    },
    {
      label: "Quản lý tài khoản",
      path: "/adminUsers",
      icon: "users",
    },
    {
      label: "Hồ sơ cá nhân",
      path: "/adminProfile",
      icon: "profile",
    },
  ];

  // Admin sử dụng menu cố định.
  // Teacher và Student sử dụng menu được truyền vào.
  const filteredMenuItems = isAdmin
    ? adminMenuItems
    : menuItems;

  const visibleMenuItems = filteredMenuItems.filter((item) =>
    item.label.toLowerCase().includes(searchValue.toLowerCase())
  );

  const getIcon = (icon) => {
    switch (icon) {
      case "home":
        return <FaHome />;

      case "courses":
        return <FaBookOpen />;

      case "exams":
        return <FaClipboardList />;

      case "results":
        return <FaChartLine />;

      case "users":
        return <FaUsers />;

      case "profile":
        return <FaUser />;

      case "settings":
        return <FaCog />;

      default:
        return <FaHome />;
    }
  };

  const handleLogout = () => {
    const savedTheme = localStorage.getItem("examPortalTheme");

    localStorage.clear();

    if (savedTheme) {
      localStorage.setItem("examPortalTheme", savedTheme);
    }

    navigate("/login");
  };

  const handleMenuClick = () => {
    setSidebarOpen(false);
    setSearchValue("");
  };

  return (
    <div className="dashboard-shell">
      {sidebarOpen && (
        <div
          className="dashboard-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "dashboard-sidebar-open" : ""
        }`}
      >
        {/* LOGO - GIỮ NGUYÊN THIẾT KẾ */}
        <div className="dashboard-brand">
          <div className="dashboard-brand-icon">
            <FaBookOpen />
          </div>

          <div>
            <div className="dashboard-brand-name">
              Exam Portal
            </div>

            <div className="dashboard-brand-caption">
              Learning Management System
            </div>
          </div>

          <button
            type="button"
            className="dashboard-close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <FaTimes />
          </button>
        </div>

        <div className="dashboard-menu-label">
          MENU
        </div>

        <div className="dashboard-menu">
          {visibleMenuItems.map((item, index) => {
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={`${item.path}-${index}`}
                to={item.path}
                className={`dashboard-menu-item ${
                  isActive ? "active" : ""
                }`}
                onClick={handleMenuClick}
              >
                <span className="dashboard-menu-icon">
                  {getIcon(item.icon)}
                </span>

                <span>{item.label}</span>
              </Link>
            );
          })}

          {visibleMenuItems.length === 0 && (
            <div className="dashboard-menu-empty">
              Không tìm thấy menu
            </div>
          )}
        </div>

        {/* SIDEBAR BOTTOM */}
        <div className="dashboard-sidebar-bottom">
          <div className="dashboard-role-card">
            <div className="dashboard-role-icon">
              {avatarLetter}
            </div>

            <div>
              <div className="dashboard-role-name">
                {displayName}
              </div>

              <div className="dashboard-role-description">
                {role}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="dashboard-logout"
            onClick={handleLogout}
          >
            <FaSignOutAlt />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">
        {/* TOPBAR */}
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <button
              type="button"
              className="dashboard-mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <FaBars />
            </button>

            <div className="dashboard-breadcrumb">
              <span>Exam Portal</span>
              <span className="breadcrumb-separator">/</span>
              <span>{title}</span>
            </div>
          </div>

          <div className="dashboard-topbar-right">
            <div className="dashboard-search">
              <FaSearch />

              <input
                type="text"
                placeholder="Tìm kiếm menu..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="dashboard-content">
          {(title || subtitle) && (
            <div className="dashboard-page-header">
              {title && (
                <h1 className="dashboard-page-title">
                  {title}
                </h1>
              )}

              {subtitle && (
                <p className="dashboard-page-subtitle">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
