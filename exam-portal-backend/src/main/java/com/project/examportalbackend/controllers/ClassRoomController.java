
package com.project.examportalbackend.controllers;

import com.project.examportalbackend.models.ClassRoom;
import com.project.examportalbackend.models.User;
import com.project.examportalbackend.repository.UserRepository;
import com.project.examportalbackend.services.ClassRoomService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@CrossOrigin
@RestController
@RequestMapping("/api/classroom")
public class ClassRoomController {

    @Autowired
    private ClassRoomService classRoomService;

    @Autowired
    private UserRepository userRepository;

    // KIỂM TRA ADMIN
    private boolean isAdmin(User user) {
        return user != null && user.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role -> role.equals("ADMIN"));
    }

    // KIỂM TRA TEACHER
    private boolean isTeacher(User user) {
        return user != null && user.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role -> role.equals("TEACHER"));
    }

    // KIỂM TRA STUDENT
    private boolean isStudent(User user) {
        return user != null && user.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role -> role.equals("USER"));
    }

    // KIỂM TRA QUYỀN QUẢN LÝ LỚP
    private boolean canManage(ClassRoom classRoom, User user) {
        if (classRoom == null || user == null) {
            return false;
        }

        if (isAdmin(user)) {
            return true;
        }

        return isTeacher(user) && (
                (classRoom.getTeacher() != null
                        && Objects.equals(
                                classRoom.getTeacher().getUserId(),
                                user.getUserId()
                        ))
                ||
                (classRoom.getTeacher() == null
                        && classRoom.getCreatedBy() != null
                        && Objects.equals(
                                classRoom.getCreatedBy().getUserId(),
                                user.getUserId()
                        ))
        );
    }

    // TÌM GIẢNG VIÊN ĐANG HOẠT ĐỘNG
    private User findActiveTeacher(Long teacherId) {
        if (teacherId == null) {
            return null;
        }

        User teacher = userRepository.findById(teacherId).orElse(null);

        if (teacher == null || !teacher.isActive() || !isTeacher(teacher)) {
            return null;
        }

        return teacher;
    }

    // ADMIN LẤY DANH SÁCH GIẢNG VIÊN
    @GetMapping("/teachers")
    public ResponseEntity<?> getActiveTeachers(
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (!isAdmin(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Chỉ Admin được xem danh sách giảng viên");
        }

        List<Map<String, Object>> result = new ArrayList<>();

        for (User teacher : userRepository.findAll()) {
            if (!teacher.isActive() || !isTeacher(teacher)) {
                continue;
            }

            Map<String, Object> item = new LinkedHashMap<>();

            item.put("userId", teacher.getUserId());
            item.put("firstName", teacher.getFirstName());
            item.put("lastName", teacher.getLastName());
            item.put("username", teacher.getUsername());

            result.add(item);
        }

        return ResponseEntity.ok(result);
    }

    // LẤY DANH SÁCH LỚP
    @GetMapping("/")
    public ResponseEntity<?> getAllClasses(
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (isAdmin(currentUser)) {
            return ResponseEntity.ok(classRoomService.getAllClasses());
        }

        if (isTeacher(currentUser)) {
            return ResponseEntity.ok(
                    classRoomService.getClassesByTeacher(currentUser)
            );
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("Bạn không có quyền xem danh sách lớp");
    }

    // TÌM KIẾM LỚP
    @GetMapping("/search")
    public ResponseEntity<?> searchClasses(
            @RequestParam(defaultValue = "") String keyword,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<ClassRoom> classes;

        if (isAdmin(currentUser)) {
            classes = classRoomService.getAllClasses();
        } else if (isTeacher(currentUser)) {
            classes = classRoomService.getClassesByTeacher(currentUser);
        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền tìm kiếm lớp");
        }

        String searchKeyword = keyword.trim().toLowerCase(Locale.ROOT);

        if (!searchKeyword.isEmpty()) {
            classes = classes.stream()
                    .filter(classRoom ->
                            (classRoom.getClassName() != null
                                    && classRoom.getClassName()
                                    .toLowerCase(Locale.ROOT)
                                    .contains(searchKeyword))
                            ||
                            (classRoom.getClassCode() != null
                                    && classRoom.getClassCode()
                                    .toLowerCase(Locale.ROOT)
                                    .contains(searchKeyword))
                    )
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(classes);
    }

    // LẤY CHI TIẾT LỚP
    @GetMapping("/{classId}")
    public ResponseEntity<?> getClassById(
            @PathVariable Long classId,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        ClassRoom classRoom = classRoomService.getClassById(classId);

        if (classRoom == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy lớp học");
        }

        // ADMIN VÀ TEACHER ĐƯỢC PHÂN CÔNG
        if (canManage(classRoom, currentUser)) {
            return ResponseEntity.ok(classRoom);
        }

        // STUDENT CHỈ ĐƯỢC XEM LỚP ĐÃ THAM GIA
        if (isStudent(currentUser)
        && classRoomService.isStudentInClass(
                classId, currentUser.getUserId())) {
    return ResponseEntity.ok(classRoom);
}

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("Bạn không có quyền truy cập lớp học này");
    }

    // THÊM LỚP
    @PostMapping("/")
    public ResponseEntity<?> addClass(
            @RequestBody ClassRoom classRoom,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Không xác định được tài khoản đăng nhập");
        }

        if (!isAdmin(currentUser) && !isTeacher(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền tạo lớp");
        }

        if (classRoom.getClassName() == null
                || classRoom.getClassName().trim().isEmpty()
                || classRoom.getClassCode() == null
                || classRoom.getClassCode().trim().isEmpty()) {

            return ResponseEntity.badRequest()
                    .body("Tên lớp và mã lớp không được để trống");
        }

        String classCode = classRoom.getClassCode().trim();

        if (classRoomService.existsByClassCode(classCode)) {
            return ResponseEntity.badRequest()
                    .body("Mã lớp đã tồn tại");
        }

        User assignedTeacher;

        if (isAdmin(currentUser)) {
            assignedTeacher = findActiveTeacher(classRoom.getTeacherId());

            if (assignedTeacher == null) {
                return ResponseEntity.badRequest()
                        .body("Vui lòng chọn giảng viên đang hoạt động phụ trách lớp");
            }
        } else {
            assignedTeacher = currentUser;
        }

        classRoom.setClassId(null);
        classRoom.setClassName(classRoom.getClassName().trim());
        classRoom.setClassCode(classCode);
        classRoom.setCreatedBy(currentUser);
        classRoom.setTeacher(assignedTeacher);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(classRoomService.addClass(classRoom));
    }

    // CẬP NHẬT LỚP
    @PutMapping("/{classId}")
    public ResponseEntity<?> updateClass(
            @PathVariable Long classId,
            @RequestBody ClassRoom classRoom,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        ClassRoom existingClass = classRoomService.getClassById(classId);

        if (existingClass == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy lớp học");
        }

        if (!canManage(existingClass, currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền sửa lớp học này");
        }

        if (classRoom.getClassName() == null
                || classRoom.getClassName().trim().isEmpty()
                || classRoom.getClassCode() == null
                || classRoom.getClassCode().trim().isEmpty()) {

            return ResponseEntity.badRequest()
                    .body("Tên lớp và mã lớp không được để trống");
        }

        String classCode = classRoom.getClassCode().trim();

        if (classRoomService.existsByClassCodeAndClassIdNot(
                classCode, classId)) {

            return ResponseEntity.badRequest()
                    .body("Mã lớp đã được sử dụng bởi lớp khác");
        }

        existingClass.setClassName(classRoom.getClassName().trim());
        existingClass.setClassCode(classCode);
        existingClass.setDescription(classRoom.getDescription());
        existingClass.setSchoolYear(classRoom.getSchoolYear());

        // CHỈ ADMIN ĐƯỢC THAY ĐỔI GIẢNG VIÊN
        if (isAdmin(currentUser)) {
            User assignedTeacher = findActiveTeacher(classRoom.getTeacherId());

            if (assignedTeacher == null) {
                return ResponseEntity.badRequest()
                        .body("Vui lòng chọn giảng viên đang hoạt động phụ trách lớp");
            }

            existingClass.setTeacher(assignedTeacher);
        }

        return ResponseEntity.ok(
                classRoomService.updateClass(existingClass)
        );
    }

    // XÓA LỚP
    @DeleteMapping("/{classId}")
    public ResponseEntity<?> deleteClass(
            @PathVariable Long classId,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        ClassRoom classRoom = classRoomService.getClassById(classId);

        if (classRoom == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy lớp học");
        }

        if (!canManage(classRoom, currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Bạn không có quyền xóa lớp học này");
        }

        classRoomService.deleteClass(classId);

        return ResponseEntity.ok("Xóa lớp học thành công");
    }

    // SINH VIÊN THAM GIA LỚP BẰNG MÃ LỚP
    @PostMapping("/join")
    public ResponseEntity<?> joinClass(
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Không xác định được tài khoản đăng nhập");
        }

        if (!isStudent(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Chỉ sinh viên mới được tham gia lớp bằng mã lớp");
        }

        String classCode = request.get("classCode");

        if (classCode == null || classCode.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body("Vui lòng nhập mã lớp");
        }

        try {
            ClassRoom classRoom =
                    classRoomService.joinClass(classCode, currentUser);

            return ResponseEntity.ok(classRoom);

        } catch (IllegalArgumentException | IllegalStateException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    // LẤY DANH SÁCH LỚP SINH VIÊN ĐÃ THAM GIA
    @GetMapping("/my")
    public ResponseEntity<?> getMyClasses(
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (!isStudent(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Chỉ sinh viên mới được xem danh sách lớp cá nhân");
        }

        return ResponseEntity.ok(
                classRoomService.getClassesByStudent(currentUser)
        );
    }

    // SINH VIÊN RỜI KHỎI LỚP
    @DeleteMapping("/{classId}/leave")
    public ResponseEntity<?> leaveClass(
            @PathVariable Long classId,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (!isStudent(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Chỉ sinh viên mới được rời lớp");
        }

        try {
            classRoomService.leaveClass(classId, currentUser);

            return ResponseEntity.ok("Rời lớp thành công");

        } catch (IllegalArgumentException | IllegalStateException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }
}
