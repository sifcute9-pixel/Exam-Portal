
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBookOpen,
  FaChalkboardTeacher,
  FaClock,
  FaClipboardList,
  FaGraduationCap,
  FaQuestionCircle,
  FaRedo,
  FaCalendarAlt,
} from "react-icons/fa";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./StudentClassDetailPage.css";

const CLASS_API = "http://localhost:8081/api/classroom";
const QUIZ_API = "http://localhost:8081/api/quiz";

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

  const fullName = [
    teacher.firstName,
    teacher.lastName,
  ].filter(Boolean).join(" ");

  return (
    fullName ||
    teacher.username ||
    teacher.name ||
    "Chưa có thông tin"
  );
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

const StudentClassDetailPage = () => {
  const navigate = useNavigate();
  const { classId } = useParams();

  const [classRoom, setClassRoom] = useState(null);
  const [quizzes, setQuizzes] = useState([]);

  const [loadingClass, setLoadingClass] = useState(true);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);

  const [classError, setClassError] = useState("");
  const [quizError, setQuizError] = useState("");

  const loadClassDetail = useCallback(async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoadingClass(true);
      setClassError("");

      const response = await fetch(`${CLASS_API}/${classId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await getResponseData(response);

      if (response.status === 401) {
        localStorage.removeItem("jwtToken");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Không thể tải thông tin lớp học.")
        );
      }

      setClassRoom(data);
    } catch (err) {
      setClassError(
        err.message || "Không thể tải thông tin lớp học."
      );
    } finally {
      setLoadingClass(false);
    }
  }, [classId, navigate]);

  const loadClassQuizzes = useCallback(async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoadingQuizzes(true);
      setQuizError("");

      const response = await fetch(
        `${QUIZ_API}/class/${classId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await getResponseData(response);

      if (response.status === 401) {
        localStorage.removeItem("jwtToken");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            "Không thể tải danh sách bài kiểm tra."
          )
        );
      }

      setQuizzes(Array.isArray(data) ? data : []);
    } catch (err) {
      setQuizError(
        err.message || "Không thể tải danh sách bài kiểm tra."
      );
    } finally {
      setLoadingQuizzes(false);
    }
  }, [classId, navigate]);

  useEffect(() => {
    if (!localStorage.getItem("jwtToken")) {
      navigate("/login");
      return;
    }

    loadClassDetail();
    loadClassQuizzes();
  }, [navigate, loadClassDetail, loadClassQuizzes]);

  const handleStartQuiz = (quizId) => {
    if (!quizId) return;

    navigate(`/quizManual?quizId=${quizId}`);
  };

  const handleRetry = () => {
    loadClassDetail();
    loadClassQuizzes();
  };

  const handleBack = () => {
    navigate("/myClasses");
  };

  return (
    <DashboardLayout
      role="Sinh viên"
      title="Chi tiết lớp học"
      subtitle="Thông tin lớp học và các bài kiểm tra được giao."
      menuItems={STUDENT_MENU_ITEMS}
    >
      <div className="student-class-detail">

        {/* BACK BUTTON */}
        <button
          type="button"
          className="student-class-detail__back"
          onClick={handleBack}
        >
          <FaArrowLeft />
          Quay lại danh sách lớp
        </button>

        {/* CLASS INFORMATION */}
        {loadingClass && (
          <div className="student-class-detail__state">
            <div className="student-class-detail__spinner"></div>
            <h4>Đang tải thông tin lớp học...</h4>
          </div>
        )}

        {!loadingClass && classError && (
          <div className="student-class-detail__state error">
            <h4>Không thể tải thông tin lớp học</h4>
            <p>{classError}</p>

            <button
              type="button"
              onClick={loadClassDetail}
            >
              <FaRedo /> Thử lại
            </button>
          </div>
        )}

        {!loadingClass && !classError && classRoom && (
          <>
            {/* WELCOME */}
            <section className="student-class-detail__welcome">
              <div className="student-class-detail__welcome-content">
                <span className="student-class-detail__eyebrow">
                  CLASS INFORMATION
                </span>

                <h2>
                  {classRoom.className || "Lớp học"}
                </h2>

                <p>
                  {classRoom.description ||
                    "Chào mừng bạn đến với không gian học tập của lớp."}
                </p>
              </div>

              <div className="student-class-detail__welcome-icon">
                <FaGraduationCap />
              </div>
            </section>

            {/* CLASS INFORMATION CARDS */}
            <section className="student-class-detail__info-grid">

              <div className="student-class-detail__info-card">
                <div className="student-class-detail__info-icon purple">
                  <FaBookOpen />
                </div>

                <div>
                  <span>Mã lớp</span>
                  <strong>
                    {classRoom.classCode || "Chưa cập nhật"}
                  </strong>
                </div>
              </div>

              <div className="student-class-detail__info-card">
                <div className="student-class-detail__info-icon blue">
                  <FaChalkboardTeacher />
                </div>

                <div>
                  <span>Giảng viên phụ trách</span>
                  <strong>
                    {getTeacherName(classRoom.teacher)}
                  </strong>
                </div>
              </div>

              <div className="student-class-detail__info-card">
                <div className="student-class-detail__info-icon orange">
                  <FaCalendarAlt />
                </div>

                <div>
                  <span>Năm học</span>
                  <strong>
                    {classRoom.schoolYear || "Chưa cập nhật"}
                  </strong>
                </div>
              </div>

              <div className="student-class-detail__info-card">
                <div className="student-class-detail__info-icon green">
                  <FaClipboardList />
                </div>

                <div>
                  <span>Bài kiểm tra</span>
                  <strong>
                    {loadingQuizzes ? "..." : quizzes.length}
                  </strong>
                </div>
              </div>

            </section>

            {/* QUIZ SECTION */}
            <section className="student-class-detail__quiz-section">

              <div className="student-class-detail__section-header">
                <div>
                  <h3>Bài kiểm tra của lớp</h3>
                  <p>
                    Danh sách các bài kiểm tra đang được mở
                    cho lớp học này.
                  </p>
                </div>

                <span className="student-class-detail__quiz-count">
                  {quizzes.length} bài kiểm tra
                </span>
              </div>

              {/* LOADING */}
              {loadingQuizzes && (
                <div className="student-class-detail__state">
                  <div className="student-class-detail__spinner"></div>
                  <h4>Đang tải bài kiểm tra...</h4>
                  <p>Vui lòng chờ trong giây lát.</p>
                </div>
              )}

              {/* ERROR */}
              {!loadingQuizzes && quizError && (
                <div className="student-class-detail__state error">
                  <h4>Không thể tải danh sách bài kiểm tra</h4>
                  <p>{quizError}</p>

                  <button
                    type="button"
                    onClick={loadClassQuizzes}
                  >
                    <FaRedo /> Thử lại
                  </button>
                </div>
              )}

              {/* EMPTY */}
              {!loadingQuizzes &&
                !quizError &&
                quizzes.length === 0 && (
                  <div className="student-class-detail__state">
                    <div className="student-class-detail__empty-icon">
                      <FaClipboardList />
                    </div>

                    <h4>Chưa có bài kiểm tra nào</h4>

                    <p>
                      Hiện tại lớp học chưa có bài kiểm tra
                      nào được mở.
                    </p>
                  </div>
                )}

              {/* QUIZ LIST */}
              {!loadingQuizzes &&
                !quizError &&
                quizzes.length > 0 && (
                  <div className="student-class-detail__quiz-grid">
                    {quizzes.map((quiz, index) => (
                      <article
                        className="student-class-detail__quiz-card"
                        key={quiz.quizId || index}
                      >

                        <div className="student-class-detail__quiz-top">
                          <div className="student-class-detail__quiz-icon">
                            <FaClipboardList />
                          </div>

                          <span>
                            QUIZ {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="student-class-detail__quiz-body">
                          <h4>
                            {quiz.title || "Bài kiểm tra chưa có tên"}
                          </h4>

                          <p>
                            {quiz.description ||
                              "Chưa có mô tả cho bài kiểm tra này."}
                          </p>
                        </div>

                        <div className="student-class-detail__teacher">
                          <FaChalkboardTeacher />

                          <div>
                            <span>Giảng viên tạo đề</span>
                            <strong>
                              {getTeacherName(quiz.createdBy)}
                            </strong>
                          </div>
                        </div>

                        <div className="student-class-detail__quiz-divider"></div>

                        <div className="student-class-detail__quiz-meta">

                          <div>
                            <FaClock />
                            <strong>
                              {quiz.timeLimitMinutes != null
                                ? quiz.timeLimitMinutes
                                : (quiz.numOfQuestions || 0) * 2}
                            </strong>
                            <span>Phút</span>
                          </div>

                          <div>
                            <FaQuestionCircle />
                            <strong>
                              {quiz.numOfQuestions || 0}
                            </strong>
                            <span>Câu hỏi</span>
                          </div>

                          <div>
                            <FaRedo />
                            <strong>
                              {Number(quiz.maxAttempts ?? 0) === 0
                                ? "∞"
                                : quiz.maxAttempts}
                            </strong>
                            <span>
                              {Number(quiz.maxAttempts ?? 0) === 0
                                ? "Không giới hạn"
                                : "Lượt làm"}
                            </span>
                          </div>

                        </div>

                        <button
                          type="button"
                          className="student-class-detail__start-button"
                          onClick={() => handleStartQuiz(quiz.quizId)}
                        >
                          Bắt đầu làm bài
                          <FaArrowRight />
                        </button>

                      </article>
                    ))}
                  </div>
                )}

            </section>
          </>
        )}

      </div>
    </DashboardLayout>
  );
};

export default StudentClassDetailPage;
