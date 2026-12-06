package com.project.examportalbackend.repository;

import com.project.examportalbackend.models.ClassRoom;
import com.project.examportalbackend.models.Category;
import com.project.examportalbackend.models.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface QuizRepository extends JpaRepository<Quiz, Long> {

    List<Quiz> findByCategory(Category category);

    List<Quiz> findByClassRoom(ClassRoom classRoom);

    @Query("SELECT q FROM Quiz q WHERE q.classRoom.classId = :classId AND q.iActive = true")
    List<Quiz> findActiveQuizzesByClassId(@Param("classId") Long classId);
}