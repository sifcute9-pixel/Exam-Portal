import React, { useEffect, useMemo, useState } from "react";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaBookOpen,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./AdminClassesPage.css";

const API_URL = "http://localhost:8081/api/classroom";

const menuItems = [
  { label: "Tổng quan", path: "/adminDashboard", icon: "home" },
  { label: "Quản lý lớp học", path: "/adminClasses", icon: "courses" },
  { label: "Đề kiểm tra", path: "/adminQuizzes", icon: "exams" },
  { label: "Kết quả kiểm tra", path: "/adminallResult", icon: "results" },
  { label: "Quản lý tài khoản", path: "/adminUsers", icon: "users" },
  { label: "Hồ sơ cá nhân", path: "/adminProfile", icon: "profile" },
];

const emptyForm = {
  className: "",
  classCode: "",
  schoolYear: "",
  description: "",
  teacherId: "",
};

const getToken = () => {
  const savedToken = localStorage.getItem("jwtToken");

  if (!savedToken) return null;

  try {
    return JSON.parse(savedToken);
  } catch {
    return savedToken;
  }
};

const getErrorMessage = async (response) => {
  const message = await response.text();

  if (!message) {
    return `Yêu cầu thất bại (${response.status}).`;
  }

  try {
    const data = JSON.parse(message);
    return data.message || data.error || message;
  } catch {
    return message;
  }
};

