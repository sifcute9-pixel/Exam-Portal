
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  FaArrowLeft,
  FaBook,
  FaCheckCircle,
  FaClipboardList,
  FaLayerGroup,
  FaSave,
} from "react-icons/fa";
import swal from "sweetalert";

import DashboardLayout from "../../../components/DashboardLayout";
import "../../../components/Dashboard.css";
import "./AdminAddQuiz.css";

import * as quizzesConstants from "../../../constants/quizzesConstants";
import { addQuiz, fetchQuizzes } from "../../../actions/quizzesActions";

const API_URL = "http://localhost:8081";

const getToken = () => {
  const savedToken = localStorage.getItem("jwtToken");
  if (!savedToken) return null;

  try {
    return JSON.parse(savedToken);
  } catch {
    return savedToken;
  }
};

const menuItems = [
  { label: "Tổng quan", path: "/adminDashboard", icon: "home" },
  { label: "Đề kiểm tra", path: "/adminQuizzes", icon: "exams" },
  { label: "Câu hỏi", path: "/adminQuestions", icon: "results" },
  { label: "Kết quả", path: "/adminallResult", icon: "users" },
  { label: "Tài khoản", path: "/adminUsers", icon: "users" },
  { label: "Hồ sơ cá nhân", path: "/adminProfile", icon: "profile" },
];

