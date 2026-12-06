package com.project.examportalbackend.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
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
@Table(name = "class_rooms")
public class ClassRoom {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "class_id")
    private Long classId;

    @Column(name = "class_name", nullable = false)
    private String className;

    @Column(name = "class_code", nullable = false, unique = true)
    private String classCode;

    @Column(name = "description", length = 1000)
    private String description;

    @Column(name = "school_year")
    private String schoolYear;

    // Giảng viên hoặc Admin tạo lớp
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "created_by_user_id", nullable = false)
    @JsonIgnore
    @ToString.Exclude
    private User createdBy;

    // Giảng viên được phân công phụ trách lớp, độc lập với người tạo lớp
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "teacher_user_id")
    @JsonIgnoreProperties({"password", "roles", "classRooms", "joinedClasses"})
    @ToString.Exclude
    private User teacher;

    // Chỉ nhận teacherId từ request, không tạo cột riêng trong database
    @Transient
    private Long teacherId;

    // Các bài thi thuộc lớp
    @OneToMany(mappedBy = "classRoom")
    @JsonIgnore
    @ToString.Exclude
    private List<Quiz> quizzes = new ArrayList<>();

    // Danh sách sinh viên tham gia lớp
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "class_students",
        joinColumns = @JoinColumn(name = "class_id"),
        inverseJoinColumns = @JoinColumn(name = "student_id"),
        uniqueConstraints = @UniqueConstraint(
            columnNames = {"class_id", "student_id"}
        )
    )
    @JsonIgnore
    @ToString.Exclude
    private Set<User> students = new HashSet<>();
}