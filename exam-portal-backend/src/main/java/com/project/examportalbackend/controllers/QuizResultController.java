package com.project.examportalbackend.controllers;

import com.project.examportalbackend.models.ClassRoom;
import com.project.examportalbackend.models.Question;
import com.project.examportalbackend.models.Quiz;
import com.project.examportalbackend.models.QuizResult;
import com.project.examportalbackend.models.QuizResultDetail;
import com.project.examportalbackend.models.QuizSubmissionRequest;
import com.project.examportalbackend.models.User;

import com.project.examportalbackend.repository.UserRepository;

import com.project.examportalbackend.services.QuestionService;
import com.project.examportalbackend.services.QuizResultService;
import com.project.examportalbackend.services.QuizService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@CrossOrigin
@RestController
@RequestMapping("/api/quizResult")
public class QuizResultController {

    @Autowired
    private QuestionService questionService;

    @Autowired
    private QuizService quizService;

    @Autowired
    private QuizResultService quizResultService;

    @Autowired
    private UserRepository userRepository;

    /**
     * Nộp bài và chấm điểm tự động.
     * Điểm tối đa: 10.
     *
     * Lưu kết quả và chi tiết câu hỏi trong cùng giao dịch.
     */
    @Transactional
    @PostMapping(value = "/submit", params = {"userId", "quizId"})
    public ResponseEntity<?> submitQuiz(
            @RequestParam Long userId,
            @RequestParam Long quizId,
            @RequestBody QuizSubmissionRequest request,
            @AuthenticationPrincipal User currentUser) {

        // 1. Xác thực người dùng
        if (currentUser == null
                || !Objects.equals(currentUser.getUserId(), userId)) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Không có quyền nộp bài cho tài khoản này.");
        }

        // 2. Kiểm tra đề thi
        Quiz quiz = quizService.getQuiz(quizId);

        if (quiz == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy đề thi.");
        }

        // 3. Kiểm tra dữ liệu
        if (request == null
                || request.getQuestionIds() == null
                || request.getQuestionIds().isEmpty()) {

            return ResponseEntity.badRequest()
                    .body("Danh sách câu hỏi không hợp lệ.");
        }

        List<Long> questionIds = request.getQuestionIds();

        // 4. Kiểm tra ID trùng lặp hoặc null
        Set<Long> uniqueIds = new HashSet<>(questionIds);

        if (uniqueIds.contains(null)
                || uniqueIds.size() != questionIds.size()) {

            return ResponseEntity.badRequest()
                    .body("Danh sách câu hỏi chứa ID không hợp lệ hoặc bị trùng.");
        }

        // 5. Kiểm tra số câu hỏi thực tế
        if (quiz.getNumOfQuestions() > 0
                && questionIds.size() != quiz.getNumOfQuestions()) {

            return ResponseEntity.badRequest()
                    .body("Số lượng câu hỏi không khớp với cấu hình đề thi.");
        }

        // 6. Kiểm tra giới hạn lượt thi
        int maxAttempts = quiz.getMaxAttempts();

        if (maxAttempts > 0) {

            long attempts = quizResultService.countAttempts(
                    userId, quizId
            );

            if (attempts >= maxAttempts) {
                return ResponseEntity.badRequest()
                        .body("Bạn đã hết số lượt thi cho phép.");
            }
        }

        Map<String, String> answers =
                request.getAnswers() != null
                        ? request.getAnswers()
                        : Collections.emptyMap();

        int correctAnswers = 0;

        // 7. Lấy đáp án đúng từ Database và chấm bài
        for (Long questionId : questionIds) {

            Question question =
                    questionService.getQuestion(questionId);

            if (question == null
                    || question.getQuiz() == null
                    || !quizId.equals(
                            question.getQuiz().getQuizId())) {

                return ResponseEntity.badRequest()
                        .body("Có câu hỏi không thuộc đề thi này.");
            }

            String submittedAnswer =
                    answers.get(String.valueOf(questionId));

            String correctAnswer = question.getAnswer();

            String submittedAnswerText =
                    getAnswerContent(question, submittedAnswer);

            String correctAnswerText =
                    getAnswerContent(question, correctAnswer);

            // Bỏ trống hoặc sai đều không được điểm
            if (submittedAnswerText != null
                    && correctAnswerText != null
                    && correctAnswerText.equalsIgnoreCase(
                            submittedAnswerText)) {

                correctAnswers++;
            }
        }

