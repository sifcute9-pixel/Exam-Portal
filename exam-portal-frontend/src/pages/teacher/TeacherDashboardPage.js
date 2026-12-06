
import React from "react";
import { Link } from "react-router-dom";
import {
  FaBookOpen,
  FaClipboardList,
  FaUsers,
  FaChartLine,
} from "react-icons/fa";
import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";

const TeacherDashboardPage = () => {
  const menuItems = [
    { label: "Tổng quan", path: "/teacherDashboard", icon: "home" },
    { label: "Lớp phụ trách", path: "/teacherClasses", icon: "courses" },
    { label: "Đề kiểm tra", path: "/teacherQuizzes", icon: "exams" },
    { label: "Sinh viên", path: "/teacherStudents", icon: "users" },
    { label: "Hồ sơ cá nhân", path: "/teacherProfile", icon: "profile" },
  ];

  return (
    <DashboardLayout
      role="Giảng viên"
      title="Tổng quan giảng viên"
      subtitle="Quản lý lớp học và hoạt động giảng dạy của bạn."
      menuItems={menuItems}
    >
      <section className="dashboard-welcome">
        <h2>Chào mừng giảng viên đến với Exam Portal!</h2>
        <p>
          Quản lý hoạt động giảng dạy, tổ chức kiểm tra và theo dõi
          kết quả học tập của sinh viên trên cùng một nền tảng.
        </p>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <h3>Công cụ giảng dạy</h3>
          <span>Các chức năng dành cho giảng viên</span>
        </div>

        <div className="dashboard-card-grid">
          <div className="dashboard-card">
            <div className="dashboard-card-icon">
              <FaBookOpen />
            </div>
            <h4>Lớp học phụ trách</h4>
            <p>
              Theo dõi và quản lý các lớp học mà bạn giảng dạy.
            </p>
            <Link to="/teacherClasses" className="dashboard-card-link">
              Quản lý lớp →
            </Link>
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-icon">
              <FaClipboardList />
            </div>
            <h4>Quản lý đề kiểm tra</h4>
            <p>
              Chuẩn bị và quản lý đề kiểm tra phục vụ giảng dạy.
            </p>
            <Link to="/teacherQuizzes" className="dashboard-card-link">
              Quản lý đề thi →
            </Link>
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-icon">
              <FaChartLine />
            </div>
            <h4>Kết quả học tập</h4>
            <p>
              Theo dõi và đánh giá kết quả làm bài của sinh viên.
            </p>
            <Link to="/adminallResult" className="dashboard-card-link">
              Xem kết quả →
            </Link>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <h3>Lớp học đang phụ trách</h3>
          <span>Danh sách lớp giảng dạy</span>
        </div>

        <div className="dashboard-empty-state">
          <div className="dashboard-empty-icon">
            <FaUsers />
          </div>
          <h4>Chưa có dữ liệu lớp học</h4>
          <p>
            Hệ thống hiện chưa có chức năng tạo lớp và phân công
            giảng viên. Khu vực này sẽ được kết nối khi hoàn thiện
            module quản lý lớp học.
          </p>
        </div>
      </section>
    </DashboardLayout>
  );
};

export default TeacherDashboardPage;
