
import React from "react";
import ProfilePage from "../../components/ProfilePage";

const TeacherProfilePage = () => {
  const menuItems = [
    { label: "Tổng quan", path: "/teacherDashboard", icon: "home" },
    { label: "Lớp phụ trách", path: "/teacherClasses", icon: "courses" },
    { label: "Đề kiểm tra", path: "/teacherQuizzes", icon: "exams" },
    { label: "Sinh viên", path: "/teacherStudents", icon: "users" },
    { label: "Hồ sơ cá nhân", path: "/teacherProfile", icon: "profile" },
  ];

  return (
    <ProfilePage
      pageRole="Giảng viên"
      menuItems={menuItems}
    />
  );
};

export default TeacherProfilePage;
