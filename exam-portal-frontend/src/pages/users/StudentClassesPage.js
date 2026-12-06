
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBookOpen,
  FaChalkboardTeacher,
  FaPlus,
  FaSearch,
  FaSignOutAlt,
  FaUsers,
  FaGraduationCap,
  FaRedo,
  FaArrowRight,
} from "react-icons/fa";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./StudentClassesPage.css";

const API_URL = "http://localhost:8081/api/classroom";

const STUDENT_MENU_ITEMS = [
  { label: "Tổng quan", path: "/studentDashboard", icon: "home" },
  { label: "Lớp học của tôi", path: "/myClasses", icon: "courses" },
  { label: "Bài kiểm tra", path: "/quizzes", icon: "exams" },
  { label: "Kết quả", path: "/quizResults", icon: "results" },
  { label: "Hồ sơ cá nhân", path: "/profile", icon: "profile" },
];

const getToken = () => {
  const savedToken = localStorage.getItem("jwtToken");

  if (!savedToken) return null;

  try {
    return JSON.parse(savedToken);
  } catch {
    return savedToken;
  }
};

const getTeacherName = (teacher) => {
  if (!teacher) return "Chưa có thông tin";

  const fullName = [teacher.firstName, teacher.lastName]
    .filter(Boolean)
    .join(" ");

  return fullName || teacher.username || "Chưa có thông tin";
};

