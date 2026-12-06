
package com.project.examportalbackend.services.implementation;

import com.project.examportalbackend.models.ClassRoom;
import com.project.examportalbackend.models.Quiz;
import com.project.examportalbackend.models.User;

import com.project.examportalbackend.repository.ClassRoomRepository;
import com.project.examportalbackend.repository.QuizRepository;
import com.project.examportalbackend.repository.UserRepository;

import com.project.examportalbackend.services.ClassRoomService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class ClassRoomServiceImpl implements ClassRoomService {

    @Autowired
    private ClassRoomRepository classRoomRepository;

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    public List<ClassRoom> getAllClasses() {
        return classRoomRepository.findAll();
    }

    // Lấy lớp theo giảng viên được phân công.
    // Hỗ trợ lớp cũ chưa có teacher.
    @Override
    public List<ClassRoom> getClassesByTeacher(User teacher) {
        return classRoomRepository
            .findByTeacherOrTeacherIsNullAndCreatedBy(teacher, teacher);
    }

    @Override
    public ClassRoom getClassById(Long classId) {
        return classRoomRepository.findById(classId).orElse(null);
    }

    @Override
    public ClassRoom addClass(ClassRoom classRoom) {
        return classRoomRepository.save(classRoom);
    }

    @Override
    public ClassRoom updateClass(ClassRoom classRoom) {
        return classRoomRepository.save(classRoom);
    }

    @Override
    @Transactional
    public void deleteClass(Long classId) {

        ClassRoom classRoom = classRoomRepository.findById(classId)
            .orElseThrow(() ->
                new RuntimeException("Không tìm thấy lớp học")
            );

        // Bỏ liên kết lớp khỏi bài thi, không xóa bài thi
        List<Quiz> quizzes =
            quizRepository.findByClassRoom(classRoom);

        for (Quiz quiz : quizzes) {
            quiz.setClassRoom(null);
        }

        quizRepository.saveAll(quizzes);

        // Xóa quan hệ sinh viên - lớp
        classRoom.getStudents().clear();

        classRoomRepository.save(classRoom);

        // Xóa lớp
        classRoomRepository.delete(classRoom);
    }

    @Override
    public boolean existsByClassCode(String classCode) {
        return classRoomRepository.existsByClassCode(classCode);
    }

    @Override
    public boolean existsByClassCodeAndClassIdNot(
        String classCode,
        Long classId
    ) {
        return classRoomRepository
            .existsByClassCodeAndClassIdNot(classCode, classId);
    }

    // SINH VIÊN THAM GIA LỚP
    @Override
    @Transactional
    public ClassRoom joinClass(String classCode, User student) {

        ClassRoom classRoom = classRoomRepository
            .findByClassCode(classCode.trim())
            .orElseThrow(() ->
                new IllegalArgumentException("Mã lớp không tồn tại")
            );

        User managedStudent = userRepository.findById(student.getUserId())
            .orElseThrow(() ->
                new IllegalArgumentException("Không tìm thấy tài khoản sinh viên")
            );

        if (!managedStudent.isActive()) {
            throw new IllegalStateException(
                "Tài khoản của bạn hiện không hoạt động"
            );
        }

        if (classRoomRepository.existsByClassIdAndStudents_UserId(
                classRoom.getClassId(),
                managedStudent.getUserId())) {

            throw new IllegalStateException(
                "Bạn đã tham gia lớp học này"
            );
        }

        classRoom.getStudents().add(managedStudent);

        return classRoomRepository.save(classRoom);
    }

    // LẤY DANH SÁCH LỚP SINH VIÊN ĐÃ THAM GIA
    @Override
    @Transactional(readOnly = true)
    public List<ClassRoom> getClassesByStudent(User student) {
        return classRoomRepository
            .findByStudents_UserId(student.getUserId());
    }

    // SINH VIÊN RỜI KHỎI LỚP
    @Override
    @Transactional
    public void leaveClass(Long classId, User student) {

        ClassRoom classRoom = classRoomRepository.findById(classId)
            .orElseThrow(() ->
                new IllegalArgumentException("Không tìm thấy lớp học")
            );

        boolean removed = classRoom.getStudents().removeIf(
            member -> Objects.equals(
                member.getUserId(),
                student.getUserId()
            )
        );

        if (!removed) {
            throw new IllegalStateException(
                "Bạn chưa tham gia lớp học này"
            );
        }

        classRoomRepository.save(classRoom);
    }

    @Override
    public boolean isStudentInClass(
        Long classId,
        Long studentId
    ) {
        return classRoomRepository
            .existsByClassIdAndStudents_UserId(classId, studentId);
    }
}
