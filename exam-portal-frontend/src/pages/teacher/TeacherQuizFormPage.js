
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { FaSave, FaArrowLeft } from "react-icons/fa";
import swal from "sweetalert";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./TeacherQuizForm.css";

import {
  fetchQuizzes,
  addQuiz,
  updateQuiz,
} from "../../actions/quizzesActions";

import * as quizzesConstants from "../../constants/quizzesConstants";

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

const TeacherQuizFormPage = ({ mode }) => {
  const isEdit = mode === "edit";

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { quizId } = useParams();

  const quizzesState = useSelector(
    (state) => state.quizzesReducer || {}
  );

  const quizzes = Array.isArray(quizzesState.quizzes)
    ? quizzesState.quizzes
    : [];

  const oldQuiz = quizzes.find(
    (quiz) => String(quiz.quizId) === String(quizId)
  );

  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [maxAttempts, setMaxAttempts] = useState("0");

  const [easyQuestions, setEasyQuestions] = useState("0");
  const [mediumQuestions, setMediumQuestions] = useState("0");
  const [hardQuestions, setHardQuestions] = useState("0");

  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const token = getToken();

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/classroom/`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Không thể tải danh sách lớp học.");
        }

        const classData = await response.json();

        if (mounted) {
          setClasses(Array.isArray(classData) ? classData : []);
        }

        if (isEdit) {
          await fetchQuizzes(dispatch, token);
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(
            error.message || "Không thể tải dữ liệu. Vui lòng thử lại."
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
    // Chỉ tải dữ liệu khi mở trang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isEdit || !oldQuiz || initialized) return;

    setTitle(oldQuiz.title || "");
    setDescription(oldQuiz.description || "");

    setClassId(
      oldQuiz.classRoom?.classId
        ? String(oldQuiz.classRoom.classId)
        : ""
    );

    setIsActive(oldQuiz.iActive ?? false);

    setMaxAttempts(String(oldQuiz.maxAttempts ?? 0));

    setEasyQuestions(String(oldQuiz.easyQuestions ?? 0));
    setMediumQuestions(String(oldQuiz.mediumQuestions ?? 0));
    setHardQuestions(String(oldQuiz.hardQuestions ?? 0));

    setInitialized(true);
  }, [isEdit, oldQuiz, initialized]);

  const totalQuestions =
    Number(easyQuestions) +
    Number(mediumQuestions) +
    Number(hardQuestions);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (!title.trim()) {
      setErrorMessage("Vui lòng nhập tên đề kiểm tra.");
      return;
    }

    if (!classId) {
      setErrorMessage("Vui lòng chọn lớp học.");
      return;
    }

    const selectedClass = classes.find(
      (item) => String(item.classId) === String(classId)
    );

    if (!selectedClass) {
      setErrorMessage("Lớp học đã chọn không hợp lệ.");
      return;
    }

    const attempts = Number(maxAttempts);

    if (!Number.isInteger(attempts) || attempts < 0) {
      setErrorMessage("Số lượt thi phải là số nguyên không âm.");
      return;
    }

    const easy = Number(easyQuestions);
    const medium = Number(mediumQuestions);
    const hard = Number(hardQuestions);

    if (
      !Number.isInteger(easy) ||
      !Number.isInteger(medium) ||
      !Number.isInteger(hard) ||
      easy < 0 ||
      medium < 0 ||
      hard < 0
    ) {
      setErrorMessage("Số lượng câu hỏi phải là số nguyên không âm.");
      return;
    }

    if (!isEdit && easy + medium + hard === 0) {
      setErrorMessage("Đề kiểm tra phải có ít nhất một câu hỏi.");
      return;
    }

    const quiz = {
      title: title.trim(),
      description: description.trim(),
      isActive: isActive,
      maxAttempts: attempts,
      classRoom: {
        classId: Number(selectedClass.classId),
      },
    };

    if (isEdit) {
      quiz.quizId = Number(quizId);

      // Giữ nguyên cấu hình số lượng câu hỏi đang có.
      quiz.numOfQuestions = oldQuiz?.numOfQuestions ?? totalQuestions;
      quiz.easyQuestions = oldQuiz?.easyQuestions ?? easy;
      quiz.mediumQuestions = oldQuiz?.mediumQuestions ?? medium;
      quiz.hardQuestions = oldQuiz?.hardQuestions ?? hard;
    } else {
      quiz.numOfQuestions = totalQuestions;
      quiz.easyQuestions = easy;
      quiz.mediumQuestions = medium;
      quiz.hardQuestions = hard;
    }

    setSubmitting(true);

    try {
      const result = isEdit
        ? await updateQuiz(dispatch, quiz, token)
        : await addQuiz(dispatch, quiz, token);

      const successType = isEdit
        ? quizzesConstants.UPDATE_QUIZ_SUCCESS
        : quizzesConstants.ADD_QUIZ_SUCCESS;

      if (result?.type === successType) {
        await swal(
          isEdit ? "Đã cập nhật đề kiểm tra!" : "Đã thêm đề kiểm tra!",
          `"${quiz.title}" đã được lưu thành công.`,
          "success"
        );

        await fetchQuizzes(dispatch, token);
        navigate("/teacherQuizzes");
      } else {
        setErrorMessage(
          result?.payload ||
          "Không thể lưu đề kiểm tra. Vui lòng thử lại."
        );
      }
    } catch (error) {
      setErrorMessage("Đã xảy ra lỗi khi lưu đề kiểm tra.");
    } finally {
      setSubmitting(false);
    }
  };

  const pageTitle = isEdit
    ? "Chỉnh sửa đề kiểm tra"
    : "Thêm đề kiểm tra";

  if (isEdit && !loading && !oldQuiz && !initialized) {
    return (
      <DashboardLayout
        role="Giảng viên"
        title={pageTitle}
        subtitle="Quản lý đề kiểm tra của bạn."
        menuItems={menuItems}
      >
        <div className="teacher-quiz-form-message">
          Không tìm thấy đề kiểm tra hoặc bạn không có quyền quản lý đề này.
          <button
            type="button"
            onClick={() => navigate("/teacherQuizzes")}
          >
            Quay lại danh sách
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      role="Giảng viên"
      title={pageTitle}
      subtitle={
        isEdit
          ? "Cập nhật thông tin đề kiểm tra."
          : "Tạo đề kiểm tra mới phục vụ hoạt động giảng dạy."
      }
      menuItems={menuItems}
    >
      <div className="teacher-quiz-form-page">
        <div className="teacher-quiz-form-top">
          <button
            type="button"
            className="teacher-quiz-back"
            onClick={() => navigate("/teacherQuizzes")}
          >
            <FaArrowLeft />
            Quay lại danh sách
          </button>
        </div>

        {loading ? (
          <div className="teacher-quiz-form-message">
            Đang tải dữ liệu...
          </div>
        ) : (
          <form
            className="teacher-quiz-form"
            onSubmit={handleSubmit}
          >
            <div className="teacher-quiz-form-heading">
              <h2>{pageTitle}</h2>
              <p>
                Nhập các thông tin cần thiết bên dưới.
              </p>
            </div>

            {errorMessage && (
              <div className="teacher-quiz-form-error">
                {errorMessage}
              </div>
            )}

            <div className="teacher-quiz-form-group">
              <label htmlFor="teacher-quiz-title">
                Tên đề kiểm tra <span>*</span>
              </label>

              <input
                id="teacher-quiz-title"
                type="text"
                placeholder="Nhập tên đề kiểm tra"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />
            </div>

            <div className="teacher-quiz-form-group">
              <label htmlFor="teacher-quiz-description">
                Mô tả
              </label>

              <textarea
                id="teacher-quiz-description"
                rows="4"
                placeholder="Nhập mô tả cho đề kiểm tra..."
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
              />
            </div>

            <div className="teacher-quiz-form-group">
              <label htmlFor="teacher-quiz-class">
                Lớp học <span>*</span>
              </label>

              <select
                id="teacher-quiz-class"
                value={classId}
                onChange={(event) => setClassId(event.target.value)}
                required
              >
                <option value="">-- Chọn lớp học --</option>

                {classes.map((item) => (
                  <option
                    key={item.classId}
                    value={item.classId}
                  >
                    {item.className} ({item.classCode})
                  </option>
                ))}
              </select>

              {classes.length === 0 && (
                <small>
                  Bạn chưa có lớp học. Vui lòng tạo lớp trước khi tạo đề kiểm tra.
                </small>
              )}
            </div>

            <div className="teacher-quiz-form-group">
              <label htmlFor="teacher-quiz-attempts">
                Số lượt thi tối đa
              </label>

              <input
                id="teacher-quiz-attempts"
                type="number"
                min="0"
                step="1"
                value={maxAttempts}
                onChange={(event) =>
                  setMaxAttempts(event.target.value)
                }
              />

              <small>
                Nhập 0 nếu không giới hạn số lượt thi.
              </small>
            </div>

            <div className="teacher-quiz-form-divider" />

            <div className="teacher-quiz-form-heading">
              <h3>Phân bố câu hỏi theo độ khó</h3>
              <p>
                {isEdit
                  ? "Cấu hình số lượng câu hỏi hiện tại của đề."
                  : "Chọn số lượng câu hỏi cho từng mức độ."}
              </p>
            </div>

            <div className="teacher-quiz-difficulty-grid">
              <div className="teacher-quiz-form-group">
                <label htmlFor="teacher-quiz-easy">
                  Dễ
                </label>
                <input
                  id="teacher-quiz-easy"
                  type="number"
                  min="0"
                  step="1"
                  value={easyQuestions}
                  onChange={(event) =>
                    setEasyQuestions(event.target.value)
                  }
                  disabled={isEdit}
                />
              </div>

              <div className="teacher-quiz-form-group">
                <label htmlFor="teacher-quiz-medium">
                  Trung bình
                </label>
                <input
                  id="teacher-quiz-medium"
                  type="number"
                  min="0"
                  step="1"
                  value={mediumQuestions}
                  onChange={(event) =>
                    setMediumQuestions(event.target.value)
                  }
                  disabled={isEdit}
                />
              </div>

              <div className="teacher-quiz-form-group">
                <label htmlFor="teacher-quiz-hard">
                  Khó
                </label>
                <input
                  id="teacher-quiz-hard"
                  type="number"
                  min="0"
                  step="1"
                  value={hardQuestions}
                  onChange={(event) =>
                    setHardQuestions(event.target.value)
                  }
                  disabled={isEdit}
                />
              </div>
            </div>

            <div className="teacher-quiz-total">
              <span>Tổng số câu hỏi</span>
              <strong>
                {isEdit
                  ? oldQuiz?.numOfQuestions ?? totalQuestions
                  : totalQuestions}
              </strong>
            </div>

            <div className="teacher-quiz-publish">
              <div>
                <strong>Trạng thái đề kiểm tra</strong>
                <p>
                  Bật để cho phép đề kiểm tra được hiển thị.
                </p>
              </div>

              <label className="teacher-quiz-switch">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) =>
                    setIsActive(event.target.checked)
                  }
                />
                <span />
              </label>
            </div>

            <div className="teacher-quiz-form-actions">
              <button
                type="button"
                className="teacher-quiz-cancel"
                onClick={() => navigate("/teacherQuizzes")}
              >
                Hủy
              </button>

              <button
                type="submit"
                className="teacher-quiz-save"
                disabled={submitting || classes.length === 0}
              >
                <FaSave />
                {submitting
                  ? "Đang lưu..."
                  : isEdit
                    ? "Lưu thay đổi"
                    : "Tạo đề kiểm tra"}
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TeacherQuizFormPage;
