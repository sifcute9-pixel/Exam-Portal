
package com.project.examportalbackend.controllers;

import com.project.examportalbackend.models.Category;
import com.project.examportalbackend.models.ClassRoom;
import com.project.examportalbackend.models.Quiz;
import com.project.examportalbackend.models.User;
import com.project.examportalbackend.services.CategoryService;
import com.project.examportalbackend.services.ClassRoomService;
import com.project.examportalbackend.services.QuizService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@CrossOrigin
@RestController
@RequestMapping("/api/quiz")
public class QuizController {

    @Autowired
    private QuizService quizService;

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private ClassRoomService classRoomService;

    private boolean hasRole(User user, String role) {
        return user != null
                && user.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role::equals);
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

    private boolean isOwner(Quiz quiz, User user) {
        return quiz != null
                && quiz.getCreatedBy() != null
                && user != null
                && Objects.equals(
                        quiz.getCreatedBy().getUserId(),
                        user.getUserId()
                );
    }

    private boolean canManageClass(ClassRoom classRoom, User user) {
        if (classRoom == null || user == null) {
            return false;
        }

        if (isAdmin(user)) {
            return true;
        }

        if (!isTeacher(user)) {
            return false;
        }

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

    // Teacher được truy cập Quiz nếu tự tạo hoặc Quiz thuộc lớp mình phụ trách
    private boolean canTeacherAccessQuiz(Quiz quiz, User user) {
        if (quiz == null || !isTeacher(user)) {
            return false;
        }

        return isOwner(quiz, user)
                || canManageClass(quiz.getClassRoom(), user);
    }

    private ClassRoom getAuthorizedClass(
            Quiz quiz,
            User currentUser) {

        if (quiz == null
                || quiz.getClassRoom() == null
                || quiz.getClassRoom().getClassId() == null) {
            return null;
        }

        ClassRoom classRoom = classRoomService.getClassById(
                quiz.getClassRoom().getClassId()
        );

        if (!canManageClass(classRoom, currentUser)) {
            return null;
        }

        return classRoom;
    }

    // Lấy Quiz đang hoạt động thuộc các lớp Student đã tham gia
    private List<Quiz> getStudentActiveQuizzes(User student) {

        List<Quiz> result = new ArrayList<>();

        List<ClassRoom> classes =
                classRoomService.getClassesByStudent(student);

        if (classes == null) {
            return result;
        }

        for (ClassRoom classRoom : classes) {
            if (classRoom != null && classRoom.getClassId() != null) {
                result.addAll(
                        quizService.getActiveQuizzesByClassId(
                                classRoom.getClassId()
                        )
                );
            }
        }

        return result;
    }

    // Kiểm tra Student có được truy cập Quiz hay không
    private boolean canStudentAccessQuiz(
            Quiz quiz,
            User student) {

        if (quiz == null
                || student == null
                || quiz.getClassRoom() == null
                || quiz.getClassRoom().getClassId() == null) {
            return false;
        }

        Long classId = quiz.getClassRoom().getClassId();

        boolean isMember = classRoomService.isStudentInClass(
                classId,
                student.getUserId()
        );

        if (!isMember) {
            return false;
        }

        // Chỉ cho phép truy cập Quiz đang hoạt động
        return quizService.getActiveQuizzesByClassId(classId)
                .stream()
                .anyMatch(activeQuiz ->
                        Objects.equals(
                                activeQuiz.getQuizId(),
                                quiz.getQuizId()
                        )
                );
    }

    // THÊM QUIZ
    @PostMapping("/")
    public ResponseEntity<?> addQuiz(
            @RequestBody Quiz quiz,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Không xác định được tài khoản đăng nhập");
        }

        if (!isAdmin(currentUser) && !isTeacher(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền tạo Quiz");
        }

        if (isTeacher(currentUser)) {

            if (quiz.getClassRoom() == null
                    || quiz.getClassRoom().getClassId() == null) {
                return ResponseEntity.badRequest()
                        .body("Bạn cần chọn lớp học cho Quiz");
            }

            ClassRoom classRoom = getAuthorizedClass(quiz, currentUser);

            if (classRoom == null) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Bạn không có quyền sử dụng lớp học này");
            }

            quiz.setClassRoom(classRoom);

        } else if (quiz.getClassRoom() != null) {

            ClassRoom classRoom = getAuthorizedClass(quiz, currentUser);

            if (classRoom == null) {
                return ResponseEntity.badRequest()
                        .body("Lớp học không tồn tại");
            }

            quiz.setClassRoom(classRoom);
        }

        quiz.setQuizId(null);
        quiz.setCreatedBy(currentUser);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(quizService.addQuiz(quiz, currentUser));
    }

