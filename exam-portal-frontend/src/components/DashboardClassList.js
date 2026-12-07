import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaBookOpen,
  FaChalkboardTeacher,
  FaGraduationCap,
  FaRedo,
} from "react-icons/fa";
import "./DashboardClassList.css";

const API_URL = "http://localhost:8081/api/classroom";

// Số lớp tối đa hiển thị trên trang khởi đầu
const MAX_VISIBLE_CLASSES = 6;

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

/**
 * Danh sách lớp học dùng chung cho trang khởi đầu.
 *
 * role = "teacher": gọi GET /api/classroom/ (lớp do giảng viên phụ trách)
 * role = "student": gọi GET /api/classroom/my (lớp sinh viên đã tham gia)
 */
const DashboardClassList = ({ role }) => {
  const navigate = useNavigate();

  const isTeacher = role === "teacher";

  const endpoint = isTeacher ? `${API_URL}/` : `${API_URL}/my`;
  const allClassesPath = isTeacher ? "/teacherClasses" : "/myClasses";

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadClasses = useCallback(async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(endpoint, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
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
      setError(err.message || "Không thể tải danh sách lớp học.");
    } finally {
      setLoading(false);
    }
  }, [endpoint, navigate]);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  const visibleClasses = classes.slice(0, MAX_VISIBLE_CLASSES);

  const openClass = (classItem) => {
    if (isTeacher) {
      navigate(`/teacherClassDetails/${classItem.classId}`);
    } else {
      navigate(`/classDetails/${classItem.classId}`);
    }
  };

  return (
    <section className="dashboard-section">
      <div className="dashboard-section-heading">
        <h3>{isTeacher ? "Lớp học đang phụ trách" : "Lớp học của bạn"}</h3>

        <span>
          {loading
            ? "Đang tải..."
            : `${classes.length} lớp học`}
        </span>
      </div>

      {loading && (
        <div className="dashboard-empty-state">
          <h4>Đang tải danh sách lớp học...</h4>
          <p>Vui lòng chờ trong giây lát.</p>
        </div>
      )}

      {!loading && error && (
        <div className="dashboard-empty-state">
          <h4>Không thể tải danh sách lớp học</h4>
          <p>{error}</p>
          <button
            type="button"
            className="dashboard-class-retry"
            onClick={loadClasses}
          >
            <FaRedo /> Thử lại
          </button>
        </div>
      )}

      {!loading && !error && classes.length === 0 && (
        <div className="dashboard-empty-state">
          <div className="dashboard-empty-icon">
            {isTeacher ? <FaBookOpen /> : <FaGraduationCap />}
          </div>

          <h4>
            {isTeacher
              ? "Bạn chưa có lớp học nào"
              : "Bạn chưa tham gia lớp học nào"}
          </h4>

          <p>
            {isTeacher
              ? "Hãy tạo lớp học đầu tiên để bắt đầu quản lý hoạt động giảng dạy."
              : "Nhập mã lớp do giảng viên cung cấp để tham gia lớp học."}
          </p>

          <Link to={allClassesPath} className="dashboard-card-link">
            {isTeacher ? "Tạo lớp học →" : "Tham gia lớp học →"}
          </Link>
        </div>
      )}

      {!loading && !error && classes.length > 0 && (
        <>
          <div className="dashboard-card-grid">
            {visibleClasses.map((item) => (
              <div
                className="dashboard-card dashboard-class-card"
                key={item.classId}
                role="button"
                tabIndex={0}
                onClick={() => openClass(item)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    openClass(item);
                  }
                }}
              >
                <div className="dashboard-class-card-top">
                  <div className="dashboard-card-icon dashboard-class-icon">
                    <FaBookOpen />
                  </div>

                  <span className="dashboard-class-code">
                    {item.classCode || "Chưa có mã"}
                  </span>
                </div>

                <h4>{item.className || "Lớp học chưa có tên"}</h4>

                <p className="dashboard-class-description">
                  {item.description || "Chưa có mô tả cho lớp học này."}
                </p>

                <div className="dashboard-class-meta">
                  {!isTeacher && (
                    <div>
                      <FaChalkboardTeacher />
                      <span>{getTeacherName(item.teacher)}</span>
                    </div>
                  )}

                  <div>
                    <FaGraduationCap />
                    <span>{item.schoolYear || "Chưa cập nhật năm học"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="dashboard-class-footer">
            <Link to={allClassesPath} className="dashboard-card-link">
              {classes.length > MAX_VISIBLE_CLASSES
                ? `Xem tất cả ${classes.length} lớp học →`
                : "Đi đến trang lớp học →"}
            </Link>
          </div>
        </>
      )}
    </section>
  );
};

export default DashboardClassList;
