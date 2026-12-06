package com.project.examportalbackend.services.implementation;

import com.project.examportalbackend.models.QuizResult;
import com.project.examportalbackend.models.QuizResultDetail;

import com.project.examportalbackend.repository.QuizResultRepository;
import com.project.examportalbackend.repository.QuizResultDetailRepository;

import com.project.examportalbackend.services.QuizResultService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class QuizResultServiceImpl implements QuizResultService {

    @Autowired
    private QuizResultRepository quizResultRepository;

    @Autowired
    private QuizResultDetailRepository quizResultDetailRepository;

    @Override
    public QuizResult addQuizResult(QuizResult quizResult) {
        return quizResultRepository.save(quizResult);
    }

    @Override
    public List<QuizResult> getQuizResults() {
        return quizResultRepository.findAll();
    }

    @Override
    public List<QuizResult> getQuizResultsByUser(Long userId) {
        return quizResultRepository.findByUserId(userId);
    }

    @Override
    public long countAttempts(Long userId, Long quizId) {
        return quizResultRepository.countByUserIdAndQuiz_QuizId(
                userId, quizId
        );
    }

    @Override
    @Transactional
    public boolean deleteQuizResult(Long quizResId) {

        QuizResult result =
                quizResultRepository.findById(quizResId).orElse(null);

        if (result == null) {
            return false;
        }

        // Xóa chi tiết từng câu hỏi trước để không vi phạm khóa ngoại
        List<QuizResultDetail> details =
                quizResultDetailRepository
                        .findByQuizResult_QuizResIdOrderByDetailIdAsc(
                                quizResId
                        );

        if (!details.isEmpty()) {
            quizResultDetailRepository.deleteAll(details);
        }

        // Quiz đang cascade ALL tới danh sách kết quả, nên phải gỡ lượt thi
        // khỏi danh sách đó, nếu không Hibernate sẽ khôi phục lại bản ghi.
        if (result.getQuiz() != null
                && result.getQuiz().getQuizResults() != null) {

            result.getQuiz().getQuizResults().remove(result);
        }

        quizResultRepository.delete(result);

        return true;
    }

    @Override
    public QuizResult getQuizResultById(Long quizResId) {
        return quizResultRepository.findById(quizResId).orElse(null);
    }

    @Override
    public void addQuizResultDetails(List<QuizResultDetail> details) {

        if (details != null && !details.isEmpty()) {
            quizResultDetailRepository.saveAll(details);
        }
    }

    @Override
    public List<QuizResultDetail> getQuizResultDetails(Long quizResId) {

        return quizResultDetailRepository
                .findByQuizResult_QuizResIdOrderByDetailIdAsc(quizResId);
    }
}