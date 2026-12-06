
package com.project.examportalbackend.repository;

import com.project.examportalbackend.models.QuizResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuizResultRepository extends JpaRepository<QuizResult, Long> {

    List<QuizResult> findByUserId(Long userId);

    // Đếm số lần một người dùng đã thi một đề
    long countByUserIdAndQuiz_QuizId(Long userId, Long quizId);
}
