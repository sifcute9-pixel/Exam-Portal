import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaBookOpen,
  FaCalendarAlt,
  FaClipboardList,
  FaEdit,
  FaPlus,
  FaQuestionCircle,
  FaRedo,
  FaSearch,
  FaUserGraduate,
  FaUsers,
} from "react-icons/fa";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./TeacherClassDetailPage.css";

const CLASS_API = "http://localhost:8081/api/classroom";
const QUIZ_API = "http://localhost:8081/api/quiz";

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

const getResponseData = async (response) => {
  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const getErrorMessage = (data, fallback) => {
  if (typeof data === "string" && data.trim()) {
    return data;
  }

  return data?.message || data?.error || fallback;
};

const getFullName = (student) => {
  const fullName = [student.firstName, student.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || student.username || "Chưa cập nhật";
};

const isQuizActive = (quiz) =>
  Boolean(quiz.isActive ?? quiz.iactive ?? quiz.iActive ?? false);

const TeacherClassDetailPage = () => {
  const navigate = useNavigate();
  const { classId } = useParams();

  const [classRoom, setClassRoom] = useState(null);
  const [students, setStudents] = useState([]);
  const [quizzes, setQuizzes] = useState([]);

  const [loadingClass, setLoadingClass] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);

  const [classError, setClassError] = useState("");
  const [studentError, setStudentError] = useState("");
  const [quizError, setQuizError] = useState("");

  const [studentSearch, setStudentSearch] = useState("");
  const [quizSearch, setQuizSearch] = useState("");

  // Gọi API chung, tự chuyển về trang đăng nhập khi hết phiên
  const request = useCallback(
    async (url) => {
      const token = getToken();

      if (!token) {
        navigate("/login");
        return null;
      }

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await getResponseData(response);

      if (response.status === 401) {
        localStorage.removeItem("jwtToken");
        navigate("/login");
        return null;
      }

      if (!response.ok) {
        throw new Error(getErrorMessage(data, "Không thể tải dữ liệu."));
      }

      return data;
    },
    [navigate]
  );

  // Thông tin lớp. Backend chỉ cho giảng viên phụ trách (hoặc Admin) xem.
  const loadClass = useCallback(async () => {
    try {
      setLoadingClass(true);
      setClassError("");

      const data = await request(`${CLASS_API}/${classId}`);

      if (data) setClassRoom(data);
    } catch (err) {
      setClassError(err.message || "Không thể tải thông tin lớp học.");
    } finally {
      setLoadingClass(false);
    }
  }, [classId, request]);

  // Sinh viên của đúng lớp đang mở
  const loadStudents = useCallback(async () => {
    try {
      setLoadingStudents(true);
      setStudentError("");

      const data = await request(`${CLASS_API}/students/overview`);

      if (!data) return;

      const currentClass = (Array.isArray(data) ? data : []).find(
        (item) => String(item.classId) === String(classId)
      );

      setStudents(
        Array.isArray(currentClass?.students) ? currentClass.students : []
      );
    } catch (err) {
      setStudentError(
        err.message || "Không thể tải danh sách sinh viên."
      );
    } finally {
      setLoadingStudents(false);
    }
  }, [classId, request]);

  // Đề kiểm tra của đúng lớp đang mở
  const loadQuizzes = useCallback(async () => {
    try {
      setLoadingQuizzes(true);
      setQuizError("");

      const data = await request(`${QUIZ_API}/`);

      if (!data) return;

      const classQuizzes = (Array.isArray(data) ? data : []).filter(
        (quiz) => String(quiz.classRoom?.classId) === String(classId)
      );

      setQuizzes(classQuizzes);
    } catch (err) {
      setQuizError(
        err.message || "Không thể tải danh sách đề kiểm tra."
      );
    } finally {
      setLoadingQuizzes(false);
    }
  }, [classId, request]);

  const loadAll = useCallback(() => {
    // Đổi sang lớp khác thì bỏ dữ liệu của lớp trước
    setClassRoom(null);
    setStudents([]);
    setQuizzes([]);

    loadClass();
    loadStudents();
    loadQuizzes();
  }, [loadClass, loadStudents, loadQuizzes]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredStudents = useMemo(() => {
    const keyword = studentSearch.trim().toLowerCase();

    if (!keyword) return students;

    return students.filter(
      (student) =>
        getFullName(student).toLowerCase().includes(keyword) ||
        student.username?.toLowerCase().includes(keyword) ||
        student.phoneNumber?.toLowerCase().includes(keyword)
    );
  }, [students, studentSearch]);

  const filteredQuizzes = useMemo(() => {
    const keyword = quizSearch.trim().toLowerCase();

    if (!keyword) return quizzes;

    return quizzes.filter(
      (quiz) =>
        (quiz.title || "").toLowerCase().includes(keyword) ||
        (quiz.description || "").toLowerCase().includes(keyword)
    );
  }, [quizzes, quizSearch]);

  return (
    <DashboardLayout
      role="Giảng viên"
      title="Chi tiết lớp học"
      subtitle="Đề kiểm tra và sinh viên thuộc lớp học này."
      menuItems={menuItems}
    >
      <div className="teacher-class-detail">
        <button
          type="button"
          className="teacher-class-detail__back"
          onClick={() => navigate("/teacherClasses")}
        >
          <FaArrowLeft />
          Quay lại danh sách lớp
        </button>

        {loadingClass && (
          <div className="teacher-class-detail__state">
            Đang tải thông tin lớp học...
          </div>
        )}

        {!loadingClass && classError && (
          <div className="teacher-class-detail__state is-error">
            <h4>Không thể mở lớp học này</h4>
            <p>{classError}</p>

            <button type="button" onClick={loadAll}>
              <FaRedo /> Thử lại
            </button>
          </div>
        )}

        {!loadingClass && !classError && classRoom && (
          <>
            <section className="teacher-class-detail__welcome">
              <div>
                <span className="teacher-class-detail__eyebrow">
                  LỚP HỌC PHỤ TRÁCH
                </span>

                <h2>{classRoom.className || "Lớp học"}</h2>

                <p>
                  {classRoom.description || "Chưa có mô tả cho lớp học này."}
                </p>
              </div>

              <div className="teacher-class-detail__welcome-icon">
                <FaBookOpen />
              </div>
            </section>

            <section className="teacher-class-detail__info-grid">
              <div className="teacher-class-detail__info-card">
                <div className="teacher-class-detail__info-icon">
                  <FaBookOpen />
                </div>
                <div>
                  <span>Mã lớp</span>
                  <strong>{classRoom.classCode || "Chưa cập nhật"}</strong>
                </div>
              </div>

              <div className="teacher-class-detail__info-card">
                <div className="teacher-class-detail__info-icon">
                  <FaCalendarAlt />
                </div>
                <div>
                  <span>Năm học</span>
                  <strong>{classRoom.schoolYear || "Chưa cập nhật"}</strong>
                </div>
              </div>

              <div className="teacher-class-detail__info-card">
                <div className="teacher-class-detail__info-icon">
                  <FaUserGraduate />
                </div>
                <div>
                  <span>Sinh viên</span>
                  <strong>{loadingStudents ? "..." : students.length}</strong>
                </div>
              </div>

              <div className="teacher-class-detail__info-card">
                <div className="teacher-class-detail__info-icon">
                  <FaClipboardList />
                </div>
                <div>
                  <span>Đề kiểm tra</span>
                  <strong>{loadingQuizzes ? "..." : quizzes.length}</strong>
                </div>
              </div>
            </section>

            {/* ĐỀ KIỂM TRA CỦA LỚP */}
            <section className="teacher-class-detail__section">
              <div className="teacher-class-detail__section-header">
                <div>
                  <h3>Đề kiểm tra của lớp</h3>
                  <p>Các đề kiểm tra bạn đã gán cho lớp học này.</p>
                </div>

                <div className="teacher-class-detail__section-actions">
                  <div className="teacher-class-detail__search">
                    <FaSearch />
                    <input
                      type="text"
                      placeholder="Tìm đề kiểm tra..."
                      value={quizSearch}
                      onChange={(event) => setQuizSearch(event.target.value)}
                    />
                  </div>

                  <button
                    type="button"
                    className="teacher-class-detail__primary"
                    onClick={() => navigate("/teacherAddQuiz")}
                  >
                    <FaPlus />
                    Thêm đề
                  </button>
                </div>
              </div>

              {loadingQuizzes && (
                <div className="teacher-class-detail__state">
                  Đang tải đề kiểm tra...
                </div>
              )}

              {!loadingQuizzes && quizError && (
                <div className="teacher-class-detail__state is-error">
                  <h4>Không thể tải đề kiểm tra</h4>
                  <p>{quizError}</p>

                  <button type="button" onClick={loadQuizzes}>
                    <FaRedo /> Thử lại
                  </button>
                </div>
              )}

              {!loadingQuizzes && !quizError && filteredQuizzes.length === 0 && (
                <div className="teacher-class-detail__state">
                  <div className="teacher-class-detail__empty-icon">
                    <FaClipboardList />
                  </div>
                  <h4>
                    {quizSearch
                      ? "Không tìm thấy đề kiểm tra"
                      : "Lớp này chưa có đề kiểm tra"}
                  </h4>
                  <p>
                    {quizSearch
                      ? "Thử tìm kiếm bằng từ khóa khác."
                      : "Tạo đề kiểm tra mới và chọn lớp học này để đề xuất hiện tại đây."}
                  </p>
                </div>
              )}

              {!loadingQuizzes && !quizError && filteredQuizzes.length > 0 && (
                <div className="teacher-class-detail__quiz-list">
                  {filteredQuizzes.map((quiz) => (
                    <article
                      className="teacher-class-detail__quiz-card"
                      key={quiz.quizId}
                    >
                      <div className="teacher-class-detail__quiz-main">
                        <div className="teacher-class-detail__quiz-icon">
                          <FaClipboardList />
                        </div>

                        <div className="teacher-class-detail__quiz-info">
                          <h4>{quiz.title || "Chưa có tiêu đề"}</h4>

                          <p>{quiz.description || "Không có mô tả."}</p>

                          <div className="teacher-class-detail__quiz-meta">
                            <span>
                              Số câu hỏi:{" "}
                              <strong>{quiz.numOfQuestions ?? 0}</strong>
                            </span>

                            <span>
                              Thời gian:{" "}
                              <strong>
                                {quiz.timeLimitMinutes != null
                                  ? `${quiz.timeLimitMinutes} phút`
                                  : "Chưa thiết lập"}
                              </strong>
                            </span>

                            <span>
                              Lượt thi tối đa:{" "}
                              <strong>
                                {Number(quiz.maxAttempts ?? 0) === 0
                                  ? "Không giới hạn"
                                  : quiz.maxAttempts}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="teacher-class-detail__quiz-actions">
                        <span
                          className={`teacher-class-detail__status ${
                            isQuizActive(quiz) ? "is-active" : "is-inactive"
                          }`}
                        >
                          {isQuizActive(quiz) ? "Đang mở" : "Đang ẩn"}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/teacherQuestions/${quiz.quizId}`)
                          }
                        >
                          <FaQuestionCircle />
                          Câu hỏi
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/teacherUpdateQuiz/${quiz.quizId}`)
                          }
                        >
                          <FaEdit />
                          Sửa
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* SINH VIÊN CỦA LỚP */}
            <section className="teacher-class-detail__section">
              <div className="teacher-class-detail__section-header">
                <div>
                  <h3>Sinh viên của lớp</h3>
                  <p>Sinh viên đã tham gia lớp này bằng mã lớp.</p>
                </div>

                <div className="teacher-class-detail__section-actions">
                  <div className="teacher-class-detail__search">
                    <FaSearch />
                    <input
                      type="text"
                      placeholder="Tìm sinh viên..."
                      value={studentSearch}
                      onChange={(event) =>
                        setStudentSearch(event.target.value)
                      }
                    />
                  </div>
                </div>
              </div>

              {loadingStudents && (
                <div className="teacher-class-detail__state">
                  Đang tải danh sách sinh viên...
                </div>
              )}

              {!loadingStudents && studentError && (
                <div className="teacher-class-detail__state is-error">
                  <h4>Không thể tải danh sách sinh viên</h4>
                  <p>{studentError}</p>

                  <button type="button" onClick={loadStudents}>
                    <FaRedo /> Thử lại
                  </button>
                </div>
              )}

              {!loadingStudents &&
                !studentError &&
                filteredStudents.length === 0 && (
                  <div className="teacher-class-detail__state">
                    <div className="teacher-class-detail__empty-icon">
                      <FaUsers />
                    </div>
                    <h4>
                      {studentSearch
                        ? "Không tìm thấy sinh viên"
                        : "Chưa có sinh viên tham gia lớp"}
                    </h4>
                    <p>
                      {studentSearch
                        ? "Thử tìm kiếm bằng từ khóa khác."
                        : "Gửi mã lớp cho sinh viên để họ tham gia lớp học này."}
                    </p>
                  </div>
                )}

              {!loadingStudents &&
                !studentError &&
                filteredStudents.length > 0 && (
                  <div className="teacher-class-detail__table-wrapper">
                    <table className="teacher-class-detail__table">
                      <thead>
                        <tr>
                          <th>STT</th>
                          <th>Sinh viên</th>
                          <th>Tài khoản</th>
                          <th>Số điện thoại</th>
                          <th>Trạng thái</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredStudents.map((student, index) => {
                          const fullName = getFullName(student);

                          return (
                            <tr key={student.userId}>
                              <td>{index + 1}</td>

                              <td>
                                <div className="teacher-class-detail__student">
                                  <span className="teacher-class-detail__avatar">
                                    {fullName.charAt(0).toUpperCase()}
                                  </span>
                                  <strong>{fullName}</strong>
                                </div>
                              </td>

                              <td>{student.username || "Chưa cập nhật"}</td>

                              <td>
                                {student.phoneNumber || "Chưa cập nhật"}
                              </td>

                              <td>
                                <span
                                  className={`teacher-class-detail__status ${
                                    student.active
                                      ? "is-active"
                                      : "is-inactive"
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
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TeacherClassDetailPage;