const AdminClassesPage = () => {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [searchValue, setSearchValue] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const loadClasses = async () => {
    const token = getToken();

    if (!token) {
      setError("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Không thể tải danh sách lớp học.");
    } finally {
      setLoading(false);
    }
  };

  const loadTeachers = async () => {
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/teachers`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error(await getErrorMessage(response));
      const data = await response.json();
      setTeachers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Không thể tải danh sách giảng viên.");
    }
  };

  useEffect(() => {
    loadClasses();
    loadTeachers();
  }, []);

  const filteredClasses = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();

    if (!keyword) return classes;

    return classes.filter((item) => {
      return (
        (item.className || "").toLowerCase().includes(keyword) ||
        (item.classCode || "").toLowerCase().includes(keyword) ||
        (item.schoolYear || "").toLowerCase().includes(keyword) ||
        String(item.classId).includes(keyword)
      );
    });
  }, [classes, searchValue]);

  const openCreateForm = () => {
    setEditingClass(null);
    setFormData({ ...emptyForm });
    setFormError("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (classItem) => {
    setEditingClass(classItem);
    setFormData({
      className: classItem.className || "",
      classCode: classItem.classCode || "",
      schoolYear: classItem.schoolYear || "",
      description: classItem.description || "",
      teacherId: classItem.teacher?.userId
        ? String(classItem.teacher.userId)
        : "",
    });
    setFormError("");
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingClass(null);
    setFormData({ ...emptyForm });
    setFormError("");
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const token = getToken();

    if (!token) {
      setFormError("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
      return;
    }

    if (!formData.className.trim() || !formData.classCode.trim()) {
      setFormError("Tên lớp và mã lớp không được để trống.");
      return;
    }

    const payload = {
      className: formData.className.trim(),
      classCode: formData.classCode.trim(),
      schoolYear: formData.schoolYear.trim(),
      description: formData.description.trim(),
      teacherId: formData.teacherId ? Number(formData.teacherId) : null,
    };

    try {
      setSaving(true);
      setFormError("");

      const isEditing = Boolean(editingClass);

      const response = await fetch(
        isEditing
          ? `${API_URL}/${editingClass.classId}`
          : `${API_URL}/`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json; charset=utf-8",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setShowForm(false);
      setEditingClass(null);
      setFormData({ ...emptyForm });

      setSuccess(
        isEditing
          ? "Cập nhật lớp học thành công."
          : "Tạo lớp học thành công."
      );

      await loadClasses();
    } catch (err) {
      setFormError(err.message || "Không thể lưu lớp học.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (classItem) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa lớp "${classItem.className}" không?\n\nCác bài thi thuộc lớp sẽ được giữ lại nhưng không còn liên kết với lớp này.`
    );

    if (!confirmed) return;

    const token = getToken();

    if (!token) {
      setError("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
      return;
    }

    try {
      setDeletingId(classItem.classId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/${classItem.classId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setSuccess(`Đã xóa lớp "${classItem.className}" thành công.`);
      await loadClasses();
    } catch (err) {
      setError(err.message || "Không thể xóa lớp học.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardLayout
      role="Admin"
      title="Quản lý lớp học"
      subtitle="Quản lý danh sách lớp học trên toàn hệ thống."
      menuItems={menuItems}
    >
      <div className="admin-classes-page">
        <div className="admin-classes-toolbar">
          <div className="admin-classes-search">
            <FaSearch />
            <input
              type="text"
              placeholder="Tìm theo tên lớp, mã lớp, năm học hoặc ID..."
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => setSearchValue("")}
                title="Xóa tìm kiếm"
              >
                <FaTimes />
              </button>
            )}
          </div>

          <div className="admin-classes-toolbar-actions">
            <button
              type="button"
              className="admin-classes-refresh"
              onClick={loadClasses}
              disabled={loading}
            >
              <FaSyncAlt />
              Làm mới
            </button>

            <button
              type="button"
              className="admin-classes-add"
              onClick={openCreateForm}
            >
              <FaPlus />
              Thêm lớp học
            </button>
          </div>
        </div>

        {error && (
          <div className="admin-classes-alert admin-classes-alert-error">
            {error}
            <button type="button" onClick={() => setError("")}>
              <FaTimes />
            </button>
          </div>
        )}

        {success && (
          <div className="admin-classes-alert admin-classes-alert-success">
            {success}
            <button type="button" onClick={() => setSuccess("")}>
              <FaTimes />
            </button>
          </div>
        )}

        <div className="admin-classes-summary">
          <div className="admin-classes-summary-icon">
            <FaBookOpen />
          </div>
          <div>
            <span>Tổng số lớp học</span>
            <strong>{classes.length}</strong>
          </div>
          <div className="admin-classes-summary-divider" />
          <div>
            <span>Kết quả tìm kiếm</span>
            <strong>{filteredClasses.length}</strong>
          </div>
        </div>

        <div className="admin-classes-section-heading">
          <div>
            <h2>Danh sách lớp học</h2>
            <p>Thông tin các lớp học được quản lý trong hệ thống.</p>
          </div>
          <span>{filteredClasses.length} lớp</span>
        </div>

        {loading ? (
          <div className="admin-classes-state">
            <div className="admin-classes-spinner" />
            <p>Đang tải danh sách lớp học...</p>
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="admin-classes-empty">
            <div className="admin-classes-empty-icon">
              <FaBookOpen />
            </div>
            <h3>
              {searchValue
                ? "Không tìm thấy lớp học"
                : "Chưa có lớp học nào"}
            </h3>
            <p>
              {searchValue
                ? "Hãy thử tìm kiếm bằng từ khóa khác."
                : "Thêm lớp học mới để bắt đầu quản lý."}
            </p>
            {!searchValue && (
              <button type="button" onClick={openCreateForm}>
                <FaPlus />
                Thêm lớp học
              </button>
            )}
          </div>
        ) : (
          <div className="admin-classes-grid">
            {filteredClasses.map((item) => (
              <article
                className="admin-classes-card"
                key={item.classId}
              >
                <div className="admin-classes-card-top">
                  <div className="admin-classes-card-icon">
                    <FaBookOpen />
                  </div>
                  <span className="admin-classes-code">
                    {item.classCode}
                  </span>
                </div>

                <div className="admin-classes-card-id">
                  LỚP HỌC #{item.classId}
                </div>

                <h3>{item.className}</h3>

                <p className="admin-classes-description">
                  {item.description || "Chưa có mô tả cho lớp học này."}
                </p>

                <div className="admin-classes-meta">
                  <span>Năm học</span>
                  <strong>{item.schoolYear || "Chưa cập nhật"}</strong>
                </div>

                <div className="admin-classes-meta">
                  <span>Giảng viên phụ trách</span>
                  <strong>
                    {item.teacher
                      ? `${item.teacher.firstName || ""} ${item.teacher.lastName || ""}`.trim() || item.teacher.username
                      : "Chưa phân công"}
                  </strong>
                </div>

                <div className="admin-classes-card-actions">
                  <button
                    type="button"
                    className="admin-classes-edit"
                    onClick={() => openEditForm(item)}
                  >
                    <FaEdit />
                    Chỉnh sửa
                  </button>

                  <button
                    type="button"
                    className="admin-classes-delete"
                    onClick={() => handleDelete(item)}
                    disabled={deletingId === item.classId}
                  >
                    <FaTrash />
                    {deletingId === item.classId ? "Đang xóa..." : "Xóa"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {showForm && (
          <div
            className="admin-classes-modal-overlay"
            onClick={closeForm}
          >
            <div
              className="admin-classes-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="admin-classes-modal-heading">
                <div>
                  <h2>
                    {editingClass ? "Chỉnh sửa lớp học" : "Thêm lớp học"}
                  </h2>
                  <p>Nhập thông tin lớp học bên dưới.</p>
                </div>

                <button
                  type="button"
                  className="admin-classes-modal-close"
                  onClick={closeForm}
                  disabled={saving}
                  aria-label="Đóng"
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="admin-classes-form-group">
                  <label htmlFor="adminClassName">
                    Tên lớp <span>*</span>
                  </label>
                  <input
                    id="adminClassName"
                    name="className"
                    value={formData.className}
                    onChange={handleInputChange}
                    placeholder="Ví dụ: Java Programming"
                    maxLength={255}
                    required
                  />
                </div>

                <div className="admin-classes-form-group">
                  <label htmlFor="adminClassCode">
                    Mã lớp <span>*</span>
                  </label>
                  <input
                    id="adminClassCode"
                    name="classCode"
                    value={formData.classCode}
                    onChange={handleInputChange}
                    placeholder="Ví dụ: JAVA-2026"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="admin-classes-form-group">
                  <label htmlFor="adminSchoolYear">Năm học</label>
                  <input
                    id="adminSchoolYear"
                    name="schoolYear"
                    value={formData.schoolYear}
                    onChange={handleInputChange}
                    placeholder="Ví dụ: 2026-2027"
                  />
                </div>

                <div className="admin-classes-form-group">
                  <label htmlFor="adminClassTeacher">
                    Giảng viên phụ trách <span>*</span>
                  </label>
                  <select
                    id="adminClassTeacher"
                    name="teacherId"
                    value={formData.teacherId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">-- Chọn giảng viên --</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.userId} value={teacher.userId}>
                        {`${teacher.firstName || ""} ${teacher.lastName || ""}`.trim() || teacher.username} ({teacher.username})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-classes-form-group">
                  <label htmlFor="adminClassDescription">Mô tả</label>
                  <textarea
                    id="adminClassDescription"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Nhập mô tả lớp học..."
                    rows="4"
                    maxLength={1000}
                  />
                </div>

                {formError && (
                  <div className="admin-classes-alert admin-classes-alert-error">
                    {formError}
                  </div>
                )}

                <div className="admin-classes-form-note">
                  Người tạo lớp được lưu riêng; giảng viên được chọn sẽ phụ trách quản lý lớp.
                </div>

                <div className="admin-classes-form-actions">
                  <button
                    type="button"
                    className="admin-classes-cancel"
                    onClick={closeForm}
                    disabled={saving}
                  >
                    Hủy
                  </button>

                  <button
                    type="submit"
                    className="admin-classes-save"
                    disabled={saving}
                  >
                    {saving
                      ? "Đang lưu..."
                      : editingClass
                      ? "Lưu thay đổi"
                      : "Tạo lớp học"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminClassesPage;