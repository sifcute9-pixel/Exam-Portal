
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  FaSearch,
  FaClipboardList,
  FaClock,
  FaQuestionCircle,
  FaArrowRight,
  FaBookOpen,
  FaRedo,
  FaChalkboardTeacher,
} from "react-icons/fa";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./UserQuizzesPage.css";

import { fetchQuizzes } from "../../actions/quizzesActions";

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

// Lấy tên giảng viên từ createdBy
const getTeacherName = (quiz) => {
  const teacher = quiz.createdBy;

  if (!teacher) {
    return "Chưa có thông tin";
  }

  if (typeof teacher === "string") {
    return teacher;
  }

  const fullName = [
    teacher.firstName,
    teacher.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    fullName ||
    teacher.username ||
    teacher.name ||
    "Chưa có thông tin"
  );
};

// Lấy tên lớp
const getClassName = (quiz) => {
  return (
    quiz.classRoom?.className ||
    "Chưa phân lớp"
  );
};

// Lấy số lượt làm bài
const getAttemptText = (maxAttempts) => {
  const attempts = Number(maxAttempts ?? 0);

  if (attempts === 0) {
    return "Không giới hạn";
  }

  return `${attempts} lượt`;
};

const UserQuizzesPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const quizzesReducer = useSelector(
    (state) => state.quizzesReducer || {}
  );

  const [quizzes, setQuizzes] = useState(
    Array.isArray(quizzesReducer.quizzes)
      ? quizzesReducer.quizzes
      : []
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("jwtToken")) {
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    let isMounted = true;

    const loadQuizzes = async () => {
      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await fetchQuizzes(dispatch, token);

        if (!isMounted) return;

        if (Array.isArray(data?.payload)) {
          setQuizzes(data.payload);
        } else {
          setQuizzes([]);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            "Không thể tải danh sách bài kiểm tra. Vui lòng thử lại."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (localStorage.getItem("jwtToken")) {
      loadQuizzes();
    }

    return () => {
      isMounted = false;
    };
  }, [dispatch, navigate]);

  // Tìm kiếm theo tên đề, mô tả, lớp và giảng viên
  const filteredQuizzes = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    if (!keyword) return quizzes;

    return quizzes.filter((quiz) => {
      const title = (quiz.title || "").toLowerCase();
      const description = (
        quiz.description || ""
      ).toLowerCase();

      const className = getClassName(quiz).toLowerCase();
      const teacherName = getTeacherName(quiz).toLowerCase();

      return (
        title.includes(keyword) ||
        description.includes(keyword) ||
        className.includes(keyword) ||
        teacherName.includes(keyword)
      );
    });
  }, [quizzes, searchTerm]);

  const handleStartQuiz = (quizId) => {
    if (!quizId) return;

    navigate(`/quizManual?quizId=${quizId}`);
  };

  const handleRetry = async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await fetchQuizzes(dispatch, token);

      if (Array.isArray(data?.payload)) {
        setQuizzes(data.payload);
      } else {
        setQuizzes([]);
      }
    } catch {
      setError("Không thể tải danh sách bài kiểm tra.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout
      role="Sinh viên"
      title="Bài kiểm tra"
      subtitle="Danh sách các bài kiểm tra dành cho bạn."
      menuItems={STUDENT_MENU_ITEMS}
    >
      <div className="student-quizzes">

        {/* WELCOME BANNER */}
        <section className="student-quizzes__welcome">
          <div className="student-quizzes__welcome-content">
            <span className="student-quizzes__eyebrow">
              LEARNING & ASSESSMENT
            </span>

            <h2>
              Sẵn sàng cho bài kiểm tra tiếp theo?
            </h2>

            <p>
              Khám phá danh sách bài kiểm tra, kiểm tra thông tin
              và bắt đầu thử thách kiến thức của bạn.
            </p>
          </div>

          <div className="student-quizzes__welcome-icon">
            <FaBookOpen />
          </div>
        </section>

        {/* STATISTICS */}
        <section className="student-quizzes__stats">
          <div className="student-quizzes__stat-card">
            <div className="student-quizzes__stat-icon purple">
              <FaClipboardList />
            </div>

            <div>
              <span>Tổng bài kiểm tra</span>
              <h3>{quizzes.length}</h3>
            </div>
          </div>

          <div className="student-quizzes__stat-card">
            <div className="student-quizzes__stat-icon blue">
              <FaBookOpen />
            </div>

            <div>
              <span>Kết quả tìm kiếm</span>
              <h3>{filteredQuizzes.length}</h3>
            </div>
          </div>
        </section>

        {/* QUIZ LIST */}
        <section className="student-quizzes__section">

          <div className="student-quizzes__section-header">
            <div>
              <h3>Danh sách bài kiểm tra</h3>

              <p>
                Chọn bài kiểm tra để xem hướng dẫn và bắt đầu làm bài.
              </p>
            </div>

            <div className="student-quizzes__search">
              <FaSearch />

              <input
                type="text"
                placeholder="Tìm tên đề, lớp hoặc giảng viên..."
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
            <div className="student-quizzes__state">
              <div className="student-quizzes__spinner"></div>

              <h4>Đang tải bài kiểm tra...</h4>

              <p>Vui lòng chờ trong giây lát.</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="student-quizzes__state">
              <div className="student-quizzes__state-icon error">
                !
              </div>

              <h4>{error}</h4>

              <button
                type="button"
                className="student-quizzes__retry"
                onClick={handleRetry}
              >
                Thử lại
              </button>
            </div>
          )}

          {/* EMPTY */}
          {!loading && !error && quizzes.length === 0 && (
            <div className="student-quizzes__state">
              <div className="student-quizzes__state-icon">
                <FaClipboardList />
              </div>

              <h4>Chưa có bài kiểm tra nào</h4>

              <p>
                Hiện tại chưa có bài kiểm tra nào được cung cấp.
              </p>
            </div>
          )}

          {/* NO SEARCH RESULT */}
          {!loading &&
            !error &&
            quizzes.length > 0 &&
            filteredQuizzes.length === 0 && (
              <div className="student-quizzes__state">
                <div className="student-quizzes__state-icon">
                  <FaSearch />
                </div>

                <h4>Không tìm thấy bài kiểm tra</h4>

                <p>
                  Hãy thử tìm kiếm bằng tên đề, lớp học hoặc giảng viên.
                </p>
              </div>
            )}

          {/* QUIZ GRID */}
          {!loading && !error && filteredQuizzes.length > 0 && (
            <div className="student-quizzes__grid">
              {filteredQuizzes.map((quiz, index) => (
                <article
                  className="student-quiz-card"
                  key={quiz.quizId || index}
                >

                  {/* CARD HEADER */}
                  <div className="student-quiz-card__top">
                    <div className="student-quiz-card__icon">
                      <FaClipboardList />
                    </div>

                    <span className="student-quiz-card__number">
                      QUIZ {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* TITLE AND DESCRIPTION */}
                  <div className="student-quiz-card__body">
                    <h4>
                      {quiz.title || "Bài kiểm tra chưa có tên"}
                    </h4>

                    <p className="student-quiz-card__description">
                      {quiz.description ||
                        "Chưa có mô tả cho bài kiểm tra này."}
                    </p>
                  </div>

                  {/* CLASS INFORMATION */}
                  <div className="student-quiz-card__metadata">
                    <div className="student-quiz-card__metadata-icon">
                      <FaBookOpen />
                    </div>

                    <div>
                      <span>Lớp học</span>

                      <strong>
                        {getClassName(quiz)}
                      </strong>

                      {quiz.classRoom?.classCode && (
                        <small>
                          Mã lớp: {quiz.classRoom.classCode}
                        </small>
                      )}
                    </div>
                  </div>

                  {/* TEACHER INFORMATION */}
                  <div className="student-quiz-card__metadata">
                    <div className="student-quiz-card__metadata-icon teacher">
                      <FaChalkboardTeacher />
                    </div>

                    <div>
                      <span>Giảng viên tạo đề</span>

                      <strong>
                        {getTeacherName(quiz)}
                      </strong>
                    </div>
                  </div>

                  <div className="student-quiz-card__divider"></div>

                  {/* QUIZ INFORMATION */}
                  <div className="student-quiz-card__info">

                    <div className="student-quiz-card__info-item">
                      <FaClock />

                      <div>
                        <strong>
                          {quiz.timeLimitMinutes != null
                            ? quiz.timeLimitMinutes
                            : (quiz.numOfQuestions || 0) * 2}
                        </strong>

                        <span>Phút</span>
                      </div>
                    </div>

                    <div className="student-quiz-card__info-item">
                      <FaQuestionCircle />

                      <div>
                        <strong>
                          {quiz.numOfQuestions || 0}
                        </strong>

                        <span>Câu hỏi</span>
                      </div>
                    </div>

                    <div className="student-quiz-card__info-item">
                      <FaRedo />

                      <div>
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

                  </div>

                  {/* START BUTTON */}
                  <button
                    type="button"
                    className="student-quiz-card__button"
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
      </div>
    </DashboardLayout>
  );
};

export default UserQuizzesPage;
