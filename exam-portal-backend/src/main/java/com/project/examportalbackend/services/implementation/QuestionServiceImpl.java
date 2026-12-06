
package com.project.examportalbackend.services.implementation;

import com.project.examportalbackend.models.Question;
import com.project.examportalbackend.models.Quiz;
import com.project.examportalbackend.repository.QuestionRepository;
import com.project.examportalbackend.repository.QuizRepository;
import com.project.examportalbackend.services.QuestionService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class QuestionServiceImpl implements QuestionService {

    @Autowired
    QuestionRepository questionRepository;

    @Autowired
    QuizRepository quizRepository;

    @Override
    public Question addQuestion(Question question) {
        return questionRepository.save(question);
    }

    @Override
    public List<Question> getQuestions() {
        return questionRepository.findAll();
    }

    @Override
    public Question getQuestion(Long quesId) {
        return questionRepository.findById(quesId).orElse(null);
    }

    @Override
    public Question updateQuestion(Question question) {
        return questionRepository.save(question);
    }

    @Override
    public void deleteQuestion(Long questionId) {
        Question question = getQuestion(questionId);

        if (question != null) {
            questionRepository.delete(question);
        }
    }

    @Override
    public List<Question> getQuestionsByQuiz(Quiz quiz) {
        return questionRepository.findByQuiz(quiz);
    }

    /**
     * Lấy ngẫu nhiên câu hỏi từ ngân hàng câu hỏi của Quiz.
     *
     * Ví dụ:
     * Quiz có 40 câu trong ngân hàng.
     * Mỗi lượt thi yêu cầu 20 câu:
     * - EASY: 5
     * - MEDIUM: 10
     * - HARD: 5
     *
     * Kết quả: chọn ngẫu nhiên 20 câu theo cấu hình.
     */
    @Override
    public List<Question> getRandomQuestionsByQuiz(Long quizId) {

        // 1. Lấy Quiz
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Quiz not found: " + quizId
                        )
                );

        // 2. Lấy toàn bộ ngân hàng câu hỏi
        List<Question> questions =
                questionRepository.findByQuiz(quiz);

        if (questions == null || questions.isEmpty()) {
            throw new IllegalStateException(
                    "Đề kiểm tra chưa có câu hỏi."
            );
        }

        // 3. Lấy cấu hình số câu hỏi mỗi lượt thi
        int easyCount = Math.max(0, quiz.getEasyQuestions());
        int mediumCount = Math.max(0, quiz.getMediumQuestions());
        int hardCount = Math.max(0, quiz.getHardQuestions());

        int configuredTotal =
                easyCount + mediumCount + hardCount;

        int targetCount = quiz.getNumOfQuestions();

        // Hỗ trợ Quiz cũ chưa có numOfQuestions.
        if (targetCount <= 0) {
            targetCount = configuredTotal;
        }

        if (targetCount <= 0) {
            throw new IllegalStateException(
                    "Số câu hỏi mỗi lượt thi chưa được cấu hình."
            );
        }

        // 4. Trường hợp không cấu hình phân bố độ khó:
        // Lấy ngẫu nhiên targetCount câu từ toàn bộ ngân hàng.
        if (configuredTotal == 0) {

            if (questions.size() < targetCount) {
                throw new IllegalStateException(
                        "Ngân hàng hiện có "
                                + questions.size()
                                + " câu, nhưng đề thi yêu cầu "
                                + targetCount
                                + " câu."
                );
            }

            List<Question> shuffledQuestions =
                    new ArrayList<>(questions);

            Collections.shuffle(shuffledQuestions);

            return new ArrayList<>(
                    shuffledQuestions.subList(0, targetCount)
            );
        }

        // 5. Kiểm tra tổng số câu cấu hình có khớp không
        if (configuredTotal != targetCount) {
            throw new IllegalStateException(
                    "Tổng số câu theo độ khó ("
                            + configuredTotal
                            + ") không khớp với số câu mỗi lượt thi ("
                            + targetCount
                            + ")."
            );
        }

        // 6. Phân loại câu hỏi theo độ khó
        List<Question> easyQuestions =
                filterByDifficulty(questions, "EASY");

        List<Question> mediumQuestions =
                filterByDifficulty(questions, "MEDIUM");

        List<Question> hardQuestions =
                filterByDifficulty(questions, "HARD");

        // 7. Kiểm tra ngân hàng có đủ câu theo từng mức độ
        if (easyQuestions.size() < easyCount) {
            throw new IllegalStateException(
                    "Không đủ câu hỏi EASY. Cần "
                            + easyCount
                            + ", hiện có "
                            + easyQuestions.size()
                            + "."
            );
        }

        if (mediumQuestions.size() < mediumCount) {
            throw new IllegalStateException(
                    "Không đủ câu hỏi MEDIUM. Cần "
                            + mediumCount
                            + ", hiện có "
                            + mediumQuestions.size()
                            + "."
            );
        }

        if (hardQuestions.size() < hardCount) {
            throw new IllegalStateException(
                    "Không đủ câu hỏi HARD. Cần "
                            + hardCount
                            + ", hiện có "
                            + hardQuestions.size()
                            + "."
            );
        }

        // 8. Xáo trộn từng nhóm
        Collections.shuffle(easyQuestions);
        Collections.shuffle(mediumQuestions);
        Collections.shuffle(hardQuestions);

        // 9. Lấy đúng số câu theo cấu hình
        List<Question> result = new ArrayList<>();

        result.addAll(
                easyQuestions.subList(0, easyCount)
        );

        result.addAll(
                mediumQuestions.subList(0, mediumCount)
        );

        result.addAll(
                hardQuestions.subList(0, hardCount)
        );

        // 10. Xáo trộn thứ tự câu hỏi
        Collections.shuffle(result);

        return result;
    }

    /**
     * Lọc câu hỏi theo độ khó.
     */
    private List<Question> filterByDifficulty(
            List<Question> questions,
            String difficulty) {

        return questions.stream()
                .filter(question ->
                        question.getDifficulty() != null
                                && question.getDifficulty()
                                .trim()
                                .equalsIgnoreCase(difficulty)
                )
                .collect(Collectors.toList());
    }
}
