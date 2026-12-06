package com.project.examportalbackend.repository;

import com.project.examportalbackend.models.QuizResultDetail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuizResultDetailRepository
        extends JpaRepository<QuizResultDetail, Long> {

    List<QuizResultDetail>
    findByQuizResult_QuizResIdOrderByDetailIdAsc(Long quizResId);
}