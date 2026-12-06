package com.project.examportalbackend.models;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import javax.persistence.*;

@Entity
@Getter
@Setter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "quiz_result_details")
public class QuizResultDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "detail_id")
    private Long detailId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_res_id", nullable = false)
    private QuizResult quizResult;

    @Column(name = "question_id")
    private Long questionId;

    @Column(name = "question_content", columnDefinition = "TEXT")
    private String questionContent;

    @Column(name = "option1", columnDefinition = "TEXT")
    private String option1;

    @Column(name = "option2", columnDefinition = "TEXT")
    private String option2;

    @Column(name = "option3", columnDefinition = "TEXT")
    private String option3;

    @Column(name = "option4", columnDefinition = "TEXT")
    private String option4;

    @Column(name = "selected_answer")
    private String selectedAnswer;

    @Column(name = "selected_answer_text", columnDefinition = "TEXT")
    private String selectedAnswerText;

    @Column(name = "correct_answer")
    private String correctAnswer;

    @Column(name = "correct_answer_text", columnDefinition = "TEXT")
    private String correctAnswerText;

    @Column(name = "explanation", columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "difficulty")
    private String difficulty;

    @Column(name = "is_correct")
    private Boolean correct;
}