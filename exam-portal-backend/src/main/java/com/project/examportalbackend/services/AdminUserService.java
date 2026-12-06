package com.project.examportalbackend.services;

import com.project.examportalbackend.dto.AdminUserDTO;
import com.project.examportalbackend.dto.CreateUserRequest;
import com.project.examportalbackend.dto.UpdateUserRequest;

import java.util.List;

public interface AdminUserService {

    List<AdminUserDTO> getAllUsers();

    AdminUserDTO getUserById(long userId);

    AdminUserDTO createUser(CreateUserRequest request);

    AdminUserDTO updateUser(
            long userId,
            UpdateUserRequest request,
            String currentAdminUsername
    );

    AdminUserDTO updateUserStatus(
            long userId,
            boolean active,
            String currentAdminUsername
    );
}