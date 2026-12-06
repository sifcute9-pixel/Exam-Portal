package com.project.examportalbackend.controllers;

import com.project.examportalbackend.models.ClassRoom;
import com.project.examportalbackend.models.User;
import com.project.examportalbackend.services.ClassRoomService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * API dành cho trang "Sinh viên" của giảng viên.
 *
 * Controller này được tách riêng để không làm thay đổi ClassRoomController.
 * Đường dẫn có 2 cấp (/students/overview) nên SecurityConfig hiện tại đã
 * tự giới hạn cho ADMIN và TEACHER thông qua rule GET /api/classroom/**.
 */
@CrossOrigin
@RestController
@RequestMapping("/api/classroom")
public class TeacherStudentController {

    @Autowired
    private ClassRoomService classRoomService;

    private boolean hasAuthority(User user, String authority) {
        return user != null && user.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role -> role.equals(authority));
    }

    private String safe(String value) {
        return value == null ? "" : value.toLowerCase();
    }

    // LẤY DANH SÁCH SINH VIÊN THEO TỪNG LỚP CỦA GIẢNG VIÊN
    @GetMapping("/students/overview")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getStudentsOverview(
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<ClassRoom> classes;

        if (hasAuthority(currentUser, "ADMIN")) {
            classes = classRoomService.getAllClasses();
        } else if (hasAuthority(currentUser, "TEACHER")) {
            classes = classRoomService.getClassesByTeacher(currentUser);
        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền xem danh sách sinh viên");
        }

        Comparator<User> studentOrder = Comparator
                .comparing((User student) -> safe(student.getLastName()))
                .thenComparing(student -> safe(student.getFirstName()))
                .thenComparing(student -> safe(student.getUsername()));

        List<Map<String, Object>> result = new ArrayList<>();

        for (ClassRoom classRoom : classes) {
            List<User> students =
                    new ArrayList<>(classRoom.getStudents());

            students.sort(studentOrder);

            List<Map<String, Object>> studentItems = new ArrayList<>();

            for (User student : students) {
                Map<String, Object> studentItem = new LinkedHashMap<>();

                studentItem.put("userId", student.getUserId());
                studentItem.put("firstName", student.getFirstName());
                studentItem.put("lastName", student.getLastName());
                studentItem.put("username", student.getUsername());
                studentItem.put("phoneNumber", student.getPhoneNumber());
                studentItem.put("active", student.isActive());

                studentItems.add(studentItem);
            }

            Map<String, Object> classItem = new LinkedHashMap<>();

            classItem.put("classId", classRoom.getClassId());
            classItem.put("className", classRoom.getClassName());
            classItem.put("classCode", classRoom.getClassCode());
            classItem.put("schoolYear", classRoom.getSchoolYear());
            classItem.put("studentCount", studentItems.size());
            classItem.put("students", studentItems);

            result.add(classItem);
        }

        return ResponseEntity.ok(result);
    }
}