
package com.project.examportalbackend.services;

import com.project.examportalbackend.models.ClassRoom;
import com.project.examportalbackend.models.User;

import java.util.List;

public interface ClassRoomService {

    List<ClassRoom> getAllClasses();

    List<ClassRoom> getClassesByTeacher(User teacher);

    ClassRoom getClassById(Long classId);

    ClassRoom addClass(ClassRoom classRoom);

    ClassRoom updateClass(ClassRoom classRoom);

    void deleteClass(Long classId);

    boolean existsByClassCode(String classCode);

    boolean existsByClassCodeAndClassIdNot(
        String classCode,
        Long classId
    );

    // Sinh viên tham gia lớp bằng mã lớp
    ClassRoom joinClass(String classCode, User student);

    // Sinh viên xem các lớp đã tham gia
    List<ClassRoom> getClassesByStudent(User student);

    // Sinh viên rời khỏi lớp
    void leaveClass(Long classId, User student);

    // Kiểm tra sinh viên đã tham gia lớp
    boolean isStudentInClass(Long classId, Long studentId);
}
