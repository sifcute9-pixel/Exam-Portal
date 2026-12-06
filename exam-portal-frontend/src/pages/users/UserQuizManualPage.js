
import React, { useEffect, useState } from "react";

import "./UserQuizManualPage.css";

import DashboardLayout from "../../components/DashboardLayout";

import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { Button } from "react-bootstrap";

import { fetchQuizzes } from "../../actions/quizzesActions";

import swal from "sweetalert";
import quizResultServices from "../../services/quizResultServices";

const STUDENT_MENU_ITEMS = [
  { label: "Tổng quan", path: "/studentDashboard", icon: "home" },
  { label: "Lớp học của tôi", path: "/myClasses", icon: "courses" },
  { label: "Bài kiểm tra", path: "/quizzes", icon: "exams" },
  { label: "Kết quả", path: "/quizResults", icon: "results" },
  { label: "Hồ sơ cá nhân", path: "/profile", icon: "profile" },
];

const UserQuizManualPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const urlParams = new URLSearchParams(window.location.search);
  const quizId = urlParams.get("quizId");

  const quizzesReducer = useSelector(
    (state) => state.quizzesReducer
  );

  const [quiz, setQuiz] = useState(
    quizzesReducer.quizzes.find(
      (q) => String(q.quizId) === String(quizId)
    )
  );

  const [remainingAttempts, setRemainingAttempts] = useState(null);

  const token = (() => {
    try {
      return JSON.parse(localStorage.getItem("jwtToken"));
    } catch {
      return localStorage.getItem("jwtToken");
    }
  })();

  // Lấy thông tin đề thi
  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    if (!quiz) {
      fetchQuizzes(dispatch, token).then((data) => {
        if (data.type === "FETCH_QUIZZES_SUCCESS") {
          const foundQuiz = data.payload.find(
            (q) => String(q.quizId) === String(quizId)
          );

          setQuiz(foundQuiz || null);
        }
      });
    }
  }, []);

  // Lấy số lượt thi còn lại
  useEffect(() => {
    const loadAttempts = async () => {
      if (!quiz || !token) return;

      let user;

      try {
        user = JSON.parse(localStorage.getItem("user"));
      } catch {
        user = null;
      }

      if (!user || !user.userId) return;

      const result = await quizResultServices.checkAttempts(
        user.userId,
        quiz.quizId,
        token
      );

      if (!result.error && result.data) {
        setRemainingAttempts(result.data.remainingAttempts);
      }
    };

    loadAttempts();
  }, [quiz]);

  // Bắt đầu làm bài
  const startQuizHandler = async () => {
    if (!quiz) return;

    let user;

    try {
      user = JSON.parse(localStorage.getItem("user"));
    } catch {
      user = null;
    }

    if (!user || !user.userId || !token) {
      swal("Thông báo", "Vui lòng đăng nhập lại.", "warning");
      navigate("/");
      return;
    }

    const result = await quizResultServices.checkAttempts(
      user.userId,
      quiz.quizId,
      token
    );

    if (result.error || !result.data) {
      const errorMessage =
        typeof result.error === "string"
          ? result.error
          : JSON.stringify(result.error);

      swal(
        "Lỗi kiểm tra lượt thi",
        errorMessage || "Không nhận được dữ liệu từ máy chủ.",
        "error"
      );

      return;
    }

    setRemainingAttempts(result.data.remainingAttempts);

    if (!result.data.allowed) {
      swal(
        "Thông báo",
        "Bạn đã hết số lượt thi cho phép.",
        "warning"
      );
      return;
    }

    navigate(
      `/questions/?quizId=${quiz.quizId}&quizTitle=${encodeURIComponent(
        quiz.title
      )}`
    );
  };

  return (
    <DashboardLayout
      role="Sinh viên"
      title="Thông tin bài kiểm tra"
      subtitle="Kiểm tra thông tin và số lượt thi trước khi bắt đầu."
      menuItems={STUDENT_MENU_ITEMS}
    >
      {!quiz ? (
        <div className="quiz-manual__loading">
          Đang tải thông tin bài kiểm tra...
        </div>
      ) : (
        <div className="quiz-manual">
          {/* THÔNG TIN ĐỀ THI */}
          <section className="quiz-manual__welcome">
            <div>
              <span className="quiz-manual__eyebrow">
                EXAM INFORMATION
              </span>

              <h2>{quiz.title}</h2>

              <p>
                {quiz.description || "Chưa có mô tả cho bài kiểm tra này."}
              </p>
            </div>
          </section>

          {/* THÔNG TIN BÀI THI */}
          <section className="quiz-manual__section">
            <div className="quiz-manual__section-heading">
              <h3>Thông tin bài thi</h3>
              <p>Vui lòng kiểm tra các thông tin dưới đây trước khi làm bài.</p>
            </div>

            <div className="quiz-manual__info-grid">
              <div className="quiz-manual__info-card">
                <span>Số lượng câu hỏi</span>
                <strong>{quiz.numOfQuestions}</strong>
                <small>Câu hỏi</small>
              </div>

              <div className="quiz-manual__info-card">
                <span>Thời gian làm bài</span>
                <strong>{quiz.numOfQuestions * 2}</strong>
                <small>Phút</small>
              </div>

              <div className="quiz-manual__info-card">
                <span>Số lượt thi tối đa</span>
                <strong>
                  {quiz.maxAttempts > 0
                    ? quiz.maxAttempts
                    : "∞"}
                </strong>
                <small>
                  {quiz.maxAttempts > 0
                    ? "Lượt thi"
                    : "Không giới hạn"}
                </small>
              </div>

              <div className="quiz-manual__info-card">
                <span>Lượt thi còn lại</span>
                <strong>
                  {remainingAttempts === -1
                    ? "∞"
                    : remainingAttempts !== null
                      ? remainingAttempts
                      : "..."}
                </strong>
                <small>
                  {remainingAttempts === -1
                    ? "Không giới hạn"
                    : "Lượt thi"}
                </small>
              </div>
            </div>

            <div className="quiz-manual__note">
              <strong>Lưu ý:</strong>
              <p>
                Điểm bài thi được làm tròn đến 2 chữ số thập phân.
                Hãy kiểm tra kỹ thông tin trước khi bắt đầu.
              </p>
            </div>
          </section>

          {/* BẮT ĐẦU */}
          <section className="quiz-manual__start">
            <div>
              <h3>Bạn đã sẵn sàng?</h3>
              <p>Nhấn nút bên dưới để bắt đầu làm bài kiểm tra.</p>
            </div>

            <Button
              className="quiz-manual__start-button"
              onClick={startQuizHandler}
              variant="primary"
            >
              Bắt đầu làm bài
            </Button>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
};

export default UserQuizManualPage;
