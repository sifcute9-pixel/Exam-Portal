import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";

import "./App.css";
import Header from "./components/Header";
import FloatingAIChatbot from "./components/FloatingAIChatbot";

// Dashboard
import PublicDashboardPage from "./pages/PublicDashboardPage";
import UserDashboardPage from "./pages/users/UserDashboardPage";
import StudentClassesPage from "./pages/users/StudentClassesPage";
import TeacherDashboardPage from "./pages/teacher/TeacherDashboardPage";
import TeacherClassesPage from "./pages/teacher/TeacherClassesPage";
import TeacherClassDetailPage from "./pages/teacher/TeacherClassDetailPage";
import TeacherStudentsPage from "./pages/teacher/TeacherStudentsPage";
import TeacherQuizzesPage from "./pages/teacher/TeacherQuizzesPage";
import TeacherAddQuizPage from "./pages/teacher/TeacherAddQuizPage";
import TeacherUpdateQuizPage from "./pages/teacher/TeacherUpdateQuizPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import TeacherProfilePage from "./pages/teacher/TeacherProfilePage";

// Authentication
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

// Admin profile and users
import AdminProfilePage from "./pages/admin/AdminProfilePage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";

// Admin quizzes
import AdminQuizzesPage from "./pages/admin/quizzes/AdminQuizzesPage";
import AdminAddQuiz from "./pages/admin/quizzes/AdminAddQuiz";
import AdminUpdateQuiz from "./pages/admin/quizzes/AdminUpdateQuiz";

// Admin questions
import AdminQuestionsPage from "./pages/admin/questions/AdminQuestionsPage";
import AdminAddQuestionsPage from "./pages/admin/questions/AdminAddQuestionsPage";
import AdminUpdateQuestionPage from "./pages/admin/questions/AdminUpdateQuestionPage";
import AdminClassesPage from "./pages/admin/AdminClassesPage";

// Admin results
import AdminQuizResultPage from "./pages/admin/AdminQuizResultPage";

// User pages
import UserProfilePage from "./pages/users/UserProfilePage";
import UserQuizzesPage from "./pages/users/UserQuizzesPage";
import UserQuizManualPage from "./pages/users/UserQuizManualPage";
import UserQuestionsPage from "./pages/users/UserQuestionsPage";
import UserQuizResultPage from "./pages/users/UserQuizResultPage";
import UserQuizReviewPage from "./pages/users/UserQuizReviewPage";

// Student class details
import StudentClassDetailPage from "./pages/users/StudentClassDetailPage";

// Teacher questions
import TeacherQuestionsPage from "./pages/teacher/TeacherQuestionsPage";
import TeacherAddQuestionPage from "./pages/teacher/TeacherAddQuestionPage";
import TeacherUpdateQuestionPage from "./pages/teacher/TeacherUpdateQuestionPage";

const App = () => {
  return (
    <Router>
      <Header />

      {/* Bong bóng AI tự kiểm tra quyền USER */}
      <FloatingAIChatbot />

      <Routes>
        <Route path="/" element={<PublicDashboardPage />} />

        <Route path="/studentDashboard" element={<UserDashboardPage />} />
        <Route path="/teacherDashboard" element={<TeacherDashboardPage />} />
        <Route path="/adminDashboard" element={<AdminDashboardPage />} />
        <Route path="/adminClasses" element={<AdminClassesPage />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/adminProfile" element={<AdminProfilePage />} />
        <Route path="/teacherProfile" element={<TeacherProfilePage />} />
        <Route path="/adminUsers" element={<AdminUsersPage />} />

        <Route path="/adminQuizzes" element={<AdminQuizzesPage />} />
        <Route path="/adminAddQuiz" element={<AdminAddQuiz />} />
        <Route path="/adminUpdateQuiz/:quizId" element={<AdminUpdateQuiz />} />

        <Route path="/adminQuestions" element={<AdminQuestionsPage />} />
        <Route path="/adminAddQuestion" element={<AdminAddQuestionsPage />} />
        <Route path="/adminUpdateQuestion/:quesId" element={<AdminUpdateQuestionPage />} />
        <Route path="/adminallResult" element={<AdminQuizResultPage />} />

        <Route path="/profile" element={<UserProfilePage />} />
        <Route path="/myClasses" element={<StudentClassesPage />} />
        <Route path="/classDetails/:classId" element={<StudentClassDetailPage />} />

        <Route path="/quizzes" element={<UserQuizzesPage />} />
        <Route path="/quiz/*" element={<UserQuizzesPage />} />
        <Route path="/quizManual/" element={<UserQuizManualPage />} />
        <Route path="/questions/" element={<UserQuestionsPage />} />
        <Route path="/quizResults/" element={<UserQuizResultPage />} />
        <Route path="/quizReview" element={<UserQuizReviewPage />} />

        <Route path="/teacherQuizzes" element={<TeacherQuizzesPage />} />
        <Route path="/teacherAddQuiz" element={<TeacherAddQuizPage />} />
        <Route path="/teacherUpdateQuiz/:quizId" element={<TeacherUpdateQuizPage />} />
        <Route path="/teacherQuestions/:quizId" element={<TeacherQuestionsPage />} />
        <Route path="/teacherAddQuestion/:quizId" element={<TeacherAddQuestionPage />} />
        <Route path="/teacherUpdateQuestion/:quesId" element={<TeacherUpdateQuestionPage />} />
        <Route path="/teacherClasses" element={<TeacherClassesPage />} />
        <Route path="/teacherClassDetails/:classId" element={<TeacherClassDetailPage />} />
        <Route path="/teacherStudents" element={<TeacherStudentsPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;