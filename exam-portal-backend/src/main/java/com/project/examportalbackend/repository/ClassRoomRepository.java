
package com.project.examportalbackend.repository;

import com.project.examportalbackend.models.ClassRoom;
import com.project.examportalbackend.models.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ClassRoomRepository
        extends JpaRepository<ClassRoom, Long> {

    // Lấy lớp theo giảng viên được phân công.
    // Nếu lớp cũ chưa có teacher thì dùng createdBy làm dự phòng.
    List<ClassRoom> findByTeacherOrTeacherIsNullAndCreatedBy(
        User teacher,
        User createdBy
    );

    boolean existsByClassCode(String classCode);

    Optional<ClassRoom> findByClassCode(String classCode);

    List<ClassRoom> findByClassNameContainingIgnoreCase(String className);

    boolean existsByClassCodeAndClassIdNot(
        String classCode,
        Long classId
    );

    // Lấy các lớp sinh viên đã tham gia
    List<ClassRoom> findByStudents_UserId(Long studentId);

    // Kiểm tra sinh viên đã tham gia lớp chưa
    boolean existsByClassIdAndStudents_UserId(
        Long classId,
        Long studentId
    );
}
