
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  FaClipboardList,
  FaPlus,
  FaSearch,
  FaQuestionCircle,
  FaEdit,
  FaTrash,
  FaBookOpen,
  FaUser,
} from "react-icons/fa";
import swal from "sweetalert";

import DashboardLayout from "../../../components/DashboardLayout";
import Loader from "../../../components/Loader";
import { deleteQuiz, fetchQuizzes } from "../../../actions/quizzesActions";
import * as quizzesConstants from "../../../constants/quizzesConstants";

import "./AdminQuizzesPage.css";

const AdminQuizzesPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const quizzesReducer = useSelector((state) => state.quizzesReducer);

  const [quizzes, setQuizzes] = useState(
    Array.isArray(quizzesReducer?.quizzes)
      ? quizzesReducer.quizzes
      : []
  );
  const [loading, setLoading] = useState(true);
  const [searchValue, setSearchValue] = useState("");

  const menuItems = [
    { label: "Tổng quan", path: "/adminDashboard", icon: "home" },
    { label: "Đề kiểm tra", path: "/adminQuizzes", icon: "exams" },
    { label: "Câu hỏi", path: "/adminQuestions", icon: "results" },
    { label: "Kết quả", path: "/adminallResult", icon: "users" },
    { label: "Tài khoản", path: "/adminUsers", icon: "users" },
    { label: "Hồ sơ cá nhân", path: "/adminProfile", icon: "profile" },
  ];

  useEffect(() => {
    const token = JSON.parse(
      localStorage.getItem("jwtToken") || "null"
    );

    if (!token) {
      navigate("/");
      return;
    }

    fetchQuizzes(dispatch, token)
      .then((data) => {
        if (
          data?.type === quizzesConstants.FETCH_QUIZZES_SUCCESS &&
          Array.isArray(data.payload)
        ) {
          setQuizzes(data.payload);
        }
      })
      .finally(() => setLoading(false));
  }, [dispatch, navigate]);

  const getCreatorName = (quiz) => {
    const creator =
      quiz.createdBy ||
      quiz.createdByUser ||
      quiz.creator ||
      quiz.created_by_user;

    if (typeof creator === "string") {
      return creator;
    }

    if (creator && typeof creator === "object") {
      const fullName = [
        creator.firstName,
        creator.lastName,
      ]
        .filter(Boolean)
        .join(" ");

      return (
        fullName ||
        creator.username ||
        creator.name ||
        creator.email ||
        "Chưa có thông tin"
      );
    }

    return (
      quiz.createdByName ||
      quiz.creatorName ||
      quiz.created_by_name ||
      "Chưa có thông tin"
    );
  };

  const filteredQuizzes = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();

    if (!keyword) return quizzes;

    return quizzes.filter((quiz) => {
      const title = quiz.title || "";
      const description = quiz.description || "";
      const creator = getCreatorName(quiz);

      return (
        title.toLowerCase().includes(keyword) ||
        description.toLowerCase().includes(keyword) ||
        creator.toLowerCase().includes(keyword)
      );
    });
  }, [quizzes, searchValue]);

  const addNewQuizHandler = () => {
    navigate("/adminAddQuiz");
  };

  const updateQuizHandler = (quizId) => {
    navigate(`/adminUpdateQuiz/${quizId}`);
  };

  const questionsHandler = (quizTitle, quizId) => {
    navigate(
      `/adminQuestions/?quizId=${quizId}&quizTitle=${encodeURIComponent(
        quizTitle || ""
      )}`
    );
  };

  const deleteQuizHandler = (quiz) => {
    const token = JSON.parse(
      localStorage.getItem("jwtToken") || "null"
    );

    swal({
      title: "Xóa đề kiểm tra?",
      text: `Bạn có chắc chắn muốn xóa "${quiz.title}" không?`,
      icon: "warning",
      buttons: ["Hủy", "Xóa"],
      dangerMode: true,
    }).then((willDelete) => {
      if (!willDelete) return;

      deleteQuiz(dispatch, quiz.quizId, token).then((data) => {
        if (data?.type === quizzesConstants.DELETE_QUIZ_SUCCESS) {
          setQuizzes((current) =>
            current.filter((item) => item.quizId !== quiz.quizId)
          );

          swal("Đã xóa!", "Đề kiểm tra đã được xóa.", "success");
        } else {
          swal("Không thể xóa!", "Vui lòng thử lại.", "error");
        }
      });
    });
  };

  return (
    <DashboardLayout
      role="Quản trị viên"
      title="Đề kiểm tra"
      subtitle="Quản lý, cập nhật và theo dõi các đề kiểm tra trong hệ thống."
      menuItems={menuItems}
    >
      <div className="admin-quizzes-page">
        <section className="admin-quizzes-overview">
          <div className="admin-quizzes-overview-icon">
            <FaClipboardList />
          </div>

          <div className="admin-quizzes-overview-content">
            <span>Tổng số đề kiểm tra</span>
            <strong>{quizzes.length}</strong>
            <p>Danh sách đề kiểm tra hiện có trong hệ thống</p>
          </div>

          <div className="admin-quizzes-overview-decoration">
            <FaBookOpen />
          </div>
        </section>

        <section className="admin-quizzes-toolbar">
          <div className="admin-quizzes-section-title">
            <h2>Danh sách đề kiểm tra</h2>
            <p>Quản lý các đề kiểm tra đã được tạo</p>
          </div>

          <div className="admin-quizzes-toolbar-actions">
            <div className="admin-quizzes-search">
              <FaSearch />
              <input
                type="text"
                placeholder="Tìm kiếm đề kiểm tra..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="admin-quizzes-add-button"
              onClick={addNewQuizHandler}
            >
              <FaPlus />
              <span>Thêm đề kiểm tra</span>
            </button>
          </div>
        </section>

        {loading ? (
          <div className="admin-quizzes-loading">
            <Loader />
          </div>
        ) : filteredQuizzes.length === 0 ? (
          <div className="admin-quizzes-empty">
            <div className="admin-quizzes-empty-icon">
              <FaClipboardList />
            </div>

            <h3>
              {quizzes.length === 0
                ? "Chưa có đề kiểm tra"
                : "Không tìm thấy đề kiểm tra"}
            </h3>

            <p>
              {quizzes.length === 0
                ? "Hãy tạo đề kiểm tra đầu tiên."
                : "Thử tìm kiếm bằng từ khóa khác."}
            </p>
          </div>
        ) : (
          <div className="admin-quizzes-grid">
            {filteredQuizzes.map((quiz) => (
              <article className="admin-quiz-card" key={quiz.quizId}>
                <div className="admin-quiz-card-top">
                  <div className="admin-quiz-card-icon">
                    <FaClipboardList />
                  </div>

                  <span className="admin-quiz-card-id">
                    #{quiz.quizId}
                  </span>
                </div>

                <div className="admin-quiz-card-body">
                  <h3 title={quiz.title}>
                    {quiz.title || "Chưa có tiêu đề"}
                  </h3>

                  <p className="admin-quiz-class">
                    {quiz.classRoom?.className || "Chưa phân lớp"}
                  </p>

                  <p className="admin-quiz-description">
                    {quiz.description || "Chưa có mô tả"}
                  </p>

                  <div className="admin-quiz-creator">
                    <FaUser />
                    <span>
                      Người tạo: {getCreatorName(quiz)}
                    </span>
                  </div>

                  <div className="admin-quiz-information">
                    <div className="admin-quiz-info-item">
                      <FaQuestionCircle />
                      <span>
                        {quiz.numOfQuestions || 0} câu hỏi
                      </span>
                    </div>
                  </div>
                </div>

                <div className="admin-quiz-card-actions">
                  <button
                    type="button"
                    className="admin-quiz-action-questions"
                    onClick={() =>
                      questionsHandler(quiz.title, quiz.quizId)
                    }
                  >
                    <FaQuestionCircle />
                    <span>Câu hỏi</span>
                  </button>

                  <button
                    type="button"
                    className="admin-quiz-action-edit"
                    onClick={() => updateQuizHandler(quiz.quizId)}
                  >
                    <FaEdit />
                    <span>Sửa</span>
                  </button>

                  <button
                    type="button"
                    className="admin-quiz-action-delete"
                    onClick={() => deleteQuizHandler(quiz)}
                  >
                    <FaTrash />
                    <span>Xóa</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && filteredQuizzes.length > 0 && (
          <div className="admin-quizzes-result-count">
            Hiển thị {filteredQuizzes.length} / {quizzes.length} đề kiểm tra
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminQuizzesPage;
