import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaPlus,
  FaQuestionCircle,
  FaEdit,
  FaTrash,
} from "react-icons/fa";
import swal from "sweetalert";

import DashboardLayout from "../../../components/DashboardLayout";
import "../../../components/Dashboard.css";

import {
  fetchQuestionsByQuiz,
  deleteQuestion,
} from "../../../actions/questionsActions";
import * as questionsConstants from "../../../constants/questionsConstants";

// Giữ import CSS cũ để không ảnh hưởng các trang admin khác đang dùng chung
import "./AdminQuestionsPage.css";

// Dùng chung giao diện ngân hàng câu hỏi với trang của giảng viên
import "../../teacher/TeacherQuestionsPage.css";
import "./AdminQuestionBank.css";

const API_URL = "http://localhost:8081";

const menuItems = [
  { label: "Tổng quan", path: "/adminDashboard", icon: "home" },
  { label: "Đề kiểm tra", path: "/adminQuizzes", icon: "exams" },
  { label: "Câu hỏi", path: "/adminQuestions", icon: "results" },
  { label: "Kết quả", path: "/adminallResult", icon: "users" },
  { label: "Tài khoản", path: "/adminUsers", icon: "users" },
  { label: "Hồ sơ cá nhân", path: "/adminProfile", icon: "profile" },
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

const getDifficulty = (question) =>
  (question.difficulty || "MEDIUM").toUpperCase();

const AdminQuestionsPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const quizId = searchParams.get("quizId");
  const quizTitleParam = searchParams.get("quizTitle") || "";

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(Boolean(quizId));
  const [deletingId, setDeletingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return undefined;
    }

    if (!quizId) {
      setLoading(false);
      return undefined;
    }

    let mounted = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const quizResponse = await fetch(
          `${API_URL}/api/quiz/${quizId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!quizResponse.ok) {
          throw new Error("Không thể tải thông tin đề kiểm tra.");
        }

        const quizData = await quizResponse.json();

        // Dùng action để dữ liệu được lưu vào Redux cho trang sửa câu hỏi
        const result = await fetchQuestionsByQuiz(
          dispatch,
          quizId,
          token
        );

        if (!Array.isArray(result?.payload)) {
          throw new Error("Không thể tải danh sách câu hỏi.");
        }

        if (mounted) {
          setQuiz(quizData);
          setQuestions([...result.payload]);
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
  }, [quizId, dispatch, navigate]);

  const quizTitle = quiz?.title || quizTitleParam || "Đề kiểm tra";

  const handleAddQuestion = () => {
    navigate(
      `/adminAddQuestion/?quizId=${quizId}&quizTitle=${encodeURIComponent(
        quizTitle
      )}`
    );
  };

  const handleEditQuestion = (question) => {
    navigate(
      `/adminUpdateQuestion/${question.quesId}/?quizId=${quizId}`
    );
  };

  const handleDeleteQuestion = async (question, index) => {
    const confirmed = await swal({
      title: "Xóa câu hỏi?",
      text: `Bạn có chắc chắn muốn xóa câu ${index + 1} không? Thao tác này không thể hoàn tác.`,
      icon: "warning",
      buttons: ["Hủy", "Xóa"],
      dangerMode: true,
    });

    if (!confirmed) return;

    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    setDeletingId(question.quesId);

    try {
      const result = await deleteQuestion(
        dispatch,
        question.quesId,
        token
      );

      if (result?.type === questionsConstants.DELETE_QUESTION_SUCCESS) {
        setQuestions((current) =>
          current.filter((item) => item.quesId !== question.quesId)
        );

        swal("Đã xóa!", "Câu hỏi đã được xóa khỏi ngân hàng.", "success");
      } else {
        swal("Không thể xóa!", "Vui lòng thử lại.", "error");
      }
    } catch (error) {
      swal("Không thể xóa!", "Vui lòng thử lại.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  // Thống kê số câu hỏi trong ngân hàng
  const easyCount = questions.filter(
    (question) => getDifficulty(question) === "EASY"
  ).length;

  const mediumCount = questions.filter(
    (question) => getDifficulty(question) === "MEDIUM"
  ).length;

  const hardCount = questions.filter(
    (question) => getDifficulty(question) === "HARD"
  ).length;

  // Số câu hỏi được chọn trong mỗi lượt thi
  const easyRequired = Number(quiz?.easyQuestions || 0);
  const mediumRequired = Number(quiz?.mediumQuestions || 0);
  const hardRequired = Number(quiz?.hardQuestions || 0);

  const configuredTotal = easyRequired + mediumRequired + hardRequired;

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
      role="Quản trị viên"
      title="Quản lý câu hỏi"
      subtitle="Quản lý ngân hàng câu hỏi thuộc đề kiểm tra."
      menuItems={menuItems}
    >
      <div className="teacher-questions-page">
        <button
          type="button"
          className="teacher-questions-back"
          onClick={() => navigate("/adminQuizzes")}
        >
          <FaArrowLeft />
          Quay lại danh sách đề
        </button>

        {!quizId ? (
          <div className="teacher-questions-empty">
            <FaQuestionCircle />

            <h3>Chưa chọn đề kiểm tra</h3>

            <p>
              Hãy vào danh sách đề kiểm tra và chọn nút Câu hỏi của
              đề cần quản lý.
            </p>
          </div>
        ) : loading ? (
          <div className="teacher-questions-message">
            Đang tải dữ liệu...
          </div>
        ) : errorMessage ? (
          <div className="teacher-questions-error">{errorMessage}</div>
        ) : (
          <>
            <div className="teacher-questions-heading">
              <div>
                <h2>{quizTitle}</h2>

                <p>{quiz?.description || "Không có mô tả."}</p>

                <span>
                  Ngân hàng câu hỏi: <strong>{questions.length}</strong>
                  {" | "}
                  Số câu mỗi lượt thi:{" "}
                  <strong>{questionsPerAttempt}</strong>
                </span>

                <p>
                  Phân bố mỗi lượt: Dễ {easyRequired} câu,{" "}
                  Trung bình {mediumRequired} câu,{" "}
                  Khó {hardRequired} câu.
                </p>

                <p>
                  Ngân hàng hiện có: Dễ {easyCount},{" "}
                  Trung bình {mediumCount}, Khó {hardCount}.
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
                  Bạn có thể thêm nhiều câu hỏi hơn số câu được sử dụng
                  trong mỗi lượt thi. Hệ thống sẽ tự động chọn ngẫu nhiên
                  theo cấu hình khi sinh viên bắt đầu thi.
                </p>
              </div>

              <button
                type="button"
                className="teacher-questions-add"
                onClick={handleAddQuestion}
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
                  Hãy thêm câu hỏi để xây dựng ngân hàng câu hỏi cho đề
                  kiểm tra này.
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

                      <span>{question.difficulty || "MEDIUM"}</span>
                    </div>

                    {question.image && (
                      <img
                        className="teacher-question-image"
                        src={question.image}
                        alt={`Hình minh họa câu ${index + 1}`}
                      />
                    )}

                    <div className="teacher-question-options">
                      {["option1", "option2", "option3", "option4"].map(
                        (option, optionIndex) => (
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

                            <span>{question[option] || ""}</span>

                            {question.answer === option && (
                              <span className="teacher-question-correct">
                                Đáp án đúng
                              </span>
                            )}
                          </div>
                        )
                      )}
                    </div>

                    {question.explanation && (
                      <div className="teacher-question-explanation">
                        <strong>Giải thích:</strong>

                        <p>{question.explanation}</p>
                      </div>
                    )}

                    <div className="admin-question-actions">
                      <button
                        type="button"
                        className="admin-question-edit"
                        onClick={() => handleEditQuestion(question)}
                      >
                        <FaEdit />
                        Sửa câu hỏi
                      </button>

                      <button
                        type="button"
                        className="admin-question-delete"
                        onClick={() =>
                          handleDeleteQuestion(question, index)
                        }
                        disabled={deletingId === question.quesId}
                      >
                        <FaTrash />
                        {deletingId === question.quesId
                          ? "Đang xóa..."
                          : "Xóa"}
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

export default AdminQuestionsPage;
