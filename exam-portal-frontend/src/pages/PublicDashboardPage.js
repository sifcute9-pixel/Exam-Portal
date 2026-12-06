import React from "react";
import { Link } from "react-router-dom";
import {
  FaBookOpen,
  FaClipboardCheck,
  FaGraduationCap,
  FaChartLine,
} from "react-icons/fa";
import "./PublicDashboardPage.css";

const PublicDashboardPage = () => {
  return (
    <div className="public-dashboard">
      <section className="public-hero">
        <div className="public-hero-content">
          <span className="public-eyebrow">LEARNING & EXAM PLATFORM</span>

          <h1>
            Chào mừng đến với
            <span> Exam Portal</span>
          </h1>

          <p>
            Nền tảng hỗ trợ quản lý lớp học, tổ chức bài kiểm tra
            và theo dõi kết quả học tập trực tuyến.
          </p>

          <div className="public-hero-actions">
            <Link to="/login" className="public-button primary">
              Đăng nhập
            </Link>

            <Link to="/register" className="public-button secondary">
              Tạo tài khoản
            </Link>
          </div>
        </div>

        <div className="public-hero-illustration">
          <div className="public-illustration-icon">
            <FaGraduationCap />
          </div>
          <div className="public-illustration-label">
            EXAM PORTAL
          </div>
        </div>
      </section>

      <section className="public-features">
        <div className="public-section-heading">
          <span>FEATURES</span>
          <h2>Những chức năng chính</h2>
          <p>
            Các công cụ hỗ trợ hoạt động dạy và học trên cùng một nền tảng.
          </p>
        </div>

        <div className="public-feature-grid">
          <div className="public-feature-card">
            <div className="public-feature-icon">
              <FaBookOpen />
            </div>
            <h3>Quản lý lớp học</h3>
            <p>
              Hỗ trợ giảng viên quản lý lớp học và tổ chức hoạt động học tập.
            </p>
          </div>

          <div className="public-feature-card">
            <div className="public-feature-icon">
              <FaClipboardCheck />
            </div>
            <h3>Bài kiểm tra trực tuyến</h3>
            <p>
              Tổ chức và thực hiện các bài kiểm tra trực tuyến.
            </p>
          </div>

          <div className="public-feature-card">
            <div className="public-feature-icon">
              <FaChartLine />
            </div>
            <h3>Theo dõi kết quả</h3>
            <p>
              Hỗ trợ xem điểm số và kết quả sau khi hoàn thành bài kiểm tra.
            </p>
          </div>
        </div>
      </section>

      <section className="public-cta">
        <h2>Bắt đầu sử dụng Exam Portal</h2>
        <p>Đăng nhập để truy cập không gian học tập và làm việc của bạn.</p>
        <Link to="/login" className="public-button primary">
          Khám phá ngay
        </Link>
      </section>

      <footer className="public-footer">
        © {new Date().getFullYear()} Exam Portal. All rights reserved.
      </footer>
    </div>
  );
};

export default PublicDashboardPage;