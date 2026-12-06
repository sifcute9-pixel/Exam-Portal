
import React from "react";
import ProfilePage from "../../components/ProfilePage";

const UserProfilePage = () => {
  const menuItems = [
    { label: "Tổng quan", path: "/studentDashboard", icon: "home" },
    { label: "Lớp học của tôi", path: "/myClasses", icon: "courses" },
    { label: "Bài kiểm tra", path: "/quizzes", icon: "exams" },
    { label: "Kết quả", path: "/quizResults", icon: "results" },
    { label: "Hồ sơ cá nhân", path: "/profile", icon: "profile" },
  ];

  return (
    <ProfilePage
      pageRole="Sinh viên"
      menuItems={menuItems}
    />
  );
};

export default UserProfilePage;