        // 8. Công thức tính điểm thang 10
        int totalQuestions = questionIds.size();

        double score = (
                correctAnswers * 10.0
        ) / totalQuestions;

        float finalScore = BigDecimal.valueOf(score)
                .setScale(2, RoundingMode.HALF_UP)
                .floatValue();

        // 9. Lưu kết quả
        QuizResult result = new QuizResult();

        result.setUserId(userId);
        result.setQuiz(quiz);
        result.setTotalObtainedMarks(finalScore);

        // Lưu thời gian làm bài
        result.setRemainingTimeSeconds(
                request.getRemainingTimeSeconds()
        );

        result.setTotalTimeSeconds(
                request.getTotalTimeSeconds()
        );

        ZonedDateTime now = ZonedDateTime.now(
                ZoneId.of("Asia/Ho_Chi_Minh")
        );

        result.setAttemptDatetime(
                now.format(
                        DateTimeFormatter.ofPattern(
                                "yyyy-MM-dd HH:mm:ss"
                        )
                )
        );

        QuizResult savedResult =
                quizResultService.addQuizResult(result);

        // 10. Lưu bản chụp chi tiết từng câu hỏi của lượt thi
        List<QuizResultDetail> details = new ArrayList<>();

        for (Long questionId : questionIds) {

            Question question =
                    questionService.getQuestion(questionId);

            String selectedAnswer =
                    answers.get(String.valueOf(questionId));

            String correctAnswer = question.getAnswer();

            String selectedAnswerText =
                    getAnswerContent(question, selectedAnswer);

            String correctAnswerText =
                    getAnswerContent(question, correctAnswer);

            QuizResultDetail detail = new QuizResultDetail();

            detail.setQuizResult(savedResult);
            detail.setQuestionId(questionId);
            detail.setQuestionContent(question.getContent());

            detail.setOption1(question.getOption1());
            detail.setOption2(question.getOption2());
            detail.setOption3(question.getOption3());
            detail.setOption4(question.getOption4());

            detail.setSelectedAnswer(selectedAnswer);
            detail.setSelectedAnswerText(selectedAnswerText);

            detail.setCorrectAnswer(correctAnswer);
            detail.setCorrectAnswerText(correctAnswerText);

            detail.setExplanation(question.getExplanation());

            detail.setDifficulty(
                    question.getDifficulty() != null
                            ? question.getDifficulty().toString()
                            : null
            );

            boolean isCorrect =
                    selectedAnswerText != null
                            && correctAnswerText != null
                            && correctAnswerText.equalsIgnoreCase(
                                    selectedAnswerText
                            );

            detail.setCorrect(isCorrect);

            details.add(detail);
        }

        quizResultService.addQuizResultDetails(details);

