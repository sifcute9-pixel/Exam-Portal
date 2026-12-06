package com.project.examportalbackend.services;

import com.project.examportalbackend.models.QuizResult;
import com.project.examportalbackend.models.QuizResultDetail;

import java.util.List;

public interface QuizResultService {

    long countAttempts(Long userId, Long quizId);

    boolean deleteQuizResult(Long quizResId);

    QuizResult addQuizResult(QuizResult quizResult);

    List<QuizResult> getQuizResults();

    List<QuizResult> getQuizResultsByUser(Long userId);

    QuizResult getQuizResultById(Long quizResId);

    void addQuizResultDetails(List<QuizResultDetail> details);

    List<QuizResultDetail> getQuizResultDetails(Long quizResId);
}