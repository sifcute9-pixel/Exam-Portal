
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  FaArrowLeft,
  FaBook,
  FaCheckCircle,
  FaLayerGroup,
  FaSave,
} from "react-icons/fa";
import swal from "sweetalert";

import DashboardLayout from "../../../components/DashboardLayout";
import "../../../components/Dashboard.css";
import "./AdminUpdateQuiz.css";

import * as quizzesConstants from "../../../constants/quizzesConstants";
import { fetchQuizzes, updateQuiz } from "../../../actions/quizzesActions";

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

const AdminUpdateQuiz = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { quizId } = useParams();
  const token = getToken();

  const [oldQuiz, setOldQuiz] = useState(null);
  const [classes, setClasses] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [maxAttempts, setMaxAttempts] = useState("0");
  const [isActive, setIsActive] = useState(false);
  const [classId, setClassId] = useState("");

  const [easyQuestions, setEasyQuestions] = useState("0");
  const [mediumQuestions, setMediumQuestions] = useState("0");
  const [hardQuestions, setHardQuestions] = useState("0");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    let mounted = true;

    const loadData = async () => {
      try {
        const [classResponse, quizResult] = await Promise.all([
          fetch(`${API_URL}/api/classroom/`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetchQuizzes(dispatch, token),
        ]);

        if (!classResponse.ok) {
          throw new Error("Không thể tải danh sách lớp học.");
        }

        const classData = await classResponse.json();

        const quizzes = Array.isArray(quizResult?.payload)
          ? quizResult.payload
          : Array.isArray(quizResult)
            ? quizResult
            : [];

        const selectedQuiz = quizzes.find(
          (item) => String(item.quizId) === String(quizId)
        );

        if (!mounted) return;

        setClasses(Array.isArray(classData) ? classData : []);
        setOldQuiz(selectedQuiz || null);

        if (selectedQuiz) {
          setTitle(selectedQuiz.title || "");
          setDescription(selectedQuiz.description || "");
          setMaxAttempts(String(selectedQuiz.maxAttempts ?? 0));

          setIsActive(
            selectedQuiz.isActive ??
            selectedQuiz.iactive ??
            selectedQuiz.iActive ??
            false
          );

          setClassId(
            selectedQuiz.classRoom?.classId
              ? String(selectedQuiz.classRoom.classId)
              : ""
          );

          setEasyQuestions(String(selectedQuiz.easyQuestions ?? 0));
          setMediumQuestions(String(selectedQuiz.mediumQuestions ?? 0));
          setHardQuestions(String(selectedQuiz.hardQuestions ?? 0));
        }
      } catch (error) {
        if (mounted) {
          swal(
            "Lỗi",
            error.message || "Không thể tải dữ liệu đề kiểm tra.",
            "error"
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
  }, [dispatch, navigate, quizId, token]);

  const totalQuestions =
    Number(easyQuestions || 0) +
    Number(mediumQuestions || 0) +
    Number(hardQuestions || 0);

  const submitHandler = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!oldQuiz) {
      swal(
        "Không tìm thấy đề kiểm tra",
        "Vui lòng quay lại danh sách đề kiểm tra.",
        "error"
      );
      return;
    }

    if (!title.trim()) {
      swal("Thiếu thông tin", "Vui lòng nhập tên đề kiểm tra.", "error");
      return;
    }

    if (!classId) {
      swal("Chưa chọn lớp", "Vui lòng chọn lớp học cho đề kiểm tra.", "error");
      return;
    }

    const easy = Number(easyQuestions);
    const medium = Number(mediumQuestions);
    const hard = Number(hardQuestions);
    const attempts = Number(maxAttempts);

    if (
      ![easy, medium, hard].every(
        (value) => Number.isInteger(value) && value >= 0
      ) ||
      easy + medium + hard <= 0
    ) {
      swal(
        "Số câu hỏi không hợp lệ",
        "Số câu dễ, trung bình và khó phải là số nguyên không âm, tổng số câu phải lớn hơn 0.",
        "error"
      );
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

    const quiz = {
      quizId: Number(quizId),
      title: title.trim(),
      description: description.trim(),
      isActive,
      maxAttempts: attempts,
      classRoom: {
        classId: Number(classId),
      },
      easyQuestions: easy,
      mediumQuestions: medium,
      hardQuestions: hard,
      numOfQuestions: easy + medium + hard,
    };

    try {
      setSubmitting(true);

      const result = await updateQuiz(dispatch, quiz, token);

      if (result?.type === quizzesConstants.UPDATE_QUIZ_SUCCESS) {
        await swal(
          "Cập nhật thành công!",
          `Đề kiểm tra "${quiz.title}" đã được cập nhật với ${quiz.numOfQuestions} câu hỏi.`,
          "success"
        );

        await fetchQuizzes(dispatch, token);
        navigate("/adminQuizzes");
      } else {
        swal(
          "Không thể cập nhật đề kiểm tra",
          `${result?.payload || "Đã xảy ra lỗi khi cập nhật đề kiểm tra."}`,
          "error"
        );
      }
    } catch (error) {
      swal(
        "Lỗi",
        error.message || "Không thể cập nhật đề kiểm tra.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      role="Quản trị viên"
      title="Sửa đề kiểm tra"
      subtitle="Cập nhật thông tin và thiết lập của đề kiểm tra."
      menuItems={menuItems}
    >
      <div className="admin-quiz-form-page">
        <div className="admin-quiz-form-toolbar">
          <div>
            <div className="admin-quiz-form-eyebrow">
              QUẢN LÝ ĐỀ KIỂM TRA
            </div>
            <h2>Chỉnh sửa đề kiểm tra</h2>
            <p>
              Thay đổi thông tin và số lượng câu hỏi theo từng mức độ.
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

        {loading ? (
          <div className="admin-quiz-loading">
            <div className="admin-quiz-loading-spinner" />
            <span>Đang tải thông tin đề kiểm tra...</span>
          </div>
        ) : !oldQuiz ? (
          <div className="admin-quiz-not-found">
            <div className="admin-quiz-not-found-icon">
              <FaBook />
            </div>
            <h3>Không tìm thấy đề kiểm tra</h3>
            <p>
              Đề kiểm tra có thể đã bị xóa hoặc không tồn tại.
            </p>
            <button
              type="button"
              className="admin-quiz-submit-button"
              onClick={() => navigate("/adminQuizzes")}
            >
              Quay lại danh sách
            </button>
          </div>
        ) : (
          <form className="admin-quiz-form" onSubmit={submitHandler}>
            <section className="admin-quiz-form-card">
              <div className="admin-quiz-form-card-heading">
                <div className="admin-quiz-form-icon">
                  <FaBook />
                </div>
                <div>
                  <h3>Thông tin đề kiểm tra</h3>
                  <p>Cập nhật tên, mô tả và lớp học áp dụng.</p>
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
                    placeholder="Nhập tên đề kiểm tra"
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
                  >
                    <option value="">Chọn lớp học</option>

                    {classes.map((item) => (
                      <option key={item.classId} value={item.classId}>
                        {item.className} ({item.classCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <section className="admin-quiz-form-card">
              <div className="admin-quiz-form-card-heading">
                <div className="admin-quiz-form-icon">
                  <FaLayerGroup />
                </div>
                <div>
                  <h3>Thiết lập số lượng câu hỏi</h3>
                  <p>
                    Bạn có thể thay đổi số câu hỏi ở cả ba mức độ.
                  </p>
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
                    onChange={(event) =>
                      setEasyQuestions(event.target.value)
                    }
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
                    onChange={(event) =>
                      setMediumQuestions(event.target.value)
                    }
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
                    onChange={(event) =>
                      setHardQuestions(event.target.value)
                    }
                    required
                  />
                </div>
              </div>

              <div className="admin-quiz-total">
                <div className="admin-quiz-total-icon">
                  <FaLayerGroup />
                </div>
                <div>
                  <span>Tổng số câu hỏi sau khi cập nhật</span>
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
                  <p>Điều chỉnh số lần làm bài và trạng thái xuất bản.</p>
                </div>
              </div>

              <div className="admin-quiz-settings-grid">
                <div className="admin-quiz-field">
                  <label htmlFor="max-attempts">
                    Số lần làm bài tối đa
                  </label>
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
                disabled={submitting || classes.length === 0}
              >
                <FaSave />
                <span>
                  {submitting ? "Đang lưu..." : "Lưu thay đổi"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminUpdateQuiz;
