import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  FaEye,
  FaEyeSlash,
  FaLock,
  FaUser,
  FaPhone,
} from "react-icons/fa";
import { register } from "../actions/authActions";
import Loader from "../components/Loader";
import * as authConstants from "../constants/authConstants";
import "./AuthPage.css";

const RegisterPage = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const registerReducer = useSelector((state) => state.registerReducer);

  const submitHandler = (e) => {
    e.preventDefault();
    setValidationError("");

    if (password !== confirmPassword) {
      setValidationError("Mật khẩu xác nhận không khớp.");
      return;
    }

    const user = {
      firstName,
      lastName,
      username,
      password,
      phoneNumber,
    };

    register(dispatch, user).then((data) => {
      if (data?.type === authConstants.USER_REGISTER_SUCCESS) {
        navigate("/login");
      }
    });
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-register">
        <div className="auth-intro">
          <Link to="/" className="auth-brand">
            <span className="auth-brand-icon">E</span>
            <span>Exam Portal</span>
          </Link>

          <div className="auth-intro-content">
            <span className="auth-eyebrow">JOIN OUR PLATFORM</span>
            <h1>Bắt đầu hành trình học tập của bạn!</h1>
            <p>
              Tạo tài khoản để tham gia lớp học, thực hiện
              bài kiểm tra và theo dõi kết quả học tập.
            </p>
          </div>

          <div className="auth-intro-footer">
            LEARN • PRACTICE • IMPROVE
          </div>
        </div>

        <div className="auth-form-section auth-register-section">
          <div className="auth-form-heading">
            <span className="auth-mobile-brand">EXAM PORTAL</span>
            <h2>Tạo tài khoản</h2>
            <p>Điền thông tin bên dưới để đăng ký.</p>
          </div>

          <form className="auth-form" onSubmit={submitHandler}>
            <div className="auth-name-grid">
              <div className="auth-field">
                <label htmlFor="register-first-name">Họ</label>
                <div className="auth-input-wrap">
                  <input
                    id="register-first-name"
                    type="text"
                    placeholder="Nhập họ"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    autoComplete="family-name"
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="register-last-name">Tên</label>
                <div className="auth-input-wrap">
                  <input
                    id="register-last-name"
                    type="text"
                    placeholder="Nhập tên"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    autoComplete="given-name"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="register-username">Tên đăng nhập</label>
              <div className="auth-input-wrap">
                <FaUser className="auth-input-icon" />
                <input
                  id="register-username"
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
              <label htmlFor="register-phone">Số điện thoại</label>
              <div className="auth-input-wrap">
                <FaPhone className="auth-input-icon" />
                <input
                  id="register-phone"
                  type="tel"
                  placeholder="Nhập số điện thoại"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  autoComplete="tel"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="register-password">Mật khẩu</label>
              <div className="auth-input-wrap">
                <FaLock className="auth-input-icon" />
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Nhập mật khẩu"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="register-confirm-password">
                Xác nhận mật khẩu
              </label>
              <div className="auth-input-wrap">
                <FaLock className="auth-input-icon" />
                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Nhập lại mật khẩu"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword((previous) => !previous)
                  }
                  aria-label={
                    showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                  }
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {validationError && (
              <div className="auth-error">{validationError}</div>
            )}

            {registerReducer.error && (
              <div className="auth-error">
                {typeof registerReducer.error === "string"
                  ? registerReducer.error
                  : "Đăng ký không thành công. Vui lòng kiểm tra lại thông tin."}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={registerReducer.loading}
            >
              {registerReducer.loading
                ? "Đang tạo tài khoản..."
                : "Đăng ký"}
            </button>

            {registerReducer.loading && <Loader />}
          </form>

          <div className="auth-switch">
            Đã có tài khoản?
            <Link to="/login"> Đăng nhập</Link>
          </div>

          <div className="auth-back-home">
            <Link to="/">← Quay lại trang chủ</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;