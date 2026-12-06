
import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Form,
  Spinner,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaUser,
  FaUserEdit,
  FaPhone,
  FaIdBadge,
  FaShieldAlt,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";

import DashboardLayout from "./DashboardLayout";
import "./Dashboard.css";
import "./ProfilePage.css";

const getToken = () => {
  const storedToken = localStorage.getItem("jwtToken");

  if (!storedToken) return null;

  try {
    return JSON.parse(storedToken);
  } catch {
    return storedToken;
  }
};

// Đồng bộ thông tin hồ sơ với localStorage
const syncStoredUser = (profile) => {
  let currentUser = {};

  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    currentUser = {};
  }

  const updatedUser = {
    ...currentUser,
    ...profile,
  };

  localStorage.setItem("user", JSON.stringify(updatedUser));

  return updatedUser;
};

const ProfilePage = ({ pageRole, menuItems }) => {
  const navigate = useNavigate();
  const token = getToken();

  const [user, setUser] = useState(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const loadProfile = async () => {
      try {
        const response = await axios.get("/api/user/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Đồng bộ dữ liệu hồ sơ vào localStorage
        const profile = syncStoredUser(response.data);

        setUser(profile);

        setFormData({
          firstName: profile.firstName || "",
          lastName: profile.lastName || "",
          phoneNumber: profile.phoneNumber || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Không thể tải hồ sơ. Vui lòng thử lại."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate, token]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setIsEditing(true);
    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    setFormData({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      phoneNumber: user.phoneNumber || "",
    });

    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.put(
        "/api/user/profile",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Đồng bộ dữ liệu mới sau khi cập nhật
      const updatedUser = syncStoredUser(response.data);

      setUser(updatedUser);

      setFormData({
        firstName: updatedUser.firstName || "",
        lastName: updatedUser.lastName || "",
        phoneNumber: updatedUser.phoneNumber || "",
      });

      setIsEditing(false);
      setSuccess("Thông tin cá nhân đã được cập nhật thành công.");
    } catch (err) {
      setError(
        typeof err.response?.data === "string"
          ? err.response.data
          : "Không thể cập nhật hồ sơ. Vui lòng thử lại."
      );
    } finally {
      setSaving(false);
    }
  };

  const getRoleName = () => {
    const roles = user?.roles || [];
    const roleNames = roles.map((role) => role.roleName);

    if (roleNames.includes("ADMIN")) return "Quản trị viên";
    if (roleNames.includes("TEACHER")) return "Giảng viên";
    if (roleNames.includes("USER")) return "Sinh viên";

    return pageRole || "Người dùng";
  };

  const fullName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
    : "";

  const displayName = fullName || user?.username || "Người dùng";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  const profileContent = (
    <div className="profile-main">
      {loading ? (
        <div className="profile-loading">
          <Spinner animation="border" />
          <p>Đang tải thông tin hồ sơ...</p>
        </div>
      ) : !user ? (
        <div className="profile-error">
          <Alert variant="danger">
            {error || "Không tìm thấy hồ sơ người dùng."}
          </Alert>

          <Button
            className="profile-retry-button"
            onClick={() => window.location.reload()}
          >
            Thử tải lại
          </Button>
        </div>
      ) : (
        <>
          <div className="profile-intro">
            <div>
              <div className="profile-section-label">
                ACCOUNT SETTINGS
              </div>

              <h2>Thông tin cá nhân</h2>

              <p>
                Quản lý thông tin và cập nhật tài khoản Exam Portal của bạn.
              </p>
            </div>

            <div className="profile-intro-icon">
              <FaUser />
            </div>
          </div>

          {error && (
            <Alert
              variant="danger"
              className="profile-alert"
            >
              <FaExclamationCircle />
              <span>{error}</span>
            </Alert>
          )}

          {success && (
            <Alert
              variant="success"
              className="profile-alert"
            >
              <FaCheckCircle />
              <span>{success}</span>
            </Alert>
          )}

          <section className="profile-hero">
            <div className="profile-avatar">
              {initials || "U"}
            </div>

            <div className="profile-hero-info">
              <span className="profile-hero-caption">
                TÀI KHOẢN EXAM PORTAL
              </span>

              <h3>{displayName}</h3>

              <p className="profile-username">
                @{user.username}
              </p>

              <div className="profile-hero-tags">
                <span className="profile-role">
                  <FaShieldAlt />
                  {getRoleName()}
                </span>

                <span
                  className={`profile-status ${
                    user.active ? "active" : "inactive"
                  }`}
                >
                  <span className="status-dot"></span>
                  {user.active ? "Đang hoạt động" : "Đã khóa"}
                </span>
              </div>
            </div>

            {!isEditing && (
              <Button
                className="profile-edit-button"
                onClick={handleEdit}
              >
                <FaUserEdit />
                Chỉnh sửa hồ sơ
              </Button>
            )}
          </section>

          <section className="profile-card">
            <div className="profile-card-header">
              <div>
                <span className="profile-card-eyebrow">
                  PERSONAL INFORMATION
                </span>

                <h4>
                  {isEditing
                    ? "Cập nhật thông tin"
                    : "Chi tiết tài khoản"}
                </h4>

                <p>
                  {isEditing
                    ? "Điền thông tin mới vào các trường bên dưới."
                    : "Thông tin cá nhân đang được sử dụng trong hệ thống."}
                </p>
              </div>

              <div className="profile-card-icon">
                <FaIdBadge />
              </div>
            </div>

            {!isEditing ? (
              <div className="profile-info-grid">
                <div className="profile-info-item">
                  <div className="profile-info-label">
                    <FaUser />
                    Họ
                  </div>

                  <strong>
                    {user.firstName || "Chưa cập nhật"}
                  </strong>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-label">
                    <FaUser />
                    Tên
                  </div>

                  <strong>
                    {user.lastName || "Chưa cập nhật"}
                  </strong>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-label">
                    <FaIdBadge />
                    Tên đăng nhập
                  </div>

                  <strong>{user.username}</strong>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-label">
                    <FaPhone />
                    Số điện thoại
                  </div>

                  <strong>
                    {user.phoneNumber || "Chưa cập nhật"}
                  </strong>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-label">
                    <FaShieldAlt />
                    Vai trò
                  </div>

                  <strong>{getRoleName()}</strong>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-label">
                    <FaCheckCircle />
                    Trạng thái
                  </div>

                  <strong
                    className={
                      user.active
                        ? "profile-text-active"
                        : "profile-text-inactive"
                    }
                  >
                    {user.active
                      ? "Đang hoạt động"
                      : "Đã khóa"}
                  </strong>
                </div>
              </div>
            ) : (
              <Form
                onSubmit={handleSave}
                className="profile-form"
              >
                <div className="profile-form-grid">
                  <Form.Group>
                    <Form.Label>Họ</Form.Label>

                    <Form.Control
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                      maxLength={100}
                      placeholder="Nhập họ của bạn"
                    />
                  </Form.Group>

                  <Form.Group>
                    <Form.Label>Tên</Form.Label>

                    <Form.Control
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                      maxLength={100}
                      placeholder="Nhập tên của bạn"
                    />
                  </Form.Group>

                  <Form.Group>
                    <Form.Label>Tên đăng nhập</Form.Label>

                    <Form.Control
                      value={user.username}
                      disabled
                    />

                    <Form.Text>
                      Tên đăng nhập không thể thay đổi.
                    </Form.Text>
                  </Form.Group>

                  <Form.Group>
                    <Form.Label>Số điện thoại</Form.Label>

                    <Form.Control
                      name="phoneNumber"
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      required
                      maxLength={20}
                      placeholder="Nhập số điện thoại"
                    />
                  </Form.Group>
                </div>

                <div className="profile-form-actions">
                  <Button
                    type="submit"
                    className="profile-save-button"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <Spinner
                          animation="border"
                          size="sm"
                        />
                        Đang lưu...
                      </>
                    ) : (
                      "Lưu thay đổi"
                    )}
                  </Button>

                  <Button
                    type="button"
                    className="profile-cancel-button"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Hủy bỏ
                  </Button>
                </div>
              </Form>
            )}
          </section>

          <div className="profile-security-note">
            <FaShieldAlt />

            <div>
              <strong>Thông tin tài khoản được bảo vệ</strong>
              <p>
                Chỉ những thông tin được phép chỉnh sửa mới có thể
                thay đổi từ trang hồ sơ cá nhân.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return (
    <DashboardLayout
      role={pageRole}
      title="Hồ sơ cá nhân"
      subtitle="Quản lý và cập nhật thông tin tài khoản của bạn."
      menuItems={menuItems}
    >
      {profileContent}
    </DashboardLayout>
  );
};

export default ProfilePage;