    // LẤY DANH SÁCH QUIZ
    @GetMapping("/")
    public ResponseEntity<?> getQuizzes(
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<Quiz> quizzes = quizService.getQuizzes();

        // Admin giữ nguyên quyền xem toàn bộ
        if (isAdmin(currentUser)) {
            return ResponseEntity.ok(quizzes);
        }

        // Teacher xem Quiz do mình tạo và Quiz thuộc lớp mình phụ trách
        if (isTeacher(currentUser)) {
            quizzes = quizzes.stream()
                    .filter(quiz -> canTeacherAccessQuiz(quiz, currentUser))
                    .collect(Collectors.toList());

            return ResponseEntity.ok(quizzes);
        }

        // Student chỉ xem Quiz đang hoạt động của lớp đã tham gia
        if (isStudent(currentUser)) {
            return ResponseEntity.ok(
                    getStudentActiveQuizzes(currentUser)
            );
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("Bạn không có quyền xem danh sách Quiz");
    }

    // LẤY CHI TIẾT QUIZ
    @GetMapping("/{quizId}")
    public ResponseEntity<?> getQuiz(
            @PathVariable Long quizId,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Vui lòng đăng nhập.");
        }

        Quiz quiz = quizService.getQuiz(quizId);

        if (quiz == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy Quiz");
        }

        if (isAdmin(currentUser)) {
            return ResponseEntity.ok(quiz);
        }

        if (isTeacher(currentUser)) {
            if (!canTeacherAccessQuiz(quiz, currentUser)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Bạn không có quyền truy cập Quiz này");
            }

            return ResponseEntity.ok(quiz);
        }

        if (isStudent(currentUser)) {
            if (!canStudentAccessQuiz(quiz, currentUser)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Bạn chưa tham gia lớp hoặc Quiz không còn hoạt động.");
            }

            return ResponseEntity.ok(quiz);
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("Bạn không có quyền truy cập Quiz này");
    }

    // LẤY QUIZ THEO CATEGORY
    @GetMapping(value = "/", params = "catId")
    public ResponseEntity<?> getQuizByCategory(
            @RequestParam Long catId,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Vui lòng đăng nhập.");
        }

        Category category = categoryService.getCategory(catId);

        if (category == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy Category");
        }

        List<Quiz> quizzes = quizService.getQuizByCategory(category);

        if (isAdmin(currentUser)) {
            return ResponseEntity.ok(quizzes);
        }

        if (isTeacher(currentUser)) {
            quizzes = quizzes.stream()
                    .filter(quiz -> canTeacherAccessQuiz(quiz, currentUser))
                    .collect(Collectors.toList());

            return ResponseEntity.ok(quizzes);
        }

        if (isStudent(currentUser)) {

            Set<Long> allowedQuizIds = getStudentActiveQuizzes(currentUser)
                    .stream()
                    .map(Quiz::getQuizId)
                    .collect(Collectors.toSet());

            quizzes = quizzes.stream()
                    .filter(quiz ->
                            allowedQuizIds.contains(quiz.getQuizId())
                    )
                    .collect(Collectors.toList());

            return ResponseEntity.ok(quizzes);
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("Bạn không có quyền xem Quiz");
    }

    // STUDENT LẤY DANH SÁCH QUIZ THEO LỚP
    @GetMapping("/class/{classId}")
    public ResponseEntity<?> getActiveQuizzesByClass(
            @PathVariable Long classId,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Không xác định được tài khoản đăng nhập");
        }

        if (!isStudent(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Chỉ sinh viên mới có quyền xem bài kiểm tra của lớp");
        }

        ClassRoom classRoom = classRoomService.getClassById(classId);

        if (classRoom == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy lớp học");
        }

        if (!classRoomService.isStudentInClass(
                classId,
                currentUser.getUserId())) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn chưa tham gia lớp học này");
        }

        List<Quiz> quizzes =
                quizService.getActiveQuizzesByClassId(classId);

        return ResponseEntity.ok(quizzes);
    }

    // CẬP NHẬT QUIZ
    @PutMapping("/{quizId}")
    public ResponseEntity<?> updateQuiz(
            @PathVariable Long quizId,
            @RequestBody Quiz quiz,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Quiz existingQuiz = quizService.getQuiz(quizId);

        if (existingQuiz == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy Quiz");
        }

        if (!isAdmin(currentUser)
                && !canTeacherAccessQuiz(existingQuiz, currentUser)) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền sửa Quiz này");
        }

        if (isTeacher(currentUser)) {

            if (quiz.getClassRoom() == null
                    || quiz.getClassRoom().getClassId() == null) {
                return ResponseEntity.badRequest()
                        .body("Bạn cần chọn lớp học cho Quiz");
            }

            ClassRoom classRoom = getAuthorizedClass(quiz, currentUser);

            if (classRoom == null) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Bạn không có quyền sử dụng lớp học này");
            }

            quiz.setClassRoom(classRoom);

        } else if (quiz.getClassRoom() != null) {

            ClassRoom classRoom = getAuthorizedClass(quiz, currentUser);

            if (classRoom == null) {
                return ResponseEntity.badRequest()
                        .body("Lớp học không tồn tại");
            }

            quiz.setClassRoom(classRoom);

        } else {
            quiz.setClassRoom(existingQuiz.getClassRoom());
        }

        quiz.setQuizId(quizId);
        quiz.setCreatedBy(existingQuiz.getCreatedBy());

        if (quiz.getCategory() == null) {
            quiz.setCategory(existingQuiz.getCategory());
        }

        return ResponseEntity.ok(quizService.updateQuiz(quiz));
    }

    // XÓA QUIZ
    @DeleteMapping("/{quizId}")
    public ResponseEntity<?> deleteQuiz(
            @PathVariable Long quizId,
            @AuthenticationPrincipal User currentUser) {

        Quiz quiz = quizService.getQuiz(quizId);

        if (quiz == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy Quiz");
        }

        if (!isAdmin(currentUser)
                && !isOwner(quiz, currentUser)) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền xóa Quiz này");
        }

        quizService.deleteQuiz(quizId);

        return ResponseEntity.ok(true);
    }
}
