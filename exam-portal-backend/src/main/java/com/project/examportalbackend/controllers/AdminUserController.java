
package com.project.examportalbackend.controllers;

import com.project.examportalbackend.dto.AdminUserDTO;
import com.project.examportalbackend.dto.CreateUserRequest;
import com.project.examportalbackend.dto.UpdateUserRequest;
import com.project.examportalbackend.services.AdminUserService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin
@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    @Autowired
    private AdminUserService adminUserService;

    // 1. Lấy danh sách tất cả tài khoản
    @GetMapping
    public ResponseEntity<List<AdminUserDTO>> getAllUsers() {
        return ResponseEntity.ok(adminUserService.getAllUsers());
    }

    // 2. Xem chi tiết tài khoản
    @GetMapping("/{userId}")
    public ResponseEntity<AdminUserDTO> getUserById(
            @PathVariable long userId
    ) {
        return ResponseEntity.ok(
                adminUserService.getUserById(userId)
        );
    }

    // 3. Tạo tài khoản mới
    @PostMapping
    public ResponseEntity<AdminUserDTO> createUser(
            @RequestBody CreateUserRequest request
    ) {
        AdminUserDTO createdUser =
                adminUserService.createUser(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(createdUser);
    }

    // 4. Cập nhật thông tin và quyền tài khoản
    @PutMapping("/{userId}")
    public ResponseEntity<AdminUserDTO> updateUser(
            @PathVariable long userId,
            @RequestBody UpdateUserRequest request,
            Authentication authentication
    ) {
        AdminUserDTO updatedUser =
                adminUserService.updateUser(
                        userId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity.ok(updatedUser);
    }

    // 5. Khóa hoặc mở khóa tài khoản
    @PatchMapping("/{userId}/status")
    public ResponseEntity<AdminUserDTO> updateUserStatus(
            @PathVariable long userId,
            @RequestParam boolean active,
            Authentication authentication
    ) {
        AdminUserDTO updatedUser =
                adminUserService.updateUserStatus(
                        userId,
                        active,
                        authentication.getName()
                );

        return ResponseEntity.ok(updatedUser);
    }
}
