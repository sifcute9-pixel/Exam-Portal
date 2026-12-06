package com.project.examportalbackend.services.implementation;

import com.project.examportalbackend.models.QuizResult;
import com.project.examportalbackend.models.QuizResultDetail;

import com.project.examportalbackend.repository.QuizResultRepository;
import com.project.examportalbackend.repository.QuizResultDetailRepository;

import com.project.examportalbackend.services.QuizResultService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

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
    public boolean deleteQuizResult(Long quizResId) {

        if (!quizResultRepository.existsById(quizResId)) {
            return false;
        }

        quizResultRepository.deleteById(quizResId);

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