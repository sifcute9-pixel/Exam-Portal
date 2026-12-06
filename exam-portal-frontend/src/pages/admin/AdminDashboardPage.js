
import React from "react";
import { Link } from "react-router-dom";
import {
  FaClipboardList,
  FaQuestionCircle,
  FaChartBar,
  FaUsers,
  FaChalkboardTeacher,
} from "react-icons/fa";

import DashboardLayout from "../../components/DashboardLayout";
import "../../components/Dashboard.css";

const AdminDashboardPage = () => {
  const menuItems = [
    {
      label: "Tổng quan",
      path: "/adminDashboard",
      icon: "home",
    },
    {
      label: "Đề kiểm tra",
      path: "/adminQuizzes",
      icon: "exams",
    },
    {
      label: "Kết quả kiểm tra",
      path: "/adminallResult",
      icon: "results",
    },
    {
      label: "Quản lý tài khoản",
      path: "/adminUsers",
      icon: "users",
    },
    {
      label: "Hồ sơ cá nhân",
      path: "/adminProfile",
      icon: "profile",
    },
  ];

  const dashboardCards = [
    {
      title: "Quản lý lớp học",
      description:
        "Quản lý danh sách lớp học, thông tin lớp và năm học.",
      icon: <FaChalkboardTeacher />,
      path: "/adminClasses",
      action: "Quản lý lớp học",
    },
    {
      title: "Quản lý đề kiểm tra",
      description:
        "Tạo mới, chỉnh sửa và quản lý các đề kiểm tra.",
      icon: <FaClipboardList />,
      path: "/adminQuizzes",
      action: "Quản lý đề kiểm tra",
    },
    {
      title: "Quản lý câu hỏi",
      description:
        "Quản lý ngân hàng câu hỏi và nội dung kiểm tra.",
      icon: <FaQuestionCircle />,
      path: "/adminQuestions",
      action: "Quản lý câu hỏi",
    },
    {
      title: "Kết quả kiểm tra",
      description:
        "Theo dõi và quản lý kết quả làm bài của người học.",
      icon: <FaChartBar />,
      path: "/adminallResult",
      action: "Xem kết quả",
    },
    {
      title: "Quản lý tài khoản",
      description:
        "Quản lý thông tin và trạng thái tài khoản người dùng.",
      icon: <FaUsers />,
      path: "/adminUsers",
      action: "Quản lý tài khoản",
    },
  ];

  return (
    <DashboardLayout
      role="Quản trị viên"
      title="Tổng quan"
      subtitle="Quản lý và theo dõi hoạt động của hệ thống Exam Portal."
      menuItems={menuItems}
    >
      <section className="dashboard-welcome">
        <h2>Chào mừng quản trị viên đến với Exam Portal!</h2>
        <p>
          Quản lý hệ thống, tài khoản, lớp học và hoạt động kiểm tra
          trên cùng một nền tảng.
        </p>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <h3>Công cụ quản trị</h3>
          <span>Các chức năng dành cho quản trị viên</span>
        </div>

        <div className="dashboard-card-grid">
          {dashboardCards.map((card, index) => (
            <div className="dashboard-card" key={index}>
              <div className="dashboard-card-icon">
                {card.icon}
              </div>

              <h4>{card.title}</h4>

              <p>{card.description}</p>

              <Link
                to={card.path}
                className="dashboard-card-link"
              >
                {card.action} →
              </Link>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
};

export default AdminDashboardPage;
