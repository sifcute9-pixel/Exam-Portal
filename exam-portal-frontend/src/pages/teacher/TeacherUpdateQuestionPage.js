
import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FaArrowLeft, FaSave } from "react-icons/fa";
import swal from "sweetalert";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./TeacherUpdateQuestionPage.css";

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

const TeacherUpdateQuestionPage = () => {
  const { quesId } = useParams();
  const [searchParams] = useSearchParams();
  const quizId = searchParams.get("quizId");

  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [option1, setOption1] = useState("");
  const [option2, setOption2] = useState("");
  const [option3, setOption3] = useState("");
  const [option4, setOption4] = useState("");
  const [answer, setAnswer] = useState("");
  const [difficulty, setDifficulty] = useState("MEDIUM");
  const [explanation, setExplanation] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadQuestion = async () => {
      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      if (!quizId || !quesId) {
        setErrorMessage("Thiếu thông tin đề kiểm tra hoặc câu hỏi.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErrorMessage("");

        const response = await fetch(
          `${API_URL}/api/question/${quesId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Không thể tải thông tin câu hỏi.");
        }

        const question = await response.json();

        if (
          !question ||
          !question.quiz ||
          String(question.quiz.quizId) !== String(quizId)
        ) {
          throw new Error(
            "Câu hỏi không thuộc đề kiểm tra đang được quản lý."
          );
        }

        if (mounted) {
          setContent(question.content || "");
          setImage(question.image || "");
          setOption1(question.option1 || "");
          setOption2(question.option2 || "");
          setOption3(question.option3 || "");
          setOption4(question.option4 || "");
          setAnswer(question.answer || "");
          setDifficulty(question.difficulty || "MEDIUM");
          setExplanation(question.explanation || "");
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(
            error.message || "Đã xảy ra lỗi khi tải câu hỏi."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadQuestion();

    return () => {
      mounted = false;
    };
  }, [quesId, quizId, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!content.trim()) {
      swal("Thiếu nội dung", "Vui lòng nhập nội dung câu hỏi.", "warning");
      return;
    }

    if (
      !option1.trim() ||
      !option2.trim() ||
      !option3.trim() ||
      !option4.trim()
    ) {
      swal("Thiếu đáp án", "Vui lòng nhập đủ 4 phương án.", "warning");
      return;
    }

    if (!["option1", "option2", "option3", "option4"].includes(answer)) {
      swal("Chưa chọn đáp án", "Vui lòng chọn đáp án đúng.", "warning");
      return;
    }

    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    const updatedQuestion = {
      quesId: Number(quesId),
      content,
      image,
      option1,
      option2,
      option3,
      option4,
      answer,
      difficulty,
      explanation,
      quiz: {
        quizId: Number(quizId),
      },
    };

    try {
      setSaving(true);

      const response = await fetch(
        `${API_URL}/api/question/${quesId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updatedQuestion),
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || "Không thể cập nhật câu hỏi."
        );
      }

      await swal(
        "Thành công",
        "Câu hỏi đã được cập nhật.",
        "success"
      );

      navigate(`/teacherQuestions/${quizId}`);
    } catch (error) {
      swal(
        "Cập nhật thất bại",
        error.message || "Đã xảy ra lỗi khi cập nhật câu hỏi.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      role="Giảng viên"
      title="Sửa câu hỏi"
      subtitle="Chỉnh sửa nội dung câu hỏi thuộc đề kiểm tra của bạn."
      menuItems={menuItems}
    >
      <div className="teacher-update-question-page">
        <button
          type="button"
          className="teacher-update-question-back"
          onClick={() => navigate(`/teacherQuestions/${quizId}`)}
        >
          <FaArrowLeft />
          Quay lại danh sách câu hỏi
        </button>

        {loading ? (
          <div className="teacher-update-question-message">
            Đang tải câu hỏi...
          </div>
        ) : errorMessage ? (
          <div className="teacher-update-question-error">
            {errorMessage}
          </div>
        ) : (
          <form
            className="teacher-update-question-form"
            onSubmit={handleSubmit}
          >
            <h2>Chỉnh sửa câu hỏi</h2>

            <div className="teacher-update-question-field">
              <label>Nội dung câu hỏi</label>
              <textarea
                rows="4"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>

            <div className="teacher-update-question-field">
              <label>Đường dẫn hình ảnh (nếu có)</label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Nhập URL hình ảnh"
              />
            </div>

            <div className="teacher-update-question-field">
              <label>Phương án 1</label>
              <textarea
                rows="2"
                value={option1}
                onChange={(e) => setOption1(e.target.value)}
                required
              />
            </div>

            <div className="teacher-update-question-field">
              <label>Phương án 2</label>
              <textarea
                rows="2"
                value={option2}
                onChange={(e) => setOption2(e.target.value)}
                required
              />
            </div>

            <div className="teacher-update-question-field">
              <label>Phương án 3</label>
              <textarea
                rows="2"
                value={option3}
                onChange={(e) => setOption3(e.target.value)}
                required
              />
            </div>

            <div className="teacher-update-question-field">
              <label>Phương án 4</label>
              <textarea
                rows="2"
                value={option4}
                onChange={(e) => setOption4(e.target.value)}
                required
              />
            </div>

            <div className="teacher-update-question-row">
              <div className="teacher-update-question-field">
                <label>Đáp án đúng</label>
                <select
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  required
                >
                  <option value="">Chọn đáp án đúng</option>
                  <option value="option1">Phương án 1</option>
                  <option value="option2">Phương án 2</option>
                  <option value="option3">Phương án 3</option>
                  <option value="option4">Phương án 4</option>
                </select>
              </div>

              <div className="teacher-update-question-field">
                <label>Độ khó</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option value="EASY">EASY</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HARD">HARD</option>
                </select>
              </div>
            </div>

            <div className="teacher-update-question-field">
              <label>Giải thích đáp án</label>
              <textarea
                rows="4"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Nhập nội dung giải thích (nếu có)"
              />
            </div>

            <button
              type="submit"
              className="teacher-update-question-save"
              disabled={saving}
            >
              <FaSave />
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TeacherUpdateQuestionPage;
