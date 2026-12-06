
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Table, Button, Form, Alert, Spinner } from "react-bootstrap";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";
import "./AdminQuizResultPage.css";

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
        `http://localhost:8081/api/quizResult/${selectedResult.quizResId}`,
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

              <div className="adminQuizResult__detail-note">
                Hiện hệ thống chỉ lưu kết quả tổng hợp của lượt thi, chưa lưu
                chi tiết từng câu hỏi và câu trả lời đã chọn.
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
