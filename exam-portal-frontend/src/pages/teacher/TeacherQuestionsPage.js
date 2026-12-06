
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaPlus,
  FaQuestionCircle,
  FaEdit,
} from "react-icons/fa";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./TeacherQuestionsPage.css";

const API_URL = "http://localhost:8081";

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

const TeacherQuestionsPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        setErrorMessage("");

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [quizResponse, questionResponse] = await Promise.all([
          fetch(`${API_URL}/api/quiz/${quizId}`, { headers }),
          fetch(`${API_URL}/api/question/?quizId=${quizId}`, { headers }),
        ]);

        if (!quizResponse.ok) {
          throw new Error("Không thể tải thông tin đề kiểm tra.");
        }

        if (!questionResponse.ok) {
          throw new Error("Không thể tải danh sách câu hỏi.");
        }

        const quizData = await quizResponse.json();
        const questionData = await questionResponse.json();

        if (mounted) {
          setQuiz(quizData);
          setQuestions(
            Array.isArray(questionData) ? questionData : []
          );
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(
            error.message || "Đã xảy ra lỗi khi tải dữ liệu."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [quizId, navigate]);

  const handleEditQuestion = (question) => {
    navigate(
      `/teacherUpdateQuestion/${question.quesId}?quizId=${quizId}`
    );
  };

  // Thống kê số câu hỏi trong ngân hàng
  const easyCount = questions.filter(
    (question) =>
      (question.difficulty || "MEDIUM").toUpperCase() === "EASY"
  ).length;

  const mediumCount = questions.filter(
    (question) =>
      (question.difficulty || "MEDIUM").toUpperCase() === "MEDIUM"
  ).length;

  const hardCount = questions.filter(
    (question) =>
      (question.difficulty || "MEDIUM").toUpperCase() === "HARD"
  ).length;

  // Số câu hỏi được chọn trong mỗi lượt thi
  const easyRequired = Number(quiz?.easyQuestions || 0);
  const mediumRequired = Number(quiz?.mediumQuestions || 0);
  const hardRequired = Number(quiz?.hardQuestions || 0);

  const configuredTotal =
    easyRequired + mediumRequired + hardRequired;

  const questionsPerAttempt =
    Number(quiz?.numOfQuestions) || configuredTotal;

  // Kiểm tra ngân hàng có đủ câu theo cấu hình không
  const insufficientDifficulties = [];

  if (easyCount < easyRequired) {
    insufficientDifficulties.push("EASY");
  }

  if (mediumCount < mediumRequired) {
    insufficientDifficulties.push("MEDIUM");
  }

  if (hardCount < hardRequired) {
    insufficientDifficulties.push("HARD");
  }

  const hasDifficultyConfig = configuredTotal > 0;

  const isBankReady = hasDifficultyConfig
    ? insufficientDifficulties.length === 0
    : questions.length >= questionsPerAttempt;

  return (
    <DashboardLayout
      role="Giảng viên"
      title="Quản lý câu hỏi"
      subtitle="Quản lý ngân hàng câu hỏi thuộc đề kiểm tra của bạn."
      menuItems={menuItems}
    >
      <div className="teacher-questions-page">
        <button
          type="button"
          className="teacher-questions-back"
          onClick={() => navigate("/teacherQuizzes")}
        >
          <FaArrowLeft />
          Quay lại danh sách đề
        </button>

        {loading ? (
          <div className="teacher-questions-message">
            Đang tải dữ liệu...
          </div>
        ) : errorMessage ? (
          <div className="teacher-questions-error">
            {errorMessage}
          </div>
        ) : (
          <>
            <div className="teacher-questions-heading">
              <div>
                <h2>{quiz?.title || "Đề kiểm tra"}</h2>

                <p>
                  {quiz?.description || "Không có mô tả."}
                </p>

                <span>
                  Ngân hàng câu hỏi: <strong>{questions.length}</strong>
                  {" | "}
                  Số câu mỗi lượt thi:{" "}
                  <strong>{questionsPerAttempt}</strong>
                </span>

                <p>
                  Phân bố mỗi lượt: Dễ {easyRequired} câu,
                  {" "}Trung bình {mediumRequired} câu,
                  {" "}Khó {hardRequired} câu.
                </p>

                <p>
                  Ngân hàng hiện có: Dễ {easyCount},
                  {" "}Trung bình {mediumCount},
                  {" "}Khó {hardCount}.
                </p>

                {isBankReady ? (
                  <p style={{ color: "#15803d", fontWeight: 600 }}>
                    Ngân hàng đã đủ câu hỏi để tổ chức thi.
                  </p>
                ) : (
                  <p style={{ color: "#dc2626", fontWeight: 600 }}>
                    Ngân hàng chưa đủ câu hỏi theo cấu hình.
                    {insufficientDifficulties.length > 0 &&
                      ` Thiếu nhóm: ${insufficientDifficulties.join(", ")}.`}
                  </p>
                )}

                <p>
                  Bạn có thể thêm nhiều câu hỏi hơn số câu được
                  sử dụng trong mỗi lượt thi. Hệ thống sẽ tự động
                  chọn ngẫu nhiên theo cấu hình khi sinh viên bắt đầu thi.
                </p>
              </div>

              <button
                type="button"
                className="teacher-questions-add"
                onClick={() =>
                  navigate(`/teacherAddQuestion/${quizId}`)
                }
              >
                <FaPlus />
                Thêm câu hỏi
              </button>
            </div>

            {questions.length === 0 ? (
              <div className="teacher-questions-empty">
                <FaQuestionCircle />

                <h3>Đề kiểm tra chưa có câu hỏi</h3>

                <p>
                  Hãy thêm câu hỏi để xây dựng ngân hàng câu hỏi
                  cho đề kiểm tra này.
                </p>
              </div>
            ) : (
              <div className="teacher-questions-list">
                {questions.map((question, index) => (
                  <div
                    className="teacher-question-card"
                    key={question.quesId}
                  >
                    <div className="teacher-question-title">
                      <strong>
                        Câu {index + 1}. {question.content}
                      </strong>

                      <span>
                        {question.difficulty || "MEDIUM"}
                      </span>
                    </div>

                    {question.image && (
                      <img
                        className="teacher-question-image"
                        src={question.image}
                        alt={`Hình minh họa câu ${index + 1}`}
                      />
                    )}

                    <div className="teacher-question-options">
                      {[
                        "option1",
                        "option2",
                        "option3",
                        "option4",
                      ].map((option, optionIndex) => (
                        <div
                          key={option}
                          className={
                            question.answer === option
                              ? "teacher-question-option correct"
                              : "teacher-question-option"
                          }
                        >
                          <strong>
                            {String.fromCharCode(65 + optionIndex)}.
                          </strong>

                          <span>
                            {question[option] || ""}
                          </span>

                          {question.answer === option && (
                            <span className="teacher-question-correct">
                              Đáp án đúng
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {question.explanation && (
                      <div className="teacher-question-explanation">
                        <strong>Giải thích:</strong>

                        <p>{question.explanation}</p>
                      </div>
                    )}

                    <div className="teacher-question-actions">
                      <button
                        type="button"
                        onClick={() => handleEditQuestion(question)}
                      >
                        <FaEdit />
                        Sửa câu hỏi
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TeacherQuestionsPage;
