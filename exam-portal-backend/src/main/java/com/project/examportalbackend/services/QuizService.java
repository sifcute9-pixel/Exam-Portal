package com.project.examportalbackend.services;

import com.project.examportalbackend.models.Category;
import com.project.examportalbackend.models.Quiz;
import com.project.examportalbackend.models.User;

import java.util.List;

public interface QuizService {

    Quiz addQuiz(Quiz quiz);

    Quiz addQuiz(Quiz quiz, User creator);

    List<Quiz> getQuizzes();

    Quiz getQuiz(Long quizId);

    Quiz updateQuiz(Quiz quiz);

    void deleteQuiz(Long quizId);

    // Lấy Quiz theo Category
    List<Quiz> getQuizByCategory(Category category);

    // Lấy các bài kiểm tra đang hoạt động theo lớp
    List<Quiz> getActiveQuizzesByClassId(Long classId);
}