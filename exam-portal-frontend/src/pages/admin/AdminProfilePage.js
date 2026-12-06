
import React from "react";
import ProfilePage from "../../components/ProfilePage";

const AdminProfilePage = () => {
  const menuItems = [
    { label: "Tổng quan", path: "/adminDashboard", icon: "home" },
    { label: "Danh mục", path: "/adminCategories", icon: "courses" },
    { label: "Đề kiểm tra", path: "/adminQuizzes", icon: "exams" },
    { label: "Câu hỏi", path: "/adminQuestions", icon: "results" },
    { label: "Kết quả", path: "/adminallResult", icon: "users" },
    { label: "Tài khoản", path: "/adminUsers", icon: "users" },
    { label: "Hồ sơ cá nhân", path: "/adminProfile", icon: "profile" },
  ];

  return (
    <ProfilePage
      pageRole="Quản trị viên"
      menuItems={menuItems}
    />
  );
};

export default AdminProfilePage;
