import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaEye, FaEyeSlash, FaLock, FaUser } from "react-icons/fa";
import { login } from "../actions/authActions";
import Loader from "../components/Loader";
import * as authConstants from "../constants/authConstants";
import "./AuthPage.css";

const getStoredValue = (key) => {
  try {
    const value = localStorage.getItem(key);
    if (!value) return null;

    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  } catch {
    return null;
  }
};

const redirectByRole = (roles, navigate) => {
  if (!Array.isArray(roles)) {
    navigate("/login");
    return;
  }

  if (roles.some((role) => role.roleName === "ADMIN")) {
    navigate("/adminDashboard");
  } else if (roles.some((role) => role.roleName === "TEACHER")) {
    navigate("/teacherDashboard");
  } else {
    navigate("/studentDashboard");
  }
};

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const loginReducer = useSelector((state) => state.loginReducer);

  const submitHandler = (e) => {
    e.preventDefault();

    login(dispatch, username, password).then((data) => {
      if (data?.type === authConstants.USER_LOGIN_SUCCESS) {
        redirectByRole(data.payload?.roles, navigate);
      }
    });
  };

  useEffect(() => {
    const token = getStoredValue("jwtToken");
    const user = getStoredValue("user");

    if (token && user) {
      redirectByRole(user.roles, navigate);
    }
  }, [navigate]);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-intro">
          <Link to="/" className="auth-brand">
            <span className="auth-brand-icon">E</span>
            <span>Exam Portal</span>
          </Link>

          <div className="auth-intro-content">
            <span className="auth-eyebrow">LEARNING & EXAM PLATFORM</span>
            <h1>Chào mừng bạn quay trở lại!</h1>
            <p>
              Đăng nhập để tiếp tục học tập, quản lý lớp học
              và theo dõi kết quả kiểm tra của bạn.
            </p>
          </div>

          <div className="auth-intro-footer">
            YOUR LEARNING JOURNEY STARTS HERE
          </div>
        </div>

        <div className="auth-form-section">
          <div className="auth-form-heading">
            <span className="auth-mobile-brand">EXAM PORTAL</span>
            <h2>Đăng nhập</h2>
            <p>Nhập thông tin tài khoản để tiếp tục.</p>
          </div>

          <FormContent
            username={username}
            setUsername={setUsername}
            password={password}
            setPassword={setPassword}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            submitHandler={submitHandler}
            loading={loginReducer.loading}
            error={loginReducer.error}
          />

          <div className="auth-switch">
            Chưa có tài khoản?
            <Link to="/register"> Đăng ký ngay</Link>
          </div>

          <div className="auth-back-home">
            <Link to="/">← Quay lại trang chủ</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

const FormContent = ({
  username,
  setUsername,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  submitHandler,
  loading,
  error,
}) => {
  return (
    <form className="auth-form" onSubmit={submitHandler}>
      <div className="auth-field">
        <label htmlFor="login-username">Tên đăng nhập</label>
        <div className="auth-input-wrap">
          <FaUser className="auth-input-icon" />
          <input
            id="login-username"
            type="text"
            placeholder="Nhập tên đăng nhập"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />
        </div>
      </div>

      <div className="auth-field">
        <label htmlFor="login-password">Mật khẩu</label>
        <div className="auth-input-wrap">
          <FaLock className="auth-input-icon" />
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            className="auth-password-toggle"
            onClick={() => setShowPassword((previous) => !previous)}
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>
      </div>

      {error && (
        <div className="auth-error">
          {typeof error === "string"
            ? error
            : "Đăng nhập không thành công. Vui lòng kiểm tra lại thông tin."}
        </div>
      )}

      <button
        type="submit"
        className="auth-submit"
        disabled={loading}
      >
        {loading ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>

      {loading && <Loader />}
    </form>
  );
};

export default LoginPage;