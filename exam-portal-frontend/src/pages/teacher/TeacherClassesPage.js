
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaEye,
  FaTrash,
  FaTimes,
  FaBookOpen,
  FaSyncAlt,
} from "react-icons/fa";
import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./TeacherClassesPage.css";

const API_URL = "http://localhost:8081/api/classroom";

const menuItems = [
  { label: "Tổng quan", path: "/teacherDashboard", icon: "home" },
  { label: "Lớp phụ trách", path: "/teacherClasses", icon: "courses" },
  { label: "Đề kiểm tra", path: "/teacherQuizzes", icon: "exams" },
  { label: "Sinh viên", path: "/teacherStudents", icon: "users" },
  { label: "Hồ sơ cá nhân", path: "/profile", icon: "profile" },
];

const emptyForm = {
  className: "",
  classCode: "",
  description: "",
  schoolYear: "",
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

const TeacherClassesPage = () => {
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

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
        throw new Error("Không thể tải danh sách lớp học.");
      }

      const data = await response.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Đã xảy ra lỗi khi tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const filteredClasses = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();

    if (!keyword) return classes;

    return classes.filter((item) => {
      return (
        item.className?.toLowerCase().includes(keyword) ||
        item.classCode?.toLowerCase().includes(keyword) ||
        item.schoolYear?.toLowerCase().includes(keyword)
      );
    });
  }, [classes, searchValue]);

  const openAddForm = () => {
    setEditingClass(null);
    setFormData(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (classItem) => {
    setEditingClass(classItem);
    setFormData({
      className: classItem.className || "",
      classCode: classItem.classCode || "",
      description: classItem.description || "",
      schoolYear: classItem.schoolYear || "",
    });
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingClass(null);
    setFormData(emptyForm);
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
      setError("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
      return;
    }

    if (!formData.className.trim() || !formData.classCode.trim()) {
      setError("Vui lòng nhập tên lớp và mã lớp.");
      return;
    }

    const payload = {
      className: formData.className.trim(),
      classCode: formData.classCode.trim(),
      description: formData.description.trim(),
      schoolYear: formData.schoolYear.trim(),
    };

    try {
      setSaving(true);
      setError("");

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
        const message = await response.text();
        throw new Error(message || "Không thể lưu thông tin lớp học.");
      }

      setShowForm(false);
      setEditingClass(null);
      setFormData(emptyForm);

      await loadClasses();
    } catch (err) {
      setError(err.message || "Đã xảy ra lỗi khi lưu lớp học.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (classItem) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa lớp "${classItem.className}" không?`
    );

    if (!confirmed) return;

    const token = getToken();

    if (!token) {
      setError("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API_URL}/${classItem.classId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Không thể xóa lớp học.");
      }

      await loadClasses();
    } catch (err) {
      setError(err.message || "Đã xảy ra lỗi khi xóa lớp học.");
    }
  };

  return (
    <DashboardLayout
      role="Giảng viên"
      title="Lớp phụ trách"
      subtitle="Tạo và quản lý các lớp học do bạn phụ trách."
      menuItems={menuItems}
    >
      <div className="teacher-class-page">
        <div className="teacher-class-toolbar">
          <div className="teacher-class-search">
            <FaSearch />
            <input
              type="text"
              placeholder="Tìm theo tên lớp, mã lớp hoặc năm học..."
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
            />
          </div>

          <div className="teacher-class-toolbar-actions">
            <button
              className="teacher-class-refresh"
              onClick={loadClasses}
              disabled={loading}
            >
              <FaSyncAlt />
              Làm mới
            </button>

            <button
              className="teacher-class-add"
              onClick={openAddForm}
            >
              <FaPlus />
              Thêm lớp học
            </button>
          </div>
        </div>

        <div className="teacher-class-summary">
          <div className="teacher-class-summary-icon">
            <FaBookOpen />
          </div>
          <div>
            <span>Tổng số lớp phụ trách</span>
            <strong>{classes.length}</strong>
          </div>
        </div>

        {error && !showForm && (
          <div className="teacher-class-error">{error}</div>
        )}

        <div className="teacher-class-section-heading">
          <div>
            <h2>Danh sách lớp học</h2>
            <p>Các lớp học được tạo bởi tài khoản giảng viên của bạn.</p>
          </div>
          <span>{filteredClasses.length} lớp học</span>
        </div>

        {loading ? (
          <div className="teacher-class-state">
            Đang tải danh sách lớp học...
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="teacher-class-empty">
            <div className="teacher-class-empty-icon">
              <FaBookOpen />
            </div>
            <h3>
              {searchValue
                ? "Không tìm thấy lớp học"
                : "Bạn chưa có lớp học nào"}
            </h3>
            <p>
              {searchValue
                ? "Thử tìm kiếm bằng tên lớp hoặc mã lớp khác."
                : "Tạo lớp học đầu tiên để bắt đầu quản lý hoạt động giảng dạy."}
            </p>
            {!searchValue && (
              <button onClick={openAddForm}>
                <FaPlus />
                Tạo lớp học
              </button>
            )}
          </div>
        ) : (
          <div className="teacher-class-grid">
            {filteredClasses.map((item) => (
              <div className="teacher-class-card" key={item.classId}>
                <div className="teacher-class-card-top">
                  <div className="teacher-class-card-icon">
                    <FaBookOpen />
                  </div>

                  <span className="teacher-class-code">
                    {item.classCode}
                  </span>
                </div>

                <h3>{item.className}</h3>

                <p className="teacher-class-description">
                  {item.description || "Chưa có mô tả cho lớp học này."}
                </p>

                <div className="teacher-class-meta">
                  <span>Năm học</span>
                  <strong>{item.schoolYear || "Chưa cập nhật"}</strong>
                </div>

                <div className="teacher-class-card-actions">
                  <button
                    className="teacher-class-edit"
                    onClick={() =>
                      navigate(`/teacherClassDetails/${item.classId}`)
                    }
                  >
                    <FaEye />
                    Xem chi tiết
                  </button>

                  <button
                    className="teacher-class-edit"
                    onClick={() => openEditForm(item)}
                  >
                    <FaEdit />
                    Chỉnh sửa
                  </button>

                  <button
                    className="teacher-class-delete"
                    onClick={() => handleDelete(item)}
                  >
                    <FaTrash />
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div
          className="teacher-class-modal-overlay"
          onClick={closeForm}
        >
          <div
            className="teacher-class-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="teacher-class-modal-heading">
              <div>
                <h2>
                  {editingClass ? "Chỉnh sửa lớp học" : "Thêm lớp học"}
                </h2>
                <p>Nhập thông tin lớp học bên dưới.</p>
              </div>

              <button
                className="teacher-class-modal-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Đóng"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="teacher-class-form-group">
                <label htmlFor="className">
                  Tên lớp <span>*</span>
                </label>
                <input
                  id="className"
                  name="className"
                  value={formData.className}
                  onChange={handleInputChange}
                  placeholder="Ví dụ: Lớp Java 2026"
                  required
                />
              </div>

              <div className="teacher-class-form-group">
                <label htmlFor="classCode">
                  Mã lớp <span>*</span>
                </label>
                <input
                  id="classCode"
                  name="classCode"
                  value={formData.classCode}
                  onChange={handleInputChange}
                  placeholder="Ví dụ: JAVA-2026"
                  required
                />
              </div>

              <div className="teacher-class-form-group">
                <label htmlFor="schoolYear">Năm học</label>
                <input
                  id="schoolYear"
                  name="schoolYear"
                  value={formData.schoolYear}
                  onChange={handleInputChange}
                  placeholder="Ví dụ: 2026-2027"
                />
              </div>

              <div className="teacher-class-form-group">
                <label htmlFor="description">Mô tả</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Nhập mô tả cho lớp học..."
                  rows="4"
                />
              </div>

              {error && (
                <div className="teacher-class-error">{error}</div>
              )}

              <div className="teacher-class-form-actions">
                <button
                  type="button"
                  className="teacher-class-cancel"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="teacher-class-save"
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
    </DashboardLayout>
  );
};

export default TeacherClassesPage;
