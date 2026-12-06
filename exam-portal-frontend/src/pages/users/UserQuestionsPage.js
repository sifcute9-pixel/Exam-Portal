
import React, {
  useEffect,
  useState,
  useRef,
} from "react";

import "./UserQuestionsPage.css";
import axios from "axios";

import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Button } from "react-bootstrap";

import Question from "../../components/Question";
import Loader from "../../components/Loader";

import swal from "sweetalert";

import {
  fetchRandomQuestionsByQuiz,
} from "../../actions/questionsActions";

import {
  submitQuiz,
} from "../../actions/quizResultActions";

import * as quizResultConstants from "../../constants/quizResultConstants";

const UserQuestionsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const urlParams = new URLSearchParams(window.location.search);

  const quizId = urlParams.get("quizId");
  const quizTitle = urlParams.get("quizTitle");

  const token = JSON.parse(localStorage.getItem("jwtToken"));
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?.userId;

  const attemptKey = `quizAttempt_${userId}_${quizId}`;

  const [questions, setQuestions] = useState([]);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("answers") || "{}");
    } catch {
      return {};
    }
  });
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSubmittingRef = useRef(false);
  const intervalRef = useRef(null);

  const shuffleArray = (array) => {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  };

  // ====================================
  // LOAD QUESTIONS
  // ====================================

  useEffect(() => {
    let cancelled = false;

    const loadQuestions = async () => {
      try {
        if (!token || !userId || !quizId) {
          navigate("/");
          return;
        }

        // Lấy thông tin quiz và số câu hỏi được cấu hình
        const quizResponse = await axios.get(`/api/quiz/${quizId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (cancelled) return;

        const expectedQuestionCount = Number(
          quizResponse.data?.numOfQuestions
        );

        // Khôi phục bài thi đã lưu
        const savedAttempt = localStorage.getItem(attemptKey);

        if (savedAttempt) {
          try {
            const attempt = JSON.parse(savedAttempt);

            if (
              Array.isArray(attempt.questions) &&
              attempt.questions.length > 0 &&
              typeof attempt.expiresAt === "number" &&
              (
                expectedQuestionCount <= 0 ||
                attempt.questions.length === expectedQuestionCount
              )
            ) {
              if (cancelled) return;

              setQuestions(attempt.questions);

              const remaining = Math.max(
                0,
                Math.ceil((attempt.expiresAt - Date.now()) / 1000)
              );

              setTimeRemaining(remaining);

              try {
                setAnswers(
                  JSON.parse(localStorage.getItem("answers") || "{}")
                );
              } catch {
                setAnswers({});
              }

              setLoading(false);
              return;
            }
          } catch {
            // Dữ liệu bài thi đã lưu không hợp lệ
          }

          // Xóa bài thi cũ nếu số câu không còn khớp cấu hình
          localStorage.removeItem(attemptKey);
          localStorage.removeItem("answers");
        }

        // Lấy câu hỏi mới bằng API random
        const response = await fetchRandomQuestionsByQuiz(
          dispatch,
          quizId,
          token
        );

        if (cancelled) return;

        if (
          response.type !== "FETCH_QUESTIONS_SUCCESS" ||
          !Array.isArray(response.payload) ||
          response.payload.length === 0
        ) {
          swal(
            "Không thể tải đề thi",
            typeof response.payload === "string"
              ? response.payload
              : "Đề thi chưa có câu hỏi hoặc không đủ câu hỏi theo cấu hình.",
            "error"
          );

          navigate("/quizzes");
          return;
        }

        const shuffledQuestions = shuffleArray(
          response.payload.map((question) => ({
            ...question,
            shuffledOptionKeys: shuffleArray([
              "option1",
              "option2",
              "option3",
              "option4",
            ]),
          }))
        );

        // Mỗi câu có 1 phút
        const duration = shuffledQuestions.length * 60;
        const expiresAt = Date.now() + duration * 1000;

        localStorage.setItem(
          attemptKey,
          JSON.stringify({
            questions: shuffledQuestions,
            expiresAt,
          })
        );

        localStorage.removeItem("answers");
        setAnswers({});
        setQuestions(shuffledQuestions);
        setTimeRemaining(duration);
        setLoading(false);

      } catch (error) {
        if (cancelled) return;

        const status = error.response?.status;

        if (
          status === 401 ||
          status === 403 ||
          status === 404
        ) {
          localStorage.removeItem(attemptKey);
          localStorage.removeItem("answers");

          const message =
            typeof error.response?.data === "string"
              ? error.response.data
              : "Bạn không có quyền truy cập bài kiểm tra này.";

          swal(
            "Không thể truy cập đề thi",
            message,
            "error"
          ).then(() => {
            navigate("/quizzes");
          });

          return;
        }

        swal(
          "Lỗi",
          "Không thể tải hoặc xác thực đề thi. Vui lòng kiểm tra kết nối.",
          "error"
        );

        navigate("/quizzes");
      }
    };

    loadQuestions();

    return () => {
      cancelled = true;
    };
  }, [
    dispatch,
    quizId,
    token,
    userId,
    navigate,
    attemptKey,
  ]);

  // ====================================
  // UPDATE ANSWER
  // ====================================

  const handleAnswerChange = (questionId, answer) => {
    setAnswers((previousAnswers) => {
      const updatedAnswers = {
        ...previousAnswers,
        [questionId]: answer,
      };

      localStorage.setItem(
        "answers",
        JSON.stringify(updatedAnswers)
      );

      return updatedAnswers;
    });
  };

  // ====================================
  // SUBMIT QUIZ
  // ====================================

  const submitQuizHandler = async (isTimesUp = false) => {
    if (isSubmittingRef.current) return;

    let savedAnswers = {};

    try {
      savedAnswers = JSON.parse(
        localStorage.getItem("answers") || "{}"
      );
    } catch {
      savedAnswers = {};
    }

    const performSubmit = async () => {
      if (isSubmittingRef.current) return;

      isSubmittingRef.current = true;
      setIsSubmitting(true);

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      try {
        const savedAttempt = localStorage.getItem(attemptKey);

        let remainingTimeSeconds = 0;

        if (savedAttempt) {
          const attempt = JSON.parse(savedAttempt);

          remainingTimeSeconds = Math.max(
            0,
            Math.ceil((attempt.expiresAt - Date.now()) / 1000)
          );
        }

        const totalTimeSeconds = questions.length * 60;

        const submission = {
          questionIds: questions.map(
            (question) => question.quesId
          ),
          answers: savedAnswers,
          remainingTimeSeconds,
          totalTimeSeconds,
        };

        const result = await submitQuiz(
          dispatch,
          userId,
          quizId,
          submission,
          token
        );

        if (
          result.type ===
          quizResultConstants.ADD_QUIZ_RESULT_SUCCESS
        ) {
          const score = result.payload.totalObtainedMarks;

          localStorage.removeItem("answers");
          localStorage.removeItem(attemptKey);

          swal(
            "Nộp bài thành công!",
            `Bạn đạt ${score}/10 điểm trong bài thi ${quizTitle}.`,
            "success"
          );

          navigate("/quizReview", {
            state: {
              questions,
              answers: savedAnswers,
              quizTitle,
              totalObtainedMarks: score,
            },
          });

        } else {
          isSubmittingRef.current = false;
          setIsSubmitting(false);

          swal(
            "Không thể nộp bài",
            typeof result.payload === "string"
              ? result.payload
              : "Đã xảy ra lỗi khi chấm bài.",
            "error"
          );
        }

      } catch (error) {
        isSubmittingRef.current = false;
        setIsSubmitting(false);

        swal(
          "Lỗi nộp bài",
          "Không thể gửi bài thi. Vui lòng kiểm tra kết nối.",
          "error"
        );
      }
    };

    if (isTimesUp) {
      await performSubmit();
      return;
    }

    swal({
      title: "Xác nhận nộp bài?",
      text: "Sau khi nộp bài, bạn không thể thay đổi câu trả lời.",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    }).then((confirmed) => {
      if (confirmed) {
        performSubmit();
      }
    });
  };

  // ====================================
  // COUNTDOWN TIMER
  // ====================================

  useEffect(() => {
    if (questions.length === 0 || loading) return;

    const updateTimer = () => {
      const savedAttempt = localStorage.getItem(attemptKey);

      if (!savedAttempt) return;

      try {
        const attempt = JSON.parse(savedAttempt);

        const remaining = Math.max(
          0,
          Math.ceil((attempt.expiresAt - Date.now()) / 1000)
        );

        setTimeRemaining(remaining);

        if (remaining <= 0) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }

          submitQuizHandler(true);
        }
      } catch (error) {
        console.error("Không thể đọc thời gian thi:", error);
      }
    };

    updateTimer();

    intervalRef.current = setInterval(updateTimer, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [questions.length, loading]);

  useEffect(() => {
    if (!token) {
      navigate("/");
    }
  }, [token, navigate]);

  // ====================================
  // NAVIGATE TO QUESTION
  // ====================================

  const goToQuestion = (index) => {
    setCurrentQuestion(index);

    const question = questions[index];

    if (!question) return;

    const element = document.getElementById(
      `exam-question-${question.quesId}`
    );

    element?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // ====================================
  // FORMAT TIME
  // ====================================

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remainingSeconds).padStart(2, "0")
    );
  };

  // ====================================
  // ANSWER STATISTICS
  // ====================================

  const answeredCount = questions.filter(
    (question) => answers[question.quesId]
  ).length;

  const unansweredCount = questions.length - answeredCount;

  // ====================================
  // RENDER
  // ====================================

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="exam-page">

      {/* HEADER */}
      <header className="exam-header">
        <div className="exam-header__title">
          <span className="exam-header__label">
            EXAM PORTAL
          </span>

          <h2>{quizTitle || "Bài kiểm tra"}</h2>

          <p>
            {questions.length} câu hỏi
            <span> • </span>
            Đã trả lời {answeredCount}/{questions.length}
          </p>
        </div>

        <div className="exam-header__actions">
          <div
            className={`exam-timer ${
              timeRemaining <= 60 ? "exam-timer--warning" : ""
            }`}
          >
            <span className="exam-timer__label">
              Thời gian còn lại
            </span>

            <strong>{formatTime(timeRemaining)}</strong>
          </div>

          <Button
            className="exam-submit-button"
            disabled={isSubmitting}
            onClick={() => submitQuizHandler(false)}
          >
            {isSubmitting ? "Đang nộp..." : "Nộp bài"}
          </Button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="exam-main">

        <section className="exam-question-list">

          <div className="exam-section-heading">
            <div>
              <h3>Nội dung bài thi</h3>
              <p>Đọc kỹ câu hỏi và chọn đáp án phù hợp.</p>
            </div>

            <span className="exam-progress">
              {answeredCount}/{questions.length} câu
            </span>
          </div>

          {questions.map((question, index) => (
            <div
              key={question.quesId}
              id={`exam-question-${question.quesId}`}
              className="exam-question-card"
              onClick={() => setCurrentQuestion(index)}
            >
              <Question
                number={index + 1}
                question={question}
                selectedAnswer={answers[question.quesId] || ""}
                onAnswerChange={handleAnswerChange}
              />
            </div>
          ))}

          <div className="exam-bottom-submit">
            <p>
              Bạn đã trả lời {answeredCount}/{questions.length} câu hỏi.
            </p>

            <Button
              className="exam-submit-button"
              disabled={isSubmitting}
              onClick={() => submitQuizHandler(false)}
            >
              {isSubmitting ? "Đang nộp bài..." : "Nộp bài kiểm tra"}
            </Button>
          </div>

        </section>

        {/* QUESTION NAVIGATION */}
        <aside className="exam-navigation">

          <div className="exam-navigation__header">
            <h3>Lưới câu hỏi</h3>
            <span>{questions.length} câu</span>
          </div>

          <div className="exam-navigation__grid">
            {questions.map((question, index) => {
              const isAnswered = Boolean(
                answers[question.quesId]
              );

              const isCurrent = currentQuestion === index;

              return (
                <button
                  type="button"
                  key={question.quesId}
                  className={[
                    "exam-question-number",
                    isAnswered ? "answered" : "unanswered",
                    isCurrent ? "current" : "",
                  ].join(" ")}
                  onClick={() => goToQuestion(index)}
                  title={`Câu ${index + 1}${
                    isAnswered ? " - Đã trả lời" : " - Chưa trả lời"
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>

          <div className="exam-navigation__legend">
            <div>
              <span className="legend-dot legend-dot--answered" />
              Đã trả lời
            </div>

            <div>
              <span className="legend-dot legend-dot--unanswered" />
              Chưa trả lời
            </div>

            <div>
              <span className="legend-dot legend-dot--current" />
              Đang xem
            </div>
          </div>

          <div className="exam-navigation__summary">
            <div>
              <span>Đã trả lời</span>
              <strong>{answeredCount}</strong>
            </div>

            <div>
              <span>Chưa trả lời</span>
              <strong>{unansweredCount}</strong>
            </div>
          </div>

          <Button
            className="exam-navigation__submit"
            disabled={isSubmitting}
            onClick={() => submitQuizHandler(false)}
          >
            Nộp bài
          </Button>

        </aside>

      </main>
    </div>
  );
};

export default UserQuestionsPage;