const StudentClassesPage = () => {
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [classCode, setClassCode] = useState("");

  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [leavingId, setLeavingId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadClasses = useCallback(async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/my`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.status === 401) {
        localStorage.removeItem("jwtToken");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Không thể tải danh sách lớp học.");
      }

      const data = await response.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message || "Không thể tải danh sách lớp học. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  // MỞ CHI TIẾT LỚP HỌC
  const handleViewClass = (classId) => {
    navigate(`/classDetails/${classId}`);
  };

  const handleJoinClass = async (e) => {
    e.preventDefault();

    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    const trimmedCode = classCode.trim();

    if (!trimmedCode) {
      setError("Vui lòng nhập mã lớp.");
      setMessage("");
      return;
    }

    try {
      setJoining(true);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/join`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          classCode: trimmedCode,
        }),
      });

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(responseText || "Không thể tham gia lớp học.");
      }

      setClassCode("");
      setMessage("Tham gia lớp học thành công.");
      await loadClasses();
    } catch (err) {
      setError(err.message || "Có lỗi xảy ra khi tham gia lớp.");
    } finally {
      setJoining(false);
    }
  };

  const handleLeaveClass = async (classId) => {
    if (!window.confirm("Bạn có chắc chắn muốn rời khỏi lớp học này?")) {
      return;
    }

    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLeavingId(classId);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${classId}/leave`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(responseText || "Không thể rời khỏi lớp học.");
      }

      setClasses((prevClasses) =>
        prevClasses.filter((item) => item.classId !== classId)
      );

      setMessage("Bạn đã rời khỏi lớp học thành công.");
    } catch (err) {
      setError(err.message || "Có lỗi xảy ra khi rời lớp.");
    } finally {
      setLeavingId(null);
    }
  };

  const filteredClasses = classes.filter((item) => {
    const keyword = searchTerm.trim().toLowerCase();

    if (!keyword) return true;

    const name = (item.className || "").toLowerCase();
    const code = (item.classCode || "").toLowerCase();
    const description = (item.description || "").toLowerCase();
    const teacher = getTeacherName(item.teacher).toLowerCase();

    return (
      name.includes(keyword) ||
      code.includes(keyword) ||
      description.includes(keyword) ||
      teacher.includes(keyword)
    );
  });

  return (
    <DashboardLayout
      role="Sinh viên"
      title="Lớp học của tôi"
      subtitle="Quản lý các lớp học mà bạn đã tham gia."
      menuItems={STUDENT_MENU_ITEMS}
    >
      <div className="student-classes">
        {/* WELCOME */}
        <section className="student-classes__welcome">
          <div className="student-classes__welcome-content">
            <span className="student-classes__eyebrow">
              MY LEARNING CLASSES
            </span>

            <h2>Không gian học tập của bạn</h2>

            <p>
              Tham gia lớp học bằng mã lớp, theo dõi thông tin
              và quản lý các lớp học của bạn.
            </p>
          </div>

          <div className="student-classes__welcome-icon">
            <FaGraduationCap />
          </div>
        </section>

        {/* JOIN CLASS */}
        <section className="student-classes__join">
          <div className="student-classes__join-heading">
            <div className="student-classes__join-icon">
              <FaPlus />
            </div>

            <div>
              <h3>Tham gia lớp học</h3>
              <p>Nhập mã lớp do giảng viên cung cấp để tham gia.</p>
            </div>
          </div>

          <form
            className="student-classes__join-form"
            onSubmit={handleJoinClass}
          >
            <input
              type="text"
              placeholder="Nhập mã lớp..."
              value={classCode}
              onChange={(e) => setClassCode(e.target.value)}
              disabled={joining}
            />

            <button type="submit" disabled={joining}>
              <FaPlus />
              {joining ? "Đang tham gia..." : "Tham gia lớp"}
            </button>
          </form>
        </section>

        {/* STATISTICS */}
        <section className="student-classes__stats">
          <div className="student-classes__stat-card">
            <div className="student-classes__stat-icon purple">
              <FaBookOpen />
            </div>

            <div>
              <span>Tổng số lớp đã tham gia</span>
              <h3>{classes.length}</h3>
            </div>
          </div>

          <div className="student-classes__stat-card">
            <div className="student-classes__stat-icon blue">
              <FaSearch />
            </div>

            <div>
              <span>Kết quả tìm kiếm</span>
              <h3>{filteredClasses.length}</h3>
            </div>
          </div>
        </section>

        {/* MESSAGE */}
        {message && (
          <div className="student-classes__message success">
            {message}
          </div>
        )}

        {error && (
          <div className="student-classes__message error">
            {error}
          </div>
        )}

        {/* CLASS LIST */}
        <section className="student-classes__section">
          <div className="student-classes__section-header">
            <div>
              <h3>Danh sách lớp học</h3>
              <p>Các lớp học bạn đang tham gia.</p>
            </div>

            <div className="student-classes__search">
              <FaSearch />

              <input
                type="text"
                placeholder="Tìm tên lớp, mã lớp..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Xóa tìm kiếm"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="student-classes__state">
              <div className="student-classes__spinner"></div>
              <h4>Đang tải danh sách lớp học...</h4>
              <p>Vui lòng chờ trong giây lát.</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && classes.length === 0 && (
            <div className="student-classes__state">
              <h4>Không thể tải danh sách lớp học</h4>
              <button
                type="button"
                className="student-classes__retry"
                onClick={loadClasses}
              >
                <FaRedo /> Thử lại
              </button>
            </div>
          )}

          {/* EMPTY */}
          {!loading && !error && classes.length === 0 && (
            <div className="student-classes__state">
              <div className="student-classes__empty-icon">
                <FaGraduationCap />
              </div>

              <h4>Bạn chưa tham gia lớp học nào</h4>

              <p>
                Nhập mã lớp ở phía trên để tham gia lớp học do
                giảng viên cung cấp.
              </p>
            </div>
          )}

          {/* NO SEARCH RESULT */}
          {!loading &&
            classes.length > 0 &&
            filteredClasses.length === 0 && (
              <div className="student-classes__state">
                <div className="student-classes__empty-icon">
                  <FaSearch />
                </div>

                <h4>Không tìm thấy lớp học</h4>
                <p>Hãy thử tìm kiếm bằng tên lớp hoặc mã lớp khác.</p>
              </div>
            )}

          {/* CLASS GRID */}
          {!loading && filteredClasses.length > 0 && (
            <div className="student-classes__grid">
              {filteredClasses.map((item, index) => (
                <article
                  className="student-class-card"
                  key={item.classId}
                  onClick={() => handleViewClass(item.classId)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleViewClass(item.classId);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  title="Xem chi tiết lớp học"
                >
                  <div className="student-class-card__top">
                    <div className="student-class-card__icon">
                      <FaBookOpen />
                    </div>

                    <span>
                      CLASS {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="student-class-card__body">
                    <h4>{item.className || "Lớp học chưa có tên"}</h4>

                    <p>
                      {item.description ||
                        "Chưa có mô tả cho lớp học này."}
                    </p>
                  </div>

                  <div className="student-class-card__code">
                    <span>MÃ LỚP</span>
                    <strong>{item.classCode || "Chưa có mã lớp"}</strong>
                  </div>

                  <div className="student-class-card__metadata">
                    <FaChalkboardTeacher />

                    <div>
                      <span>Giảng viên phụ trách</span>
                      <strong>{getTeacherName(item.teacher)}</strong>
                    </div>
                  </div>

                  <div className="student-class-card__metadata">
                    <FaGraduationCap />

                    <div>
                      <span>Năm học</span>
                      <strong>{item.schoolYear || "Chưa cập nhật"}</strong>
                    </div>
                  </div>

                  <div className="student-class-card__footer">
                    <span>
                      <FaUsers /> Lớp học
                    </span>

                    <div className="student-class-card__actions">
                      <span className="student-class-card__detail">
                        Chi tiết <FaArrowRight />
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLeaveClass(item.classId);
                        }}
                        disabled={leavingId === item.classId}
                      >
                        <FaSignOutAlt />
                        {leavingId === item.classId
                          ? "Đang xử lý..."
                          : "Rời lớp"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
};

export default StudentClassesPage;
