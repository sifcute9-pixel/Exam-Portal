
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { Table, Form, Button, Alert } from "react-bootstrap";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./UserQuizResultPage.css";

import { fetchQuizResult } from "../../actions/quizResultActions";
import * as quizResultConstants from "../../constants/quizResultConstants";

import Message from "../../components/Message";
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

// Chuyển số giây thành phút:giây
const formatTime = (seconds) => {
  if (
    seconds === null ||
    seconds === undefined ||
    !Number.isFinite(Number(seconds))
  ) {
    return "Chưa có dữ liệu";
  }

  const totalSeconds = Math.max(0, Number(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = Math.floor(totalSeconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
};

const formatScore = (score) => {
  if (score === null || score === undefined || score === "") {
    return "—";
  }

  const number = Number(score);

  return Number.isFinite(number) ? number.toFixed(2) : "—";
};

const UserQuizResultPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [quizResults, setQuizResults] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);

  const [quizSearch, setQuizSearch] = useState("");
  const [classSearch, setClassSearch] = useState("");
  const [error, setError] = useState("");

  const token = getStoredValue("jwtToken");
  const user = getStoredValue("user");
  const userId = user?.userId;

  useEffect(() => {
    if (!token || !userId) {
      navigate("/");
      return;
    }

    fetchQuizResult(dispatch, userId, token)
      .then((data) => {
        if (
          data?.type ===
          quizResultConstants.FETCH_QUIZ_RESULT_SUCCESS
        ) {
          const payload = Array.isArray(data.payload)
            ? data.payload
            : data.payload?.value || [];

          setQuizResults(payload);
        } else {
          setQuizResults([]);
        }
      })
      .catch(() => {
        setQuizResults([]);
        setError("Không thể tải danh sách kết quả thi.");
      });
  }, [dispatch, navigate, token, userId]);

  const filteredResults = useMemo(() => {
    if (!quizResults) return [];

    return quizResults.filter((result) => {
      const quizTitle = (
        result.quiz?.title || ""
      ).toLowerCase();

      const className = (
        result.quiz?.classRoom?.className || ""
      ).toLowerCase();

      return (
        quizTitle.includes(quizSearch.trim().toLowerCase()) &&
        className.includes(classSearch.trim().toLowerCase())
      );
    });
  }, [quizResults, quizSearch, classSearch]);

  const handleBack = () => {
    setSelectedResult(null);
  };

  return (
    <DashboardLayout
      role="Sinh viên"
      title="Kết quả thi của tôi"
      subtitle="Theo dõi điểm số và thông tin các lượt thi của bạn."
      menuItems={STUDENT_MENU_ITEMS}
    >
      <div className="userQuizResult">
        {error && (
          <Alert
            variant="danger"
            dismissible
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {selectedResult ? (
          <div className="userQuizResult__detail">
            <div className="userQuizResult__detail-header">
              <div>
                <h2>Chi tiết lượt thi</h2>
                <p>
                  Thông tin kết quả của lượt thi #
                  {selectedResult.quizResId}
                </p>
              </div>

              <Button
                variant="outline-secondary"
                onClick={handleBack}
                className="userQuizResult__back-button"
              >
                ← Quay lại danh sách
              </Button>
            </div>

            <div className="userQuizResult__detail-card">
              <div className="userQuizResult__detail-section">
                <h3>Thông tin đề thi</h3>

                <div className="userQuizResult__detail-grid">
                  <div>
                    <span>Mã đề thi</span>
                    <strong>
                      {selectedResult.quiz?.quizId ?? "—"}
                    </strong>
                  </div>

                  <div>
                    <span>Tên đề thi</span>
                    <strong>
                      {selectedResult.quiz?.title || "Chưa có tên đề thi"}
                    </strong>
                  </div>

                  <div>
                    <span>Lớp học</span>
                    <strong>
                      {selectedResult.quiz?.classRoom?.className ||
                        "Chưa phân lớp"}
                    </strong>
                  </div>

                  <div>
                    <span>Số lượng câu hỏi</span>
                    <strong>
                      {selectedResult.quiz?.numOfQuestions ?? "—"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="userQuizResult__detail-section">
                <h3>Kết quả làm bài</h3>

                <div className="userQuizResult__detail-grid">
                  <div>
                    <span>Điểm đạt được</span>
                    <strong className="userQuizResult__detail-score">
                      {formatScore(selectedResult.totalObtainedMarks)}
                    </strong>
                  </div>

                  <div>
                    <span>Thời gian còn lại</span>
                    <strong>
                      {formatTime(selectedResult.remainingTimeSeconds)}
                    </strong>
                  </div>

                  <div>
                    <span>Tổng thời gian</span>
                    <strong>
                      {formatTime(selectedResult.totalTimeSeconds)}
                    </strong>
                  </div>

                  <div>
                    <span>Ngày thi</span>
                    <strong>
                      {selectedResult.attemptDatetime || "—"}
                    </strong>
                  </div>

                  <div>
                    <span>Mã lượt thi</span>
                    <strong>
                      #{selectedResult.quizResId}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="userQuizResult__detail-note">
                Thông tin chi tiết được hiển thị theo dữ liệu kết quả
                hiện có của hệ thống.
              </div>

              <div className="userQuizResult__detail-actions">
                <Button
                  variant="outline-secondary"
                  onClick={handleBack}
                >
                  Quay lại danh sách
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="userQuizResult__header">
              <div>
                <h2>Danh sách kết quả</h2>
                <p>
                  Chọn một lượt thi để xem thông tin kết quả chi tiết.
                </p>
              </div>

              <div className="userQuizResult__count">
                {quizResults === null
                  ? "Đang tải..."
                  : `${filteredResults.length}/${quizResults.length} kết quả`}
              </div>
            </div>

            <div className="userQuizResult__filters">
              <Form.Group>
                <Form.Label>Tìm theo tên đề thi</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Nhập tên đề thi..."
                  value={quizSearch}
                  onChange={(e) => setQuizSearch(e.target.value)}
                />
              </Form.Group>

              <Form.Group>
                <Form.Label>Tìm theo lớp học</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Nhập tên lớp..."
                  value={classSearch}
                  onChange={(e) => setClassSearch(e.target.value)}
                />
              </Form.Group>
            </div>

            {quizResults === null ? (
              <div className="userQuizResult__loading">
                <Loader />
              </div>
            ) : filteredResults.length > 0 ? (
              <div className="userQuizResult__table-wrapper">
                <Table
                  bordered
                  responsive
                  hover
                  className="userQuizResult__table"
                >
                  <thead>
                    <tr>
                      <th>Mã đề</th>
                      <th>Tên đề thi</th>
                      <th>Lớp học</th>
                      <th>Điểm đạt được</th>
                      <th>Thời gian hoàn thành</th>
                      <th>Ngày thi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredResults.map((result) => (
                      <tr
                        key={result.quizResId}
                        className="userQuizResult__clickable-row"
                        onClick={() =>
  navigate("/quizReview", {
    state: {
      quizResId: result.quizResId,
      quizTitle: result.quiz?.title || "Bài kiểm tra",
      result,
    },
  })
}
                        title="Nhấn để xem chi tiết lượt thi"
                      >
                        <td>{result.quiz?.quizId ?? "—"}</td>

                        <td className="userQuizResult__quiz-title">
                          {result.quiz?.title || "Chưa có tên đề thi"}
                        </td>

                        <td>
                          {result.quiz?.classRoom?.className ||
                            "Chưa phân lớp"}
                        </td>

                        <td>
                          <strong className="userQuizResult__score">
                            {formatScore(result.totalObtainedMarks)}
                          </strong>
                        </td>

                        <td>
                          {result.remainingTimeSeconds != null &&
                          result.totalTimeSeconds != null
                            ? `${formatTime(
                                result.remainingTimeSeconds
                              )} / ${formatTime(result.totalTimeSeconds)}`
                            : "Chưa có dữ liệu"}
                        </td>

                        <td>{result.attemptDatetime || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            ) : (
              <div className="userQuizResult__empty">
                {quizResults.length === 0 ? (
                  <Message>
                    Bạn chưa có kết quả thi nào.
                    Hãy thử làm một{" "}
                    <Link to="/quizzes">bài thi</Link>.
                  </Message>
                ) : (
                  <Message>
                    Không tìm thấy kết quả phù hợp với từ khóa tìm kiếm.
                  </Message>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default UserQuizResultPage;
