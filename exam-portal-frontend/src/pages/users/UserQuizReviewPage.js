import "./UserQuizReviewPage.css";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Alert } from "react-bootstrap";
import axios from "axios";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import Loader from "../../components/Loader";

const STUDENT_MENU_ITEMS = [
  { label: "Tổng quan", path: "/studentDashboard", icon: "home" },
  { label: "Lớp học của tôi", path: "/myClasses", icon: "courses" },
  { label: "Bài kiểm tra", path: "/quizzes", icon: "exams" },
  { label: "Kết quả", path: "/quizResults", icon: "results" },
  { label: "Hồ sơ cá nhân", path: "/profile", icon: "profile" },
];

const getStoredValue = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return localStorage.getItem(key);
  }
};

// Chuyển dữ liệu câu hỏi vừa làm thành cùng định dạng với API chi tiết
const convertQuestionsToDetails = (questions, answers) => {
  if (!Array.isArray(questions)) return [];

  return questions.map((question) => {
    const questionId = question.quesId ?? question.questionId;

    const selectedAnswer =
      answers?.[String(questionId)] ?? "";

    const correctAnswer = question.answer ?? "";

    return {
      questionId,
      questionContent:
        question.questionContent ||
        question.question ||
        question.content ||
        "",
      option1: question.option1,
      option2: question.option2,
      option3: question.option3,
      option4: question.option4,
      selectedAnswer,
      correctAnswer,
      correct:
        selectedAnswer !== "" &&
        String(selectedAnswer).trim().toLowerCase() ===
          String(correctAnswer).trim().toLowerCase(),
      explanation: question.explanation,
      difficulty: question.difficulty,
    };
  });
};

const isCorrect = (item) => {
  return (
    item.correct === true ||
    item.correct === 1 ||
    item.correct === "true"
  );
};

const UserQuizReviewPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    quizResId,
    questions: initialQuestions,
    answers: initialAnswers,
    quizTitle: initialTitle,
    result: initialResult,
    totalObtainedMarks: initialScore,
  } = location.state || {};

  const token = getStoredValue("jwtToken");

  // Dữ liệu được truyền trực tiếp sau khi vừa nộp bài
  const submittedDetails = convertQuestionsToDetails(
    initialQuestions,
    initialAnswers
  );

  const hasSubmittedData = submittedDetails.length > 0;

  const [details, setDetails] = useState(submittedDetails);
  const [result] = useState(initialResult || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    // Vừa nộp bài: dùng dữ liệu đã được truyền từ UserQuestionsPage
    if (hasSubmittedData && !quizResId) {
      setDetails(submittedDetails);
      setLoading(false);
      return;
    }

    // Bấm một dòng trong Report Card: tải dữ liệu theo mã lượt thi
    if (quizResId) {
      setLoading(true);
      setError("");

      axios
        .get(`/api/quizResult/${quizResId}/details`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((response) => {
          setDetails(
            Array.isArray(response.data) ? response.data : []
          );
        })
        .catch((err) => {
          const message =
            typeof err.response?.data === "string"
              ? err.response.data
              : "Không thể tải chi tiết lượt thi.";

          setError(message);
          setDetails([]);
        })
        .finally(() => {
          setLoading(false);
        });

      return;
    }

    // Không có dữ liệu từ lần nộp bài hoặc mã lượt thi
    setError("Không tìm thấy dữ liệu lượt thi.");
    setLoading(false);

  }, [quizResId, token, navigate]);

  const correctCount = details.filter(isCorrect).length;

  const answeredCount = details.filter(
    (item) =>
      item.selectedAnswer !== null &&
      item.selectedAnswer !== undefined &&
      item.selectedAnswer !== ""
  ).length;

  const wrongCount = answeredCount - correctCount;
  const unansweredCount = details.length - answeredCount;

  const quizTitle =
    initialTitle ||
    result?.quiz?.title ||
    "Bài kiểm tra";

  const score =
    initialScore !== undefined
      ? initialScore
      : result?.totalObtainedMarks;

  const getStatus = (item) => {
    if (
      item.selectedAnswer === null ||
      item.selectedAnswer === undefined ||
      item.selectedAnswer === ""
    ) {
      return "Chưa trả lời";
    }

    return isCorrect(item)
      ? "Trả lời đúng"
      : "Trả lời sai";
  };

  return (
    <DashboardLayout
      role="Sinh viên"
      title="Chi tiết bài thi"
      subtitle="Xem lại đáp án và lời giải của từng câu hỏi."
      menuItems={STUDENT_MENU_ITEMS}
    >
      <div className="quizReview">

        <div className="quizReview__heading">
          <div>
            <h2>{quizTitle}</h2>
            {quizResId && (
              <p>Chi tiết lượt thi #{quizResId}</p>
            )}
          </div>

          <Button
            variant="outline-secondary"
            onClick={() => navigate("/quizResults")}
          >
            ← Quay lại kết quả
          </Button>
        </div>

        {error && (
          <Alert variant="danger">
            {error}
          </Alert>
        )}

        {loading ? (
          <div className="quizReview__loading">
            <Loader />
          </div>
        ) : (
          <>
            {score !== undefined && (
              <div className="quizReview__overview">

                <div className="quizReview__score">
                  <span>Điểm đạt được</span>
                  <strong>{score ?? "—"}</strong>
                  <small>Điểm bài kiểm tra</small>
                </div>

                <div className="quizReview__stat">
                  <strong>{details.length}</strong>
                  <span>Tổng số câu</span>
                </div>

                <div className="quizReview__stat correct">
                  <strong>{correctCount}</strong>
                  <span>Câu đúng</span>
                </div>

                <div className="quizReview__stat wrong">
                  <strong>{wrongCount}</strong>
                  <span>Câu sai</span>
                </div>

                <div className="quizReview__stat unanswered">
                  <strong>{unansweredCount}</strong>
                  <span>Chưa trả lời</span>
                </div>

              </div>
            )}

            <div className="quizReview__section-heading">
              <div>
                <h3>Chi tiết câu hỏi</h3>
                <p>
                  Đáp án và giải thích của từng câu hỏi.
                </p>
              </div>

              <span>{details.length} câu hỏi</span>
            </div>

            {details.length === 0 ? (
              <div className="quizReview__empty">
                <h4>Chưa có dữ liệu chi tiết</h4>
                <p>
                  Lượt thi này chưa có dữ liệu câu trả lời được lưu.
                </p>

                <Button
                  onClick={() => navigate("/quizResults")}
                >
                  Quay về Report Card
                </Button>
              </div>
            ) : (
              details.map((item, index) => {
                const correct = isCorrect(item);
                const answered =
                  item.selectedAnswer !== null &&
                  item.selectedAnswer !== undefined &&
                  item.selectedAnswer !== "";

                const status = getStatus(item);

                return (
                  <article
                    key={item.detailId || item.questionId || index}
                    className={`quizReview__question ${
                      correct
                        ? "is-correct"
                        : answered
                        ? "is-wrong"
                        : "is-unanswered"
                    }`}
                  >
                    <div className="quizReview__question-header">
                      <div className="quizReview__question-title">
                        <span>{index + 1}</span>
                        <h4>{item.questionContent}</h4>
                      </div>

                      <span
                        className={`quizReview__status ${
                          correct
                            ? "status-correct"
                            : answered
                            ? "status-wrong"
                            : "status-unanswered"
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    {item.difficulty && (
                      <div className="quizReview__difficulty">
                        Độ khó: <strong>{item.difficulty}</strong>
                      </div>
                    )}

                    <div className="quizReview__options">
                      {[
                        "option1",
                        "option2",
                        "option3",
                        "option4",
                      ].map((key, optionIndex) => {
                        const isSelected =
                          item.selectedAnswer === key;

                        const isCorrectOption =
                          item.correctAnswer === key;

                        return (
                          <div
                            key={key}
                            className={`quizReview__option ${
                              isCorrectOption
                                ? "option-correct"
                                : isSelected
                                ? "option-wrong"
                                : ""
                            }`}
                          >
                            <span className="quizReview__option-letter">
                              {String.fromCharCode(65 + optionIndex)}
                            </span>

                            <span>{item[key]}</span>

                            {isSelected && (
                              <small>Bạn chọn</small>
                            )}

                            {isCorrectOption && (
                              <small>Đáp án đúng</small>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="quizReview__explanation">
                      <strong>Giải thích</strong>
                      <p>
                        {item.explanation ||
                          "Câu hỏi này chưa có phần giải thích."}
                      </p>
                    </div>
                  </article>
                );
              })
            )}

          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default UserQuizReviewPage;
