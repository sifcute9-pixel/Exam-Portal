import React, { useEffect, useMemo, useState } from "react";
import {
  FaSearch,
  FaSyncAlt,
  FaUsers,
  FaBookOpen,
  FaUserGraduate,
} from "react-icons/fa";
import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./TeacherStudentsPage.css";

const API_URL = "http://localhost:8081/api/classroom";

const menuItems = [
  { label: "Tổng quan", path: "/teacherDashboard", icon: "home" },
  { label: "Lớp phụ trách", path: "/teacherClasses", icon: "courses" },
  { label: "Đề kiểm tra", path: "/teacherQuizzes", icon: "exams" },
  { label: "Sinh viên", path: "/teacherStudents", icon: "users" },
  { label: "Hồ sơ cá nhân", path: "/teacherProfile", icon: "profile" },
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

const getFullName = (student) => {
  const fullName = [student.firstName, student.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || student.username || "Chưa cập nhật";
};

const TeacherStudentsPage = () => {
  const [classes, setClasses] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [selectedClassId, setSelectedClassId] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStudents = async () => {
    const token = getToken();

    if (!token) {
      setError("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/students/overview`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || "Không thể tải danh sách sinh viên."
        );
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
    loadStudents();
  }, []);

  // Mỗi dòng của bảng là một sinh viên trong một lớp cụ thể.
  const rows = useMemo(() => {
    const result = [];

    classes.forEach((classItem) => {
      (classItem.students || []).forEach((student) => {
        result.push({
          key: `${classItem.classId}-${student.userId}`,
          student,
          classItem,
        });
      });
    });

    return result;
  }, [classes]);

  const filteredRows = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();

    return rows.filter(({ student, classItem }) => {
      if (
        selectedClassId !== "all" &&
        String(classItem.classId) !== selectedClassId
      ) {
        return false;
      }

      if (!keyword) return true;

      return (
        getFullName(student).toLowerCase().includes(keyword) ||
        student.username?.toLowerCase().includes(keyword) ||
        student.phoneNumber?.toLowerCase().includes(keyword) ||
        classItem.className?.toLowerCase().includes(keyword) ||
        classItem.classCode?.toLowerCase().includes(keyword)
      );
    });
  }, [rows, searchValue, selectedClassId]);

  // Một sinh viên học nhiều lớp của giảng viên vẫn chỉ tính một lần.
  const totalStudents = useMemo(
    () => new Set(rows.map((row) => row.student.userId)).size,
    [rows]
  );

  const hasFilter =
    Boolean(searchValue.trim()) || selectedClassId !== "all";

  return (
    <DashboardLayout
      role="Giảng viên"
      title="Sinh viên"
      subtitle="Theo dõi danh sách sinh viên đã tham gia các lớp bạn phụ trách."
      menuItems={menuItems}
    >
      <div className="teacher-student-page">
        <div className="teacher-student-toolbar">
          <div className="teacher-student-search">
            <FaSearch />
            <input
              type="text"
              placeholder="Tìm theo tên, tài khoản, số điện thoại hoặc lớp..."
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
            />
          </div>

          <div className="teacher-student-toolbar-actions">
            <select
              className="teacher-student-select"
              value={selectedClassId}
              onChange={(event) => setSelectedClassId(event.target.value)}
            >
              <option value="all">Tất cả lớp học</option>
              {classes.map((classItem) => (
                <option
                  key={classItem.classId}
                  value={String(classItem.classId)}
                >
                  {classItem.className} ({classItem.classCode})
                </option>
              ))}
            </select>

            <button
              className="teacher-student-refresh"
              onClick={loadStudents}
              disabled={loading}
            >
              <FaSyncAlt />
              Làm mới
            </button>
          </div>
        </div>

        <div className="teacher-student-summary-row">
          <div className="teacher-student-summary">
            <div className="teacher-student-summary-icon">
              <FaUserGraduate />
            </div>
            <div>
              <span>Tổng số sinh viên</span>
              <strong>{totalStudents}</strong>
            </div>
          </div>

          <div className="teacher-student-summary">
            <div className="teacher-student-summary-icon">
              <FaBookOpen />
            </div>
            <div>
              <span>Số lớp phụ trách</span>
              <strong>{classes.length}</strong>
            </div>
          </div>
        </div>

        {error && <div className="teacher-student-error">{error}</div>}

        <div className="teacher-student-section-heading">
          <div>
            <h2>Danh sách sinh viên</h2>
            <p>
              Sinh viên tham gia lớp bằng mã lớp và sẽ xuất hiện tại đây.
            </p>
          </div>
          <span>{filteredRows.length} kết quả</span>
        </div>

        {loading ? (
          <div className="teacher-student-state">
            Đang tải danh sách sinh viên...
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="teacher-student-empty">
            <div className="teacher-student-empty-icon">
              <FaUsers />
            </div>
            <h3>
              {hasFilter
                ? "Không tìm thấy sinh viên"
                : classes.length === 0
                ? "Bạn chưa có lớp học nào"
                : "Chưa có sinh viên tham gia"}
            </h3>
            <p>
              {hasFilter
                ? "Thử đổi từ khóa tìm kiếm hoặc chọn lớp học khác."
                : classes.length === 0
                ? "Hãy tạo lớp học trong mục Lớp phụ trách, sau đó gửi mã lớp cho sinh viên."
                : "Gửi mã lớp cho sinh viên để họ tham gia lớp học của bạn."}
            </p>
          </div>
        ) : (
          <div className="teacher-student-table-wrapper">
            <table className="teacher-student-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Sinh viên</th>
                  <th>Tài khoản</th>
                  <th>Số điện thoại</th>
                  <th>Lớp học</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>

              <tbody>
                {filteredRows.map(({ key, student, classItem }, index) => {
                  const fullName = getFullName(student);

                  return (
                    <tr key={key}>
                      <td>{index + 1}</td>

                      <td>
                        <div className="teacher-student-name">
                          <span className="teacher-student-avatar">
                            {fullName.charAt(0).toUpperCase()}
                          </span>
                          <strong>{fullName}</strong>
                        </div>
                      </td>

                      <td>{student.username || "Chưa cập nhật"}</td>

                      <td>{student.phoneNumber || "Chưa cập nhật"}</td>

                      <td>
                        <div className="teacher-student-class">
                          <strong>{classItem.className}</strong>
                          <span>{classItem.classCode}</span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`teacher-student-status ${
                            student.active
                              ? "teacher-student-status-active"
                              : "teacher-student-status-inactive"
                          }`}
                        >
                          {student.active ? "Hoạt động" : "Đã khóa"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TeacherStudentsPage;