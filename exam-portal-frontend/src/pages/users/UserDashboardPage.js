
import React from "react";
import { Link } from "react-router-dom";
import {
  FaBookOpen,
  FaClipboardCheck,
  FaChartLine,
  FaGraduationCap,
} from "react-icons/fa";
import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";

const UserDashboardPage = () => {
  const menuItems = [
    { label: "Tổng quan", path: "/studentDashboard", icon: "home" },
    { label: "Lớp học của tôi", path: "/myClasses", icon: "courses" },
    { label: "Bài kiểm tra", path: "/quizzes", icon: "exams" },
    { label: "Kết quả", path: "/quizResults", icon: "results" },
    { label: "Hồ sơ cá nhân", path: "/profile", icon: "profile" },
  ];

  return (
    <DashboardLayout
      role="Sinh viên"
      title="Tổng quan"
      subtitle="Theo dõi hoạt động học tập và các bài kiểm tra của bạn."
      menuItems={menuItems}
    >
      <section className="dashboard-welcome">
        <h2>Chào mừng bạn đến với Exam Portal!</h2>
        <p>
          Đây là không gian học tập của bạn. Khám phá lớp học, theo dõi
          bài kiểm tra và xem lại kết quả học tập ngay tại đây.
        </p>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <h3>Khu vực học tập</h3>
          <span>Các chức năng dành cho sinh viên</span>
        </div>

        <div className="dashboard-card-grid">
          <div className="dashboard-card">
            <div className="dashboard-card-icon">
              <FaBookOpen />
            </div>
            <h4>Lớp học của tôi</h4>
            <p>
              Xem các lớp học và môn học mà bạn tham gia.
            </p>
            <Link to="/myClasses" className="dashboard-card-link">
              Khám phá lớp học →
            </Link>
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-icon">
              <FaClipboardCheck />
            </div>
            <h4>Bài kiểm tra</h4>
            <p>
              Truy cập danh sách bài kiểm tra và bắt đầu làm bài.
            </p>
            <Link to="/quizzes" className="dashboard-card-link">
              Xem bài kiểm tra →
            </Link>
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-icon">
              <FaChartLine />
            </div>
            <h4>Kết quả học tập</h4>
            <p>
              Xem lại điểm số và kết quả các bài kiểm tra đã thực hiện.
            </p>
            <Link to="/quizResults" className="dashboard-card-link">
              Xem kết quả →
            </Link>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <h3>Lớp học của bạn</h3>
          <span>Danh sách lớp đã tham gia</span>
        </div>

        <div className="dashboard-empty-state">
          <div className="dashboard-empty-icon">
            <FaGraduationCap />
          </div>
          <h4>Chức năng quản lý lớp học đang được xây dựng</h4>
          <p>
            Khi hệ thống có chức năng tạo lớp và tham gia lớp,
            danh sách lớp học của bạn sẽ xuất hiện tại đây.
          </p>
        </div>
      </section>
    </DashboardLayout>
  );
};

export default UserDashboardPage;