        return ResponseEntity.ok(savedResult);
    }

    /**
     * Kiểm tra số lượt thi còn lại của sinh viên.
     */
    @GetMapping("/attempts")
    public ResponseEntity<?> checkAttempts(
            @RequestParam Long userId,
            @RequestParam Long quizId,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Vui lòng đăng nhập.");
        }

        if (!Objects.equals(currentUser.getUserId(), userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền kiểm tra lượt thi này.");
        }

        Quiz quiz = quizService.getQuiz(quizId);

        if (quiz == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy đề thi.");
        }

        long attemptsUsed = quizResultService.countAttempts(
                userId, quizId
        );

        int maxAttempts = quiz.getMaxAttempts();

        Map<String, Object> response = new HashMap<>();

        response.put("maxAttempts", maxAttempts);
        response.put("attemptsUsed", attemptsUsed);

        if (maxAttempts <= 0) {
            response.put("allowed", true);
            response.put("remainingAttempts", -1);
        } else {
            long remaining = Math.max(
                    0, maxAttempts - attemptsUsed
            );

            response.put("allowed", remaining > 0);
            response.put("remainingAttempts", remaining);
        }

        return ResponseEntity.ok(response);
    }

    /**
     * Lấy kết quả thi của một người dùng.
     */
    @GetMapping(value = "/", params = "userId")
    public ResponseEntity<?> getQuizResults(
            @RequestParam Long userId,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Vui lòng đăng nhập.");
        }

        if (!Objects.equals(currentUser.getUserId(), userId)
                && !isAdmin(currentUser)) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền xem kết quả này.");
        }

        List<QuizResult> results =
                quizResultService.getQuizResultsByUser(userId);

        results.sort(
                Comparator.comparing(
                        QuizResult::getQuizResId,
                        Comparator.nullsLast(Comparator.reverseOrder())
                )
        );

        return ResponseEntity.ok(results);
    }

    /**
     * Admin xem toàn bộ kết quả.
     *
     * Mỗi phần tử giữ nguyên các trường cũ của QuizResult và bổ sung thêm:
     * studentName, className, quizId, quizTitle, teacherName, timeSpentSeconds
     * để trang quản lý kết quả hiển thị đầy đủ thông tin.
     */
    @GetMapping("/all")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getAllQuizResults(
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null || !isAdmin(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền truy cập.");
        }

        List<QuizResult> results =
                quizResultService.getQuizResults();

        results.sort(
                Comparator.comparing(
                        QuizResult::getQuizResId,
                        Comparator.nullsLast(Comparator.reverseOrder())
                )
        );

        // Lấy một lần toàn bộ sinh viên liên quan để tránh truy vấn lặp lại
        Set<Long> userIds = new HashSet<>();

        for (QuizResult result : results) {
            if (result.getUserId() != null) {
                userIds.add(result.getUserId());
            }
        }

        Map<Long, User> usersById = new HashMap<>();

        for (User student : userRepository.findAllById(userIds)) {
            usersById.put(student.getUserId(), student);
        }

        List<Map<String, Object>> response = new ArrayList<>();

        for (QuizResult result : results) {

            Map<String, Object> item = new LinkedHashMap<>();

            item.put("quizResId", result.getQuizResId());
            item.put("userId", result.getUserId());
            item.put("totalObtainedMarks", result.getTotalObtainedMarks());
            item.put("attemptDatetime", result.getAttemptDatetime());
            item.put("remainingTimeSeconds", result.getRemainingTimeSeconds());
            item.put("totalTimeSeconds", result.getTotalTimeSeconds());

            // Thời gian thực tế đã làm = tổng thời gian - thời gian còn lại
            Integer total = result.getTotalTimeSeconds();
            Integer remaining = result.getRemainingTimeSeconds();

            item.put(
                    "timeSpentSeconds",
                    total != null && remaining != null
                            ? Math.max(0, total - remaining)
                            : null
            );

            // Thông tin sinh viên
            User student = result.getUserId() != null
                    ? usersById.get(result.getUserId())
                    : null;

            item.put("studentName", buildDisplayName(student));
            item.put(
                    "studentUsername",
                    student != null ? student.getUsername() : null
            );

            // Thông tin đề thi, lớp học, giảng viên
            Quiz quiz = result.getQuiz();

            item.put("quizId", quiz != null ? quiz.getQuizId() : null);
            item.put("quizTitle", quiz != null ? quiz.getTitle() : null);

            ClassRoom classRoom =
                    quiz != null ? quiz.getClassRoom() : null;

            item.put(
                    "className",
                    classRoom != null ? classRoom.getClassName() : null
            );

            // Ưu tiên người tạo đề, nếu không có thì lấy giảng viên phụ trách lớp
            User teacher = null;

            if (quiz != null && quiz.getCreatedBy() != null) {
                teacher = quiz.getCreatedBy();
            } else if (classRoom != null) {
                teacher = classRoom.getTeacher();
            }

            item.put("teacherName", buildDisplayName(teacher));

            response.add(item);
        }

        return ResponseEntity.ok(response);
    }

    /**
     * Admin xóa một lượt thi (kèm toàn bộ chi tiết câu hỏi của lượt đó).
     */
    @DeleteMapping("/{quizResId}")
    public ResponseEntity<?> deleteQuizResult(
            @PathVariable Long quizResId,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null || !isAdmin(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền xóa lượt thi.");
        }

        boolean deleted = quizResultService.deleteQuizResult(quizResId);

        if (!deleted) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy lượt thi.");
        }

        return ResponseEntity.ok("Đã xóa lượt thi.");
    }

    /**
     * Sinh viên xem lại chi tiết một lượt thi.
     */
    @GetMapping("/{quizResId}/details")
    public ResponseEntity<?> getQuizResultDetails(
            @PathVariable Long quizResId,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Vui lòng đăng nhập.");
        }

        QuizResult result =
                quizResultService.getQuizResultById(quizResId);

        if (result == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy lượt thi.");
        }

        // Sinh viên chỉ được xem lượt thi của chính mình.
        if (!isAdmin(currentUser)
                && !Objects.equals(
                        result.getUserId(),
                        currentUser.getUserId()
                )) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền xem lượt thi này.");
        }

        List<QuizResultDetail> details =
                quizResultService.getQuizResultDetails(quizResId);

        List<Map<String, Object>> response = new ArrayList<>();

        for (QuizResultDetail detail : details) {

            Map<String, Object> item = new LinkedHashMap<>();

            item.put("detailId", detail.getDetailId());
            item.put("questionId", detail.getQuestionId());
            item.put("questionContent", detail.getQuestionContent());

            item.put("option1", detail.getOption1());
            item.put("option2", detail.getOption2());
            item.put("option3", detail.getOption3());
            item.put("option4", detail.getOption4());

            item.put("selectedAnswer", detail.getSelectedAnswer());
            item.put("selectedAnswerText", detail.getSelectedAnswerText());

            item.put("correctAnswer", detail.getCorrectAnswer());
            item.put("correctAnswerText", detail.getCorrectAnswerText());

            item.put("explanation", detail.getExplanation());
            item.put("difficulty", detail.getDifficulty());
            item.put("correct", detail.getCorrect());

            response.add(item);
        }

        return ResponseEntity.ok(response);
    }

    /**
     * Chuyển mã đáp án thành nội dung đáp án.
     */
    private String getAnswerContent(
            Question question,
            String answer) {

        if (answer == null) {
            return null;
        }

        String value = answer.trim();

        switch (value.toLowerCase()) {
            case "option1":
                return question.getOption1();

            case "option2":
                return question.getOption2();

            case "option3":
                return question.getOption3();

            case "option4":
                return question.getOption4();

            default:
                return value;
        }
    }

    /**
     * Ghép họ và tên hiển thị, nếu thiếu thì dùng tên đăng nhập.
     */
    private String buildDisplayName(User user) {

        if (user == null) {
            return null;
        }

        StringBuilder name = new StringBuilder();

        if (user.getFirstName() != null
                && !user.getFirstName().trim().isEmpty()) {
            name.append(user.getFirstName().trim());
        }

        if (user.getLastName() != null
                && !user.getLastName().trim().isEmpty()) {

            if (name.length() > 0) {
                name.append(" ");
            }

            name.append(user.getLastName().trim());
        }

        if (name.length() == 0) {
            return user.getUsername();
        }

        return name.toString();
    }

    /**
     * Kiểm tra người dùng có quyền Admin hay không.
     */
    private boolean isAdmin(User user) {

        return user.getAuthorities().stream()
                .anyMatch(a -> "ADMIN".equals(a.getAuthority()));
    }
}