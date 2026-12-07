
package com.project.examportalbackend.controllers;

import com.project.examportalbackend.models.ClassRoom;
import com.project.examportalbackend.models.Question;
import com.project.examportalbackend.models.Quiz;
import com.project.examportalbackend.models.User;
import com.project.examportalbackend.services.QuestionService;
import com.project.examportalbackend.services.QuizService;
import com.project.examportalbackend.services.ClassRoomService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;
import java.util.Set;

@CrossOrigin
@RestController
@RequestMapping("/api/question")
public class QuestionController {

    @Autowired
    private QuestionService questionService;

    @Autowired
    private QuizService quizService;

    @Autowired
    private ClassRoomService classRoomService;

    // Kiểm tra vai trò người dùng
    private boolean hasRole(User user, String role) {
        if (user == null || user.getAuthorities() == null) {
            return false;
        }

        return user.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(authority ->
                        authority.equals(role)
                        || authority.equals("ROLE_" + role));
    }

    private boolean isAdmin(User user) {
        return hasRole(user, "ADMIN");
    }

    private boolean isTeacher(User user) {
        return hasRole(user, "TEACHER");
    }

    private boolean isStudent(User user) {
        return hasRole(user, "USER");
    }

    // Kiểm tra Quiz có thuộc về Teacher đang đăng nhập không
    private boolean isQuizOwner(Quiz quiz, User user) {
        return quiz != null
                && quiz.getCreatedBy() != null
                && user != null
                && Objects.equals(
                        quiz.getCreatedBy().getUserId(),
                        user.getUserId()
                );
    }

    // Kiểm tra Teacher có phụ trách lớp chứa Quiz hay không
    private boolean isClassManager(Quiz quiz, User user) {
        if (quiz == null
                || quiz.getClassRoom() == null
                || user == null) {
            return false;
        }

        ClassRoom classRoom = quiz.getClassRoom();

        // Ưu tiên giảng viên được phân công phụ trách lớp
        if (classRoom.getTeacher() != null) {
            return Objects.equals(
                    classRoom.getTeacher().getUserId(),
                    user.getUserId()
            );
        }

        // Lớp cũ chưa có giảng viên phụ trách thì dùng người tạo lớp
        return classRoom.getCreatedBy() != null
                && Objects.equals(
                        classRoom.getCreatedBy().getUserId(),
                        user.getUserId()
                );
    }

    // Kiểm tra quyền truy cập Quiz
    private ResponseEntity<?> checkQuizAccess(
            Quiz quiz,
            User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Bạn cần đăng nhập để thực hiện thao tác này.");
        }

        if (quiz == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy bài kiểm tra.");
        }

        // Admin được truy cập tất cả Quiz
        if (isAdmin(currentUser)) {
            return null;
        }

        // Teacher được truy cập Quiz do mình tạo hoặc Quiz thuộc lớp mình phụ trách
        if (isTeacher(currentUser)) {
            if (isQuizOwner(quiz, currentUser)
                    || isClassManager(quiz, currentUser)) {
                return null;
            }

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền quản lý câu hỏi của đề này.");
        }

        // Student chỉ được truy cập Quiz thuộc lớp đã tham gia
        if (isStudent(currentUser)) {

            if (quiz.getClassRoom() == null
                    || quiz.getClassRoom().getClassId() == null) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Bài kiểm tra không thuộc lớp học hợp lệ.");
            }

            Long classId = quiz.getClassRoom().getClassId();
            Long studentId = currentUser.getUserId();

            boolean isMember = classRoomService.isStudentInClass(
                    classId,
                    studentId
            );

            if (!isMember) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Bạn chưa tham gia lớp học chứa bài kiểm tra này.");
            }

            List<Quiz> activeQuizzes =
                    quizService.getActiveQuizzesByClassId(classId);

            boolean isActive = activeQuizzes.stream()
                    .anyMatch(activeQuiz ->
                            Objects.equals(
                                    activeQuiz.getQuizId(),
                                    quiz.getQuizId()
                            )
                    );

            if (!isActive) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Bài kiểm tra hiện không hoạt động.");
            }

            return null;
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("Bạn không có quyền truy cập bài kiểm tra này.");
    }

    // THÊM CÂU HỎI
    @PostMapping("/")
    public ResponseEntity<?> addQuestion(
            @RequestBody Question question,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Bạn cần đăng nhập để thêm câu hỏi.");
        }

        // Chỉ Admin và Teacher được tạo câu hỏi
        if (!isAdmin(currentUser) && !isTeacher(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền tạo câu hỏi.");
        }

        if (question == null
                || question.getQuiz() == null
                || question.getQuiz().getQuizId() == null) {
            return ResponseEntity.badRequest()
                    .body("Câu hỏi phải thuộc một đề kiểm tra.");
        }

        // Lấy Quiz thật từ database, không dùng trực tiếp Quiz gửi từ frontend
        Quiz quiz = quizService.getQuiz(
                question.getQuiz().getQuizId()
        );

        ResponseEntity<?> accessError =
                checkQuizAccess(quiz, currentUser);

        if (accessError != null) {
            return accessError;
        }

        // Gắn câu hỏi vào Quiz đã được kiểm tra quyền
        question.setQuiz(quiz);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(questionService.addQuestion(question));
    }

    // LẤY TẤT CẢ CÂU HỎI
    @GetMapping("/")
    public ResponseEntity<?> getQuestions() {
        return ResponseEntity.ok(questionService.getQuestions());
    }

    // LẤY CHI TIẾT CÂU HỎI
    @GetMapping("/{questionId}")
    public ResponseEntity<?> getQuestion(
            @PathVariable Long questionId) {

        return ResponseEntity.ok(
                questionService.getQuestion(questionId)
        );
    }

    // LẤY CÂU HỎI THEO QUIZ
    @GetMapping(value = "/", params = "quizId")
    public ResponseEntity<?> getQuestionsByQuiz(
            @RequestParam Long quizId,
            @AuthenticationPrincipal User currentUser) {

        Quiz quiz = quizService.getQuiz(quizId);

        ResponseEntity<?> accessError =
                checkQuizAccess(quiz, currentUser);

        if (accessError != null) {
            return accessError;
        }

        Set<Question> questions = quiz.getQuestions();

        return ResponseEntity.ok(questions);
    }

    // CẬP NHẬT CÂU HỎI
    // CẬP NHẬT CÂU HỎI
@PutMapping("/{questionId}")
public ResponseEntity<?> updateQuestion(
        @PathVariable Long questionId,
        @RequestBody Question updatedQuestion,
        @AuthenticationPrincipal User currentUser) {

    // Kiểm tra đăng nhập
    if (currentUser == null) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body("Bạn cần đăng nhập để cập nhật câu hỏi.");
    }

    // Chỉ Admin và Teacher được cập nhật
    if (!isAdmin(currentUser) && !isTeacher(currentUser)) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("Bạn không có quyền cập nhật câu hỏi.");
    }

    // Lấy câu hỏi hiện tại từ database
    Question existingQuestion =
            questionService.getQuestion(questionId);

    if (existingQuestion == null) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body("Không tìm thấy câu hỏi.");
    }

    // Lấy Quiz đang chứa câu hỏi
    Quiz existingQuiz = existingQuestion.getQuiz();

    // Kiểm tra quyền trên Quiz hiện tại
    ResponseEntity<?> accessError =
            checkQuizAccess(existingQuiz, currentUser);

    if (accessError != null) {
        return accessError;
    }

    // Không cho phép chuyển câu hỏi sang Quiz khác
    if (updatedQuestion.getQuiz() != null
            && updatedQuestion.getQuiz().getQuizId() != null
            && !Objects.equals(
                    updatedQuestion.getQuiz().getQuizId(),
                    existingQuiz.getQuizId())) {

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("Không được chuyển câu hỏi sang đề kiểm tra khác.");
    }

    // Cập nhật nội dung, giữ nguyên ID, Quiz và ngày tạo
    existingQuestion.setContent(updatedQuestion.getContent());
    existingQuestion.setImage(updatedQuestion.getImage());
    existingQuestion.setOption1(updatedQuestion.getOption1());
    existingQuestion.setOption2(updatedQuestion.getOption2());
    existingQuestion.setOption3(updatedQuestion.getOption3());
    existingQuestion.setOption4(updatedQuestion.getOption4());
    existingQuestion.setAnswer(updatedQuestion.getAnswer());
    existingQuestion.setDifficulty(updatedQuestion.getDifficulty());
    existingQuestion.setExplanation(updatedQuestion.getExplanation());

    return ResponseEntity.ok(
            questionService.updateQuestion(existingQuestion)
    );
}

    // XÓA CÂU HỎI
    @DeleteMapping("/{questionId}")
    public ResponseEntity<?> deleteQuestion(
            @PathVariable Long questionId) {

        questionService.deleteQuestion(questionId);

        return ResponseEntity.ok(true);
    }

    // LẤY CÂU HỎI NGẪU NHIÊN THEO QUIZ
    @GetMapping("/quiz/{quizId}/random")
    public ResponseEntity<?> getRandomQuestionsByQuiz(
            @PathVariable Long quizId,
            @AuthenticationPrincipal User currentUser) {

        try {
            Quiz quiz = quizService.getQuiz(quizId);

            ResponseEntity<?> accessError =
                    checkQuizAccess(quiz, currentUser);

            if (accessError != null) {
                return accessError;
            }

            return ResponseEntity.ok(
                    questionService.getRandomQuestionsByQuiz(quizId)
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(e.getMessage());
        }
    }
}