const AdminAddQuiz = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const token = getToken();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [maxAttempts, setMaxAttempts] = useState("0");

  const [easyQuestions, setEasyQuestions] = useState("0");
  const [mediumQuestions, setMediumQuestions] = useState("0");
  const [hardQuestions, setHardQuestions] = useState("0");

  const [isActive, setIsActive] = useState(false);

  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    let mounted = true;

    const loadClasses = async () => {
      try {
        const response = await fetch(`${API_URL}/api/classroom/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Không thể tải danh sách lớp học.");
        }

        const data = await response.json();

        if (mounted) {
          setClasses(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (mounted) {
          swal(
            "Lỗi",
            error.message || "Không thể tải danh sách lớp học.",
            "error"
          );
        }
      } finally {
        if (mounted) {
          setLoadingClasses(false);
        }
      }
    };

    loadClasses();

    return () => {
      mounted = false;
    };
  }, [navigate, token]);

  const totalQuestions =
    Number(easyQuestions || 0) +
    Number(mediumQuestions || 0) +
    Number(hardQuestions || 0);

  const submitHandler = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const easy = Number(easyQuestions);
    const medium = Number(mediumQuestions);
    const hard = Number(hardQuestions);
    const attempts = Number(maxAttempts);

    const total = easy + medium + hard;

    if (!title.trim()) {
      swal("Thiếu thông tin", "Vui lòng nhập tên đề kiểm tra.", "error");
      return;
    }

    if (!classId) {
      swal("Chưa chọn lớp", "Vui lòng chọn lớp học cho đề kiểm tra.", "error");
      return;
    }

    if (!Number.isInteger(attempts) || attempts < 0) {
      swal(
        "Số lần làm bài không hợp lệ",
        "Số lần làm bài phải là số nguyên không âm.",
        "error"
      );
      return;
    }

    if (
      ![easy, medium, hard].every(
        (value) => Number.isInteger(value) && value >= 0
      ) ||
      total <= 0
    ) {
      swal(
        "Số lượng câu hỏi không hợp lệ",
        "Số câu hỏi phải là số nguyên không âm và tổng số câu phải lớn hơn 0.",
        "error"
      );
      return;
    }

    const quiz = {
      title: title.trim(),
      description: description.trim(),
      isActive,
      maxAttempts: attempts,
      numOfQuestions: total,
      easyQuestions: easy,
      mediumQuestions: medium,
      hardQuestions: hard,
      classRoom: {
        classId: Number(classId),
      },
    };

    try {
      setSubmitting(true);

      const result = await addQuiz(dispatch, quiz, token);

      if (result?.type === quizzesConstants.ADD_QUIZ_SUCCESS) {
        await swal(
          "Thêm thành công!",
          `Đề kiểm tra "${quiz.title}" đã được tạo.`,
          "success"
        );

        await fetchQuizzes(dispatch, token);
        navigate("/adminQuizzes");
      } else {
        swal(
          "Không thể thêm đề kiểm tra",
          `${result?.payload || "Đã xảy ra lỗi khi thêm đề kiểm tra."}`,
          "error"
        );
      }
    } catch (error) {
      swal(
        "Lỗi",
        error.message || "Không thể thêm đề kiểm tra.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      role="Quản trị viên"
      title="Thêm đề kiểm tra"
      subtitle="Tạo đề kiểm tra mới và thiết lập các thông tin cần thiết."
      menuItems={menuItems}
    >
      <div className="admin-quiz-form-page">
        <div className="admin-quiz-form-toolbar">
          <div>
            <div className="admin-quiz-form-eyebrow">
              QUẢN LÝ ĐỀ KIỂM TRA
            </div>
            <h2>Tạo đề kiểm tra mới</h2>
            <p>
              Điền thông tin và thiết lập số lượng câu hỏi theo từng mức độ.
            </p>
          </div>

          <button
            type="button"
            className="admin-quiz-back-button"
            onClick={() => navigate("/adminQuizzes")}
          >
            <FaArrowLeft />
            <span>Quay lại</span>
          </button>
        </div>

        <form className="admin-quiz-form" onSubmit={submitHandler}>
          <section className="admin-quiz-form-card">
            <div className="admin-quiz-form-card-heading">
              <div className="admin-quiz-form-icon">
                <FaBook />
              </div>
              <div>
                <h3>Thông tin đề kiểm tra</h3>
                <p>Nhập tên, mô tả và lớp học áp dụng.</p>
              </div>
            </div>

            <div className="admin-quiz-form-fields">
              <div className="admin-quiz-field admin-quiz-field-full">
                <label htmlFor="quiz-title">
                  Tên đề kiểm tra <span>*</span>
                </label>
                <input
                  id="quiz-title"
                  type="text"
                  placeholder="Ví dụ: Kiểm tra kiến thức Java cơ bản"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                />
              </div>

              <div className="admin-quiz-field admin-quiz-field-full">
                <label htmlFor="quiz-description">Mô tả</label>
                <textarea
                  id="quiz-description"
                  rows="4"
                  placeholder="Nhập mô tả cho đề kiểm tra..."
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </div>

              <div className="admin-quiz-field admin-quiz-field-full">
                <label htmlFor="quiz-class">
                  Lớp học áp dụng <span>*</span>
                </label>
                <select
                  id="quiz-class"
                  value={classId}
                  onChange={(event) => setClassId(event.target.value)}
                  required
                  disabled={loadingClasses || classes.length === 0}
                >
                  <option value="">
                    {loadingClasses
                      ? "Đang tải danh sách lớp..."
                      : "Chọn lớp học"}
                  </option>

                  {classes.map((item) => (
                    <option key={item.classId} value={item.classId}>
                      {item.className} ({item.classCode})
                    </option>
                  ))}
                </select>

                {!loadingClasses && classes.length === 0 && (
                  <small className="admin-quiz-field-hint">
                    Chưa có lớp học. Hãy tạo lớp trước khi thêm đề kiểm tra.
                  </small>
                )}
              </div>
            </div>
          </section>

          <section className="admin-quiz-form-card">
            <div className="admin-quiz-form-card-heading">
              <div className="admin-quiz-form-icon">
                <FaLayerGroup />
              </div>
              <div>
                <h3>Thiết lập câu hỏi</h3>
                <p>Phân bổ số lượng câu hỏi theo từng mức độ.</p>
              </div>
            </div>

            <div className="admin-quiz-difficulty-grid">
              <div className="admin-quiz-difficulty-item easy">
                <label htmlFor="easy-questions">Dễ</label>
                <span>Easy</span>
                <input
                  id="easy-questions"
                  type="number"
                  min="0"
                  step="1"
                  value={easyQuestions}
                  onChange={(event) => setEasyQuestions(event.target.value)}
                  required
                />
              </div>

              <div className="admin-quiz-difficulty-item medium">
                <label htmlFor="medium-questions">Trung bình</label>
                <span>Medium</span>
                <input
                  id="medium-questions"
                  type="number"
                  min="0"
                  step="1"
                  value={mediumQuestions}
                  onChange={(event) => setMediumQuestions(event.target.value)}
                  required
                />
              </div>

              <div className="admin-quiz-difficulty-item hard">
                <label htmlFor="hard-questions">Khó</label>
                <span>Hard</span>
                <input
                  id="hard-questions"
                  type="number"
                  min="0"
                  step="1"
                  value={hardQuestions}
                  onChange={(event) => setHardQuestions(event.target.value)}
                  required
                />
              </div>
            </div>

            <div className="admin-quiz-total">
              <div className="admin-quiz-total-icon">
                <FaClipboardList />
              </div>
              <div>
                <span>Tổng số câu hỏi</span>
                <strong>{totalQuestions}</strong>
              </div>
            </div>
          </section>

          <section className="admin-quiz-form-card">
            <div className="admin-quiz-form-card-heading">
              <div className="admin-quiz-form-icon">
                <FaCheckCircle />
              </div>
              <div>
                <h3>Cài đặt đề kiểm tra</h3>
                <p>Thiết lập số lần làm bài và trạng thái hiển thị.</p>
              </div>
            </div>

            <div className="admin-quiz-settings-grid">
              <div className="admin-quiz-field">
                <label htmlFor="max-attempts">Số lần làm bài tối đa</label>
                <input
                  id="max-attempts"
                  type="number"
                  min="0"
                  step="1"
                  value={maxAttempts}
                  onChange={(event) => setMaxAttempts(event.target.value)}
                  required
                />
                <small className="admin-quiz-field-hint">
                  Nhập 0 nếu không giới hạn số lần làm bài.
                </small>
              </div>

              <div className="admin-quiz-publish-box">
                <div>
                  <strong>Xuất bản đề kiểm tra</strong>
                  <span>
                    {isActive
                      ? "Đề kiểm tra đang ở trạng thái hoạt động."
                      : "Đề kiểm tra chưa được xuất bản."}
                  </span>
                </div>

                <label className="admin-quiz-switch">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                  />
                  <span className="admin-quiz-switch-slider" />
                </label>
              </div>
            </div>
          </section>

          <div className="admin-quiz-form-actions">
            <button
              type="button"
              className="admin-quiz-cancel-button"
              onClick={() => navigate("/adminQuizzes")}
            >
              Hủy
            </button>

            <button
              type="submit"
              className="admin-quiz-submit-button"
              disabled={
                submitting ||
                loadingClasses ||
                classes.length === 0
              }
            >
              <FaSave />
              <span>
                {submitting ? "Đang tạo..." : "Tạo đề kiểm tra"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default AdminAddQuiz;
