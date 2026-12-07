import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaArrowLeft, FaSave } from "react-icons/fa";
import swal from "sweetalert";

import DashboardLayout from "../../../components/DashboardLayout";
import "../../../components/Dashboard.css";

import { addQuestion } from "../../../actions/questionsActions";
import * as questionsConstants from "../../../constants/questionsConstants";

// Giữ import CSS cũ vì trang sửa câu hỏi của admin vẫn dùng chung
import "./AdminAddQuestionsPage.css";

// Dùng chung giao diện form thêm câu hỏi với trang của giảng viên
import "../../teacher/TeacherQuestionsPage.css";
import "../../teacher/TeacherAddQuestionPage.css";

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

const AdminAddQuestionsPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const quizId = searchParams.get("quizId");
  const quizTitle = searchParams.get("quizTitle") || "";

  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [option1, setOption1] = useState("");
  const [option2, setOption2] = useState("");
  const [option3, setOption3] = useState("");
  const [option4, setOption4] = useState("");
  const [answer, setAnswer] = useState("");
  const [difficulty, setDifficulty] = useState("MEDIUM");
  const [explanation, setExplanation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const backToQuestions = () => {
    if (quizId) {
      navigate(
        `/adminQuestions/?quizId=${quizId}&quizTitle=${encodeURIComponent(
          quizTitle
        )}`
      );
    } else {
      navigate("/adminQuizzes");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    if (!quizId) {
      setErrorMessage(
        "Chưa xác định được đề kiểm tra. Vui lòng quay lại và chọn đề."
      );
      return;
    }

    if (
      !content.trim() ||
      !option1.trim() ||
      !option2.trim() ||
      !option3.trim() ||
      !option4.trim()
    ) {
      setErrorMessage("Vui lòng nhập đầy đủ nội dung và 4 đáp án.");
      return;
    }

    if (!answer) {
      setErrorMessage("Vui lòng chọn đáp án đúng.");
      return;
    }

    const question = {
      content: content.trim(),
      image: image.trim(),
      option1: option1.trim(),
      option2: option2.trim(),
      option3: option3.trim(),
      option4: option4.trim(),
      answer,
      difficulty,
      explanation: explanation.trim(),
      quiz: {
        quizId: Number(quizId),
      },
    };

    setSubmitting(true);

    try {
      const result = await addQuestion(dispatch, question, token);

      if (result?.type === questionsConstants.ADD_QUESTION_SUCCESS) {
        await swal(
          "Đã thêm câu hỏi!",
          "Câu hỏi đã được lưu vào ngân hàng câu hỏi của đề.",
          "success"
        );

        backToQuestions();
      } else {
        setErrorMessage(result?.payload || "Không thể thêm câu hỏi.");
      }
    } catch (error) {
      setErrorMessage("Đã xảy ra lỗi khi thêm câu hỏi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      role="Quản trị viên"
      title="Thêm câu hỏi"
      subtitle={
        quizTitle
          ? `Thêm câu hỏi vào ngân hàng câu hỏi của đề "${quizTitle}".`
          : "Thêm câu hỏi vào ngân hàng câu hỏi của đề kiểm tra."
      }
      menuItems={menuItems}
    >
      <div className="teacher-add-question-page">
        <button
          type="button"
          className="teacher-add-question-back"
          onClick={backToQuestions}
        >
          <FaArrowLeft />
          Quay lại danh sách câu hỏi
        </button>

        <form
          className="teacher-add-question-form"
          onSubmit={handleSubmit}
        >
          <div className="teacher-add-question-heading">
            <h2>Thông tin câu hỏi</h2>
            <p>Nhập nội dung, đáp án và lời giải thích cho câu hỏi.</p>
          </div>

          {errorMessage && (
            <div className="teacher-add-question-error">
              {errorMessage}
            </div>
          )}

          <div className="teacher-add-question-group">
            <label>Nội dung câu hỏi *</label>
            <textarea
              rows="4"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Nhập nội dung câu hỏi..."
              required
            />
          </div>

          <div className="teacher-add-question-group">
            <label>Đường dẫn hình ảnh</label>
            <input
              type="text"
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="Nhập đường dẫn hình ảnh nếu có"
            />
          </div>

          <div className="teacher-add-question-group">
            <label>Đáp án A *</label>
            <textarea
              rows="2"
              value={option1}
              onChange={(event) => setOption1(event.target.value)}
              required
            />
          </div>

          <div className="teacher-add-question-group">
            <label>Đáp án B *</label>
            <textarea
              rows="2"
              value={option2}
              onChange={(event) => setOption2(event.target.value)}
              required
            />
          </div>

          <div className="teacher-add-question-group">
            <label>Đáp án C *</label>
            <textarea
              rows="2"
              value={option3}
              onChange={(event) => setOption3(event.target.value)}
              required
            />
          </div>

          <div className="teacher-add-question-group">
            <label>Đáp án D *</label>
            <textarea
              rows="2"
              value={option4}
              onChange={(event) => setOption4(event.target.value)}
              required
            />
          </div>

          <div className="teacher-add-question-group">
            <label>Chọn đáp án đúng *</label>
            <select
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              required
            >
              <option value="">-- Chọn đáp án --</option>
              <option value="option1">Đáp án A</option>
              <option value="option2">Đáp án B</option>
              <option value="option3">Đáp án C</option>
              <option value="option4">Đáp án D</option>
            </select>
          </div>

          <div className="teacher-add-question-group">
            <label>Độ khó</label>
            <select
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
            >
              <option value="EASY">Dễ</option>
              <option value="MEDIUM">Trung bình</option>
              <option value="HARD">Khó</option>
            </select>
          </div>

          <div className="teacher-add-question-group">
            <label>Giải thích đáp án</label>
            <textarea
              rows="4"
              value={explanation}
              onChange={(event) => setExplanation(event.target.value)}
              placeholder="Giải thích vì sao đáp án được chọn là đúng..."
            />
          </div>

          <div className="teacher-add-question-actions">
            <button
              type="button"
              className="teacher-add-question-cancel"
              onClick={backToQuestions}
              disabled={submitting}
            >
              Hủy
            </button>

            <button
              type="submit"
              className="teacher-add-question-save"
              disabled={submitting}
            >
              <FaSave />
              {submitting ? "Đang lưu..." : "Lưu câu hỏi"}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default AdminAddQuestionsPage;
