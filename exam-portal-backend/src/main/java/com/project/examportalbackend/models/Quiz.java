
package com.project.examportalbackend.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonAlias;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import javax.persistence.*;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Getter
@Setter
@ToString
@Table(name = "quizzes")
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long quizId;

    @Column(name = "title")
    private String title;

    @Column(name = "description", length = 5000)
    private String description;

    @JsonProperty("isActive")
    @JsonAlias({"iActive", "active"})
    @Column(name = "is_active")
    private boolean iActive;

    @Column(name = "max_attempts", nullable = false)
    private int maxAttempts = 0;

    @Column(name = "time_limit_minutes")
    private Integer timeLimitMinutes;

    @Column(name = "num_of_questions")
    private int numOfQuestions;

    @Column(name = "easy_questions")
    private int easyQuestions = 0;

    @Column(name = "medium_questions")
    private int mediumQuestions = 0;

    @Column(name = "hard_questions")
    private int hardQuestions = 0;

    // Giữ nguyên Category cũ
    @ManyToOne(fetch = FetchType.EAGER)
    private Category category;

    // Giáo viên tạo bài thi
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "created_by_user_id")
    @ToString.Exclude
    private User createdBy;

    // Lớp học chứa bài thi
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "class_id")
    @ToString.Exclude
    private ClassRoom classRoom;

    @OneToMany(mappedBy = "quiz", fetch = FetchType.EAGER,
            cascade = CascadeType.ALL)
    @JsonIgnore
    private Set<Question> questions = new HashSet<>();

    @OneToMany(mappedBy = "quiz", fetch = FetchType.EAGER,
            cascade = CascadeType.ALL)
    @JsonIgnore
    private List<QuizResult> quizResults = new ArrayList<>();
}
