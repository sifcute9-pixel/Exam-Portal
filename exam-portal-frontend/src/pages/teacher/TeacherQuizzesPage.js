
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  FaClipboardList,
  FaSearch,
  FaSyncAlt,
  FaTrash,
  FaEdit,
  FaPlus,
  FaQuestionCircle,
} from "react-icons/fa";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./TeacherQuizzesPage.css";

import {
  fetchQuizzes,
  deleteQuiz,
} from "../../actions/quizzesActions";

import * as quizzesConstants from "../../constants/quizzesConstants";

const menuItems = [
  { label: "Tổng quan", path: "/teacherDashboard", icon: "home" },
  { label: "Lớp phụ trách", path: "/teacherClasses", icon: "courses" },
  { label: "Đề kiểm tra", path: "/teacherQuizzes", icon: "exams" },
  { label: "Sinh viên", path: "/teacherStudents", icon: "users" },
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

const TeacherQuizzesPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const quizState = useSelector(
    (state) => state.quizzesReducer || {}
  );

  const quizzes = Array.isArray(quizState.quizzes)
    ? quizState.quizzes
    : [];

  const [searchValue, setSearchValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const token = getToken();

  const loadQuizzes = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const result = await fetchQuizzes(dispatch, token);

      if (!Array.isArray(result?.payload)) {
        setErrorMessage("Không thể tải danh sách đề kiểm tra.");
      }
    } catch (error) {
      setErrorMessage("Không thể tải danh sách đề kiểm tra.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuizzes();
    // Chỉ tải danh sách khi mở trang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredQuizzes = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();

    if (!keyword) return quizzes;

    return quizzes.filter((quiz) => {
      const title = (quiz.title || "").toLowerCase();
      const description = (quiz.description || "").toLowerCase();
      const className = (quiz.classRoom?.className || "").toLowerCase();
      const classCode = (quiz.classRoom?.classCode || "").toLowerCase();

      return (
        title.includes(keyword) ||
        description.includes(keyword) ||
        className.includes(keyword) ||
        classCode.includes(keyword)
      );
    });
  }, [quizzes, searchValue]);

  const handleDelete = async (quiz) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa đề kiểm tra "${quiz.title}" không?`
    );

    if (!confirmed) return;

    setDeletingId(quiz.quizId);
    setErrorMessage("");

    try {
      const result = await deleteQuiz(
        dispatch,
        quiz.quizId,
        token
      );

      if (result?.type !== quizzesConstants.DELETE_QUIZ_SUCCESS) {
        setErrorMessage(
          result?.payload || "Không thể xóa đề kiểm tra."
        );
        return;
      }

      await loadQuizzes();
    } catch (error) {
      setErrorMessage("Không thể xóa đề kiểm tra. Vui lòng thử lại.");
    } finally {
      setDeletingId(null);
    }
  };

  const getQuizStatus = (quiz) => {
    const active =
      quiz.isActive ??
      quiz.iactive ??
      quiz.iActive ??
      false;

    return active ? "Đang mở" : "Đang ẩn";
  };

  return (
    <DashboardLayout
      role="Giảng viên"
      title="Quản lý đề kiểm tra"
      subtitle="Theo dõi và quản lý các đề kiểm tra do bạn tạo."
      menuItems={menuItems}
    >
      <div className="teacher-quiz-page">
        <div className="teacher-quiz-toolbar">
          <div className="teacher-quiz-search">
            <FaSearch />
            <input
              type="text"
              placeholder="Tìm theo tên đề, mô tả hoặc lớp học..."
              value={searchValue}
              onChange={(event) =>
                setSearchValue(event.target.value)
              }
            />
          </div>

          <button
            type="button"
            className="teacher-quiz-refresh"
            onClick={loadQuizzes}
            disabled={loading}
          >
            <FaSyncAlt />
            <span>Làm mới</span>
          </button>

          <button
            type="button"
            className="teacher-quiz-add"
            onClick={() => navigate("/teacherAddQuiz")}
          >
            <FaPlus />
            <span>Thêm đề kiểm tra</span>
          </button>
        </div>

        {errorMessage && (
          <div className="teacher-quiz-alert">
            {errorMessage}
          </div>
        )}

        <div className="teacher-quiz-summary">
          <div className="teacher-quiz-summary-icon">
            <FaClipboardList />
          </div>

          <div>
            <span>Tổng số đề kiểm tra</span>
            <strong>{quizzes.length}</strong>
          </div>
        </div>

        <div className="teacher-quiz-section">
          <div className="teacher-quiz-section-heading">
            <div>
              <h2>Danh sách đề kiểm tra</h2>
              <p>Các đề kiểm tra thuộc quyền quản lý của bạn.</p>
            </div>

            <span className="teacher-quiz-count">
              {filteredQuizzes.length} đề kiểm tra
            </span>
          </div>

          {loading ? (
            <div className="teacher-quiz-message">
              Đang tải danh sách đề kiểm tra...
            </div>
          ) : filteredQuizzes.length === 0 ? (
            <div className="teacher-quiz-empty">
              <FaClipboardList />
              <h3>
                {searchValue
                  ? "Không tìm thấy đề kiểm tra"
                  : "Chưa có đề kiểm tra"}
              </h3>
              <p>
                {searchValue
                  ? "Thử tìm kiếm bằng từ khóa khác."
                  : "Bạn có thể tạo đề kiểm tra mới bằng nút Thêm đề kiểm tra."}
              </p>
            </div>
          ) : (
            <div className="teacher-quiz-list">
              {filteredQuizzes.map((quiz) => (
                <div
                  className="teacher-quiz-card"
                  key={quiz.quizId}
                >
                  <div className="teacher-quiz-card-main">
                    <div className="teacher-quiz-card-icon">
                      <FaClipboardList />
                    </div>

                    <div className="teacher-quiz-card-info">
                      <h3>{quiz.title || "Chưa có tiêu đề"}</h3>

                      <p className="teacher-quiz-description">
                        {quiz.description || "Không có mô tả."}
                      </p>

                      <div className="teacher-quiz-meta">
                        <span>
                          Lớp học:{" "}
                          <strong>
                            {quiz.classRoom?.className || "Chưa phân lớp"}
                          </strong>
                        </span>

                        <span>
                          Số câu hỏi:{" "}
                          <strong>
                            {quiz.numOfQuestions ?? 0}
                          </strong>
                        </span>

                        <span>
                          Lượt thi tối đa:{" "}
                          <strong>
                            {quiz.maxAttempts === 0
                              ? "Không giới hạn"
                              : quiz.maxAttempts ?? "Chưa thiết lập"}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="teacher-quiz-card-actions">
                    <span
                      className={`teacher-quiz-status ${
                        getQuizStatus(quiz) === "Đang mở"
                          ? "is-active"
                          : "is-inactive"
                      }`}
                    >
                      {getQuizStatus(quiz)}
                    </span>

                    <button
                      type="button"
                      className="teacher-quiz-edit"
                      onClick={() =>
                        navigate(`/teacherQuestions/${quiz.quizId}`)
                      }
                    >
                      <FaQuestionCircle />
                      Quản lý câu hỏi
                    </button>

                    <button
                      type="button"
                      className="teacher-quiz-edit"
                      onClick={() =>
                        navigate(`/teacherUpdateQuiz/${quiz.quizId}`)
                      }
                    >
                      <FaEdit />
                      Sửa
                    </button>

                    <button
                      type="button"
                      className="teacher-quiz-delete"
                      onClick={() => handleDelete(quiz)}
                      disabled={deletingId === quiz.quizId}
                    >
                      <FaTrash />
                      {deletingId === quiz.quizId
                        ? "Đang xóa..."
                        : "Xóa"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default TeacherQuizzesPage;
