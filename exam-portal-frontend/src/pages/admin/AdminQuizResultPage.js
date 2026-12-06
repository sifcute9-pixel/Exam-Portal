import React, { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Table, Button, Form, Alert, Spinner } from "react-bootstrap";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./AdminQuizResultPage.css";
import "./AdminQuizResultDetails.css";

import { fetchQuizResult } from "../../actions/quizResultActions";
import * as quizResultConstants from "../../constants/quizResultConstants";

import Message from "../../components/Message";
import Loader from "../../components/Loader";

const menuItems = [
  { label: "Tổng quan", path: "/adminDashboard", icon: "home" },
  { label: "Đề kiểm tra", path: "/adminQuizzes", icon: "exams" },
  { label: "Câu hỏi", path: "/adminQuestions", icon: "results" },
  { label: "Kết quả", path: "/adminallResult", icon: "users" },
  { label: "Tài khoản", path: "/adminUsers", icon: "users" },
  { label: "Hồ sơ cá nhân", path: "/adminProfile", icon: "profile" },
];

const getStoredValue = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return localStorage.getItem(key);
  }
};

const formatTime = (seconds) => {
  if (seconds === null || seconds === undefined || Number.isNaN(Number(seconds))) {
    return "Chưa có dữ liệu";
  }

  const total = Math.max(0, Number(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainingSeconds = total % 60;

  if (hours > 0) {
    return `${hours} giờ ${minutes} phút ${remainingSeconds} giây`;
  }

  if (minutes > 0) {
    return `${minutes} phút ${remainingSeconds} giây`;
  }

  return `${remainingSeconds} giây`;
};

const API_URL = "http://localhost:8081/api/quizResult";

const OPTION_KEYS = ["option1", "option2", "option3", "option4"];
const OPTION_LETTERS = ["A", "B", "C", "D"];

const normalize = (value) =>
  value === null || value === undefined
    ? ""
    : String(value).trim().toLowerCase();

// Xác định đáp án đang xét có phải đáp án đã chọn / đáp án đúng hay không.
// Dữ liệu có thể lưu dạng "option1" hoặc dạng nội dung đáp án.
const matchesAnswer = (item, optionKey, code, text) => {
  if (normalize(code) === "" && normalize(text) === "") return false;

  if (normalize(code) === optionKey) return true;

  return (
    normalize(text) !== "" &&
    normalize(text) === normalize(item[optionKey])
  );
};

const difficultyLabel = (value) => {
  switch (normalize(value)) {
    case "easy":
      return "Dễ";
    case "medium":
      return "Trung bình";
    case "hard":
      return "Khó";
    default:
      return value || "";
  }
};

const formatScore = (score) => {
  if (score === null || score === undefined) return "—";
  return Number(score).toFixed(2);
};

const AdminQuizResultPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [quizResults, setQuizResults] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);

  const [classSearch, setClassSearch] = useState("");
  const [quizSearch, setQuizSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  const [loadingDelete, setLoadingDelete] = useState(false);
  const [error, setError] = useState("");

  const [details, setDetails] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const token = getStoredValue("jwtToken");
  const user = getStoredValue("user");

  useEffect(() => {
    if (!token || !user) {
      navigate("/");
      return;
    }

    fetchQuizResult(dispatch, null, token).then((data) => {
      if (
        data?.type === quizResultConstants.FETCH_QUIZ_RESULT_SUCCESS
      ) {
        const payload = data.payload;
        const results = Array.isArray(payload)
          ? payload
          : payload?.value || [];

        setQuizResults(results);
      } else {
        setQuizResults([]);
      }
    }).catch(() => {
      setQuizResults([]);
      setError("Không thể tải danh sách kết quả thi.");
    });
  }, [dispatch, navigate, token, user]);

  // Tải danh sách câu hỏi đã làm mỗi khi admin chọn một lượt thi
  useEffect(() => {
    if (!selectedResult) {
      setDetails([]);
      setDetailsError("");
      return undefined;
    }

    let cancelled = false;

    const loadDetails = async () => {
      setLoadingDetails(true);
      setDetailsError("");
      setDetails([]);

      try {
        const response = await fetch(
          `${API_URL}/${selectedResult.quizResId}/details`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          const message = await response.text();
          throw new Error(
            message || "Không thể tải chi tiết các câu hỏi."
          );
        }

        const data = await response.json();

        if (!cancelled) {
          setDetails(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setDetailsError(
            err.message || "Không thể tải chi tiết các câu hỏi."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingDetails(false);
        }
      }
    };

    loadDetails();

    return () => {
      cancelled = true;
    };
  }, [selectedResult, token]);

  const detailStats = useMemo(() => {
    const correct = details.filter((item) => item.correct === true).length;
    const answered = details.filter(
      (item) => normalize(item.selectedAnswer) !== "" ||
        normalize(item.selectedAnswerText) !== ""
    ).length;

    return {
      total: details.length,
      correct,
      wrong: answered - correct,
      unanswered: details.length - answered,
    };
  }, [details]);

  const filteredResults = useMemo(() => {
    if (!quizResults) return [];

    return quizResults.filter((result) => {
      const className = (result.className || "").toLowerCase();
      const quizTitle = (result.quizTitle || "").toLowerCase();
      const studentName = (result.studentName || "").toLowerCase();

      return (
        className.includes(classSearch.trim().toLowerCase()) &&
        quizTitle.includes(quizSearch.trim().toLowerCase()) &&
        studentName.includes(studentSearch.trim().toLowerCase())
      );
    });
  }, [quizResults, classSearch, quizSearch, studentSearch]);

  const handleDeleteResult = async () => {
    if (!selectedResult) return;

    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa lượt thi #${selectedResult.quizResId} của ${selectedResult.studentName}?`
    );

    if (!confirmed) return;

    setLoadingDelete(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/${selectedResult.quizResId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Không thể xóa lượt thi.");
      }

      setQuizResults((previous) =>
        previous.filter(
          (item) => item.quizResId !== selectedResult.quizResId
        )
      );

      setSelectedResult(null);
    } catch (err) {
      setError(err.message || "Có lỗi xảy ra khi xóa lượt thi.");
    } finally {
      setLoadingDelete(false);
    }
  };

  const handleBack = () => {
    setSelectedResult(null);
    setError("");
  };

  return (
    <DashboardLayout
      role="Admin"
      title="Quản lý kết quả thi"
      subtitle="Theo dõi và quản lý kết quả làm bài của người dùng."
      menuItems={menuItems}
    >
      <div className="adminQuizResult">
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
          <div className="adminQuizResult__detail">
            <div className="adminQuizResult__detail-header">
              <div>
                <h2>Chi tiết lượt thi</h2>
                <p>
                  Thông tin kết quả của lượt thi #{selectedResult.quizResId}
                </p>
              </div>

              <Button
                variant="outline-secondary"
                onClick={handleBack}
                className="adminQuizResult__back-button"
              >
                ← Quay lại danh sách
              </Button>
            </div>

            <div className="adminQuizResult__detail-card">
              <div className="adminQuizResult__detail-section">
                <h3>Thông tin học sinh</h3>

                <div className="adminQuizResult__detail-grid">
                  <div>
                    <span>User ID</span>
                    <strong>{selectedResult.userId ?? "—"}</strong>
                  </div>

                  <div>
                    <span>Họ và tên</span>
                    <strong>{selectedResult.studentName || "Chưa xác định"}</strong>
                  </div>

                  <div>
                    <span>Lớp học</span>
                    <strong>{selectedResult.className || "Chưa phân lớp"}</strong>
                  </div>
                </div>
              </div>

              <div className="adminQuizResult__detail-section">
                <h3>Thông tin đề thi</h3>

                <div className="adminQuizResult__detail-grid">
                  <div>
                    <span>Mã đề thi</span>
                    <strong>{selectedResult.quizId ?? "—"}</strong>
                  </div>

                  <div>
                    <span>Tên đề thi</span>
                    <strong>{selectedResult.quizTitle || "Chưa có tên đề thi"}</strong>
                  </div>

                  <div>
                    <span>Giảng viên tạo đề</span>
                    <strong>{selectedResult.teacherName || "Không xác định"}</strong>
                  </div>
                </div>
              </div>

              <div className="adminQuizResult__detail-section">
                <h3>Kết quả làm bài</h3>

                <div className="adminQuizResult__detail-grid">
                  <div>
                    <span>Điểm đạt được</span>
                    <strong className="adminQuizResult__detail-score">
                      {formatScore(selectedResult.totalObtainedMarks)}
                    </strong>
                  </div>

                  <div>
                    <span>Thời gian làm bài</span>
                    <strong>{formatTime(selectedResult.timeSpentSeconds)}</strong>
                  </div>

                  <div>
                    <span>Thời gian quy định</span>
                    <strong>{formatTime(selectedResult.totalTimeSeconds)}</strong>
                  </div>

                  <div>
                    <span>Thời gian còn lại</span>
                    <strong>{formatTime(selectedResult.remainingTimeSeconds)}</strong>
                  </div>

                  <div>
                    <span>Ngày thi</span>
                    <strong>{selectedResult.attemptDatetime || "—"}</strong>
                  </div>

                  <div>
                    <span>Mã lượt thi</span>
                    <strong>#{selectedResult.quizResId}</strong>
                  </div>
                </div>
              </div>

              <div className="adminQuizResult__detail-section">
                <h3>Các câu hỏi đã làm</h3>

                {loadingDetails ? (
                  <div className="adminQuizResult__questions-state">
                    <Spinner size="sm" animation="border" className="me-2" />
                    Đang tải chi tiết các câu hỏi...
                  </div>
                ) : detailsError ? (
                  <div className="adminQuizResult__questions-state adminQuizResult__questions-state--error">
                    {detailsError}
                  </div>
                ) : details.length === 0 ? (
                  <div className="adminQuizResult__detail-note">
                    Lượt thi này không có dữ liệu chi tiết từng câu hỏi. Các
                    lượt thi được thực hiện trước khi hệ thống lưu chi tiết sẽ
                    chỉ có kết quả tổng hợp.
                  </div>
                ) : (
                  <>
                    <div className="adminQuizResult__question-stats">
                      <span>
                        Tổng số câu: <strong>{detailStats.total}</strong>
                      </span>
                      <span className="is-correct">
                        Đúng: <strong>{detailStats.correct}</strong>
                      </span>
                      <span className="is-wrong">
                        Sai: <strong>{detailStats.wrong}</strong>
                      </span>
                      <span className="is-unanswered">
                        Bỏ trống: <strong>{detailStats.unanswered}</strong>
                      </span>
                    </div>

                    <div className="adminQuizResult__question-list">
                      {details.map((item, index) => {
                        const hasAnswer =
                          normalize(item.selectedAnswer) !== "" ||
                          normalize(item.selectedAnswerText) !== "";

                        const statusClass = !hasAnswer
                          ? "is-unanswered"
                          : item.correct === true
                          ? "is-correct"
                          : "is-wrong";

                        const statusText = !hasAnswer
                          ? "Bỏ trống"
                          : item.correct === true
                          ? "Đúng"
                          : "Sai";

                        return (
                          <div
                            key={item.detailId ?? `${item.questionId}-${index}`}
                            className={`adminQuizResult__question ${statusClass}`}
                          >
                            <div className="adminQuizResult__question-head">
                              <div className="adminQuizResult__question-title">
                                <span className="adminQuizResult__question-number">
                                  Câu {index + 1}
                                </span>
                                <p>{item.questionContent}</p>
                              </div>

                              <span
                                className={`adminQuizResult__question-badge ${statusClass}`}
                              >
                                {statusText}
                              </span>
                            </div>

                            <div className="adminQuizResult__options">
                              {OPTION_KEYS.map((optionKey, optionIndex) => {
                                if (!item[optionKey]) return null;

                                const isSelected = matchesAnswer(
                                  item,
                                  optionKey,
                                  item.selectedAnswer,
                                  item.selectedAnswerText
                                );

                                const isRightAnswer = matchesAnswer(
                                  item,
                                  optionKey,
                                  item.correctAnswer,
                                  item.correctAnswerText
                                );

                                let optionClass = "adminQuizResult__option";
                                let optionNote = "";

                                if (isRightAnswer) {
                                  optionClass += " is-correct";
                                  optionNote = isSelected
                                    ? "Đáp án đúng · Học sinh đã chọn"
                                    : "Đáp án đúng";
                                } else if (isSelected) {
                                  optionClass += " is-wrong";
                                  optionNote = "Học sinh đã chọn";
                                }

                                return (
                                  <div
                                    key={optionKey}
                                    className={optionClass}
                                  >
                                    <span className="adminQuizResult__option-letter">
                                      {OPTION_LETTERS[optionIndex]}
                                    </span>

                                    <span className="adminQuizResult__option-text">
                                      {item[optionKey]}
                                    </span>

                                    {optionNote && (
                                      <small>{optionNote}</small>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {(item.difficulty || item.explanation) && (
                              <div className="adminQuizResult__question-meta">
                                {item.difficulty && (
                                  <span>
                                    Độ khó:{" "}
                                    <strong>
                                      {difficultyLabel(item.difficulty)}
                                    </strong>
                                  </span>
                                )}

                                {item.explanation && (
                                  <p>
                                    <strong>Giải thích:</strong>{" "}
                                    {item.explanation}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              <div className="adminQuizResult__detail-actions">
                <Button
                  variant="outline-secondary"
                  onClick={handleBack}
                  disabled={loadingDelete}
                >
                  Quay lại
                </Button>

                <Button
                  variant="danger"
                  onClick={handleDeleteResult}
                  disabled={loadingDelete}
                >
                  {loadingDelete ? (
                    <>
                      <Spinner size="sm" animation="border" className="me-2" />
                      Đang xóa...
                    </>
                  ) : (
                    "Xóa lượt thi này"
                  )}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="adminQuizResult__header">
              <div>
                <h2>Danh sách kết quả</h2>
                <p>
                  Chọn một lượt thi để xem thông tin chi tiết và quản lý.
                </p>
              </div>

              <div className="adminQuizResult__count">
                {quizResults === null
                  ? "Đang tải..."
                  : `${filteredResults.length}/${quizResults.length} kết quả`}
              </div>
            </div>

            <div className="adminQuizResult__filters">
              <Form.Group>
                <Form.Label>Tìm theo lớp học</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Nhập tên lớp..."
                  value={classSearch}
                  onChange={(e) => setClassSearch(e.target.value)}
                />
              </Form.Group>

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
                <Form.Label>Tìm theo học sinh</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Nhập tên học sinh..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                />
              </Form.Group>
            </div>

            {quizResults === null ? (
              <div className="adminQuizResult__loading">
                <Loader />
              </div>
            ) : filteredResults.length > 0 ? (
              <div className="adminQuizResult__table-wrapper">
                <Table
                  bordered
                  responsive
                  hover
                  className="adminQuizResult__table"
                >
                  <thead>
                    <tr>
                      <th>User ID</th>
                      <th>Họ và tên học sinh</th>
                      <th>Mã đề</th>
                      <th>Tên đề thi</th>
                      <th>Giảng viên tạo đề</th>
                      <th>Điểm đạt được</th>
                      <th>Thời gian làm bài</th>
                      <th>Ngày thi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredResults.map((result) => (
                      <tr
                        key={result.quizResId}
                        className="adminQuizResult__clickable-row"
                        onClick={() => setSelectedResult(result)}
                        title="Nhấn để xem chi tiết lượt thi"
                      >
                        <td>{result.userId ?? "—"}</td>
                        <td className="adminQuizResult__student-name">
                          {result.studentName || "Chưa xác định"}
                        </td>
                        <td>{result.quizId ?? "—"}</td>
                        <td className="adminQuizResult__quiz-title">
                          {result.quizTitle || "Chưa có tên đề thi"}
                        </td>
                        <td>{result.teacherName || "Không xác định"}</td>
                        <td>
                          <strong className="adminQuizResult__score">
                            {formatScore(result.totalObtainedMarks)}
                          </strong>
                        </td>
                        <td>{formatTime(result.timeSpentSeconds)}</td>
                        <td>{result.attemptDatetime || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            ) : (
              <div className="adminQuizResult__empty">
                <Message>
                  {quizResults.length === 0
                    ? "Chưa có dữ liệu kết quả thi."
                    : "Không tìm thấy kết quả phù hợp với từ khóa tìm kiếm."}
                </Message>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminQuizResultPage;