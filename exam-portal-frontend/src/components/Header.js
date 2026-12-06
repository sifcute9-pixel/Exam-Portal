
import React, { useEffect, useState } from "react";
import { Navbar, Nav, Container } from "react-bootstrap";
import { FaMoon, FaSun } from "react-icons/fa";
import { useSelector } from "react-redux";
import { LinkContainer } from "react-router-bootstrap";
import { useNavigate } from "react-router-dom";
import "./Header.css";

const THEME_KEY = "examPortalTheme";

const Header = () => {
  const navigate = useNavigate();
  const loginReducer = useSelector((state) => state.loginReducer);
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(localStorage.getItem("jwtToken")));
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || "dark");

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const user = loginReducer?.user?.username ? loginReducer.user : storedUser;
  const roles = user?.roles || [];
  const isAdmin = roles.some((role) => role.roleName === "ADMIN");
  const isTeacher = roles.some((role) => role.roleName === "TEACHER");
  const roleLabel = isAdmin ? "Quản trị viên" : isTeacher ? "Giảng viên" : "Sinh viên";
  const profilePageUrl = isAdmin ? "/adminProfile" : "/profile";
  const dashboardPageUrl = !isLoggedIn || !user ? "/" : isAdmin ? "/adminDashboard" : isTeacher ? "/teacherDashboard" : "/studentDashboard";

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("jwtToken")));
  }, [loginReducer.loggedIn, loginReducer.user]);

  useEffect(() => {
    setIsAccountOpen(false);
  }, [loginReducer.user]);

  const toggleTheme = () => {
    setTheme((previousTheme) => previousTheme === "dark" ? "light" : "dark");
  };

  const logoutHandler = () => {
    const savedTheme = localStorage.getItem(THEME_KEY) || theme;
    localStorage.clear();
    localStorage.setItem(THEME_KEY, savedTheme);
    setIsLoggedIn(false);
    setIsAccountOpen(false);
    navigate("/");
  };

  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.username || "Tài khoản";
  const avatarLetter = displayName.charAt(0).toUpperCase();

  return (
    <header className="examHeader">
      <Navbar className="examHeader__navbar">
        <Container fluid className="examHeader__container">
          <LinkContainer to={dashboardPageUrl}>
            <Navbar.Brand className="examHeader__brand">
              <span className="examHeader__brandIcon">E</span>
              <span>Exam-Portal</span>
            </Navbar.Brand>
          </LinkContainer>

          <div className="examHeader__right">
            <button
              type="button"
              className="examHeader__themeButton"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Chuyển sang Light Mode" : "Chuyển sang Dark Mode"}
              title={theme === "dark" ? "Light Mode" : "Dark Mode"}
            >
              {theme === "dark" ? <FaSun /> : <FaMoon />}
            </button>

            {isLoggedIn && user ? (
              <button
                type="button"
                className={`examHeader__avatarButton ${isAccountOpen ? "is-open" : ""}`}
                onClick={() => setIsAccountOpen((previous) => !previous)}
                aria-expanded={isAccountOpen}
                aria-label="Mở thông tin tài khoản"
              >
                <span className="examHeader__avatar">{avatarLetter}</span>
                <span className="examHeader__accountPreview">
                  <span className="examHeader__previewName">{displayName}</span>
                  <span className="examHeader__previewRole">{roleLabel}</span>
                </span>
                <span className="examHeader__chevron">{isAccountOpen ? "▲" : "▼"}</span>
              </button>
            ) : (
              <Nav className="examHeader__guestNav">
                <LinkContainer to="/login"><Nav.Link>Đăng nhập</Nav.Link></LinkContainer>
                <LinkContainer to="/register"><Nav.Link>Đăng ký</Nav.Link></LinkContainer>
              </Nav>
            )}
          </div>
        </Container>
      </Navbar>

      {isLoggedIn && user && isAccountOpen && (
        <div className="examHeader__accountPanel">
          <div className="examHeader__accountBanner">
            <div className="examHeader__accountName">{displayName}</div>
            <div className="examHeader__accountUsername">@{user.username}</div>
          </div>

          <div className="examHeader__accountActions">
            <LinkContainer to={profilePageUrl}>
              <button
                type="button"
                className="examHeader__accountItem"
                onClick={() => setIsAccountOpen(false)}
              >
                <span className="examHeader__itemIcon">👤</span>
                Hồ sơ cá nhân
              </button>
            </LinkContainer>

            <button type="button" className="examHeader__accountItem examHeader__logout" onClick={logoutHandler}>
              <span className="examHeader__itemIcon">↪</span>
              Đăng xuất
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
