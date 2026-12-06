package com.project.examportalbackend.services.implementation;

import com.project.examportalbackend.dto.AdminUserDTO;
import com.project.examportalbackend.dto.CreateUserRequest;
import com.project.examportalbackend.dto.UpdateUserRequest;
import com.project.examportalbackend.models.Role;
import com.project.examportalbackend.models.User;
import com.project.examportalbackend.repository.RoleRepository;
import com.project.examportalbackend.repository.UserRepository;
import com.project.examportalbackend.services.AdminUserService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class AdminUserServiceImpl implements AdminUserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<AdminUserDTO> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminUserDTO getUserById(long userId) {

        User user = findUserById(userId);

        return convertToDTO(user);
    }

    @Override
    public AdminUserDTO createUser(CreateUserRequest request) {

        if (request == null) {
            throw new IllegalArgumentException("Thông tin tài khoản không hợp lệ");
        }

        if (isBlank(request.getUsername())) {
            throw new IllegalArgumentException("Tên đăng nhập không được để trống");
        }

        if (isBlank(request.getPassword())) {
            throw new IllegalArgumentException("Mật khẩu không được để trống");
        }

        if (userRepository.existsByUsername(request.getUsername().trim())) {
            throw new IllegalArgumentException("Tên đăng nhập đã tồn tại");
        }

        Set<Role> roles = getRoles(request.getRoles());

        User user = new User();

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setUsername(request.getUsername().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setActive(true);
        user.setRoles(roles);

        User savedUser = userRepository.save(user);

        return convertToDTO(savedUser);
    }

    @Override
    public AdminUserDTO updateUser(
            long userId,
            UpdateUserRequest request,
            String currentAdminUsername
    ) {

        if (request == null) {
            throw new IllegalArgumentException("Thông tin cập nhật không hợp lệ");
        }

        User user = findUserById(userId);

        Set<Role> newRoles = getRoles(request.getRoles());

        boolean isCurrentAdmin =
                user.getUsername().equals(currentAdminUsername);

        boolean wasAdmin = hasRole(user, "ADMIN");
        boolean willBeAdmin = containsRole(newRoles, "ADMIN");

        // Không cho Admin tự hạ quyền
        if (isCurrentAdmin && wasAdmin && !willBeAdmin) {
            throw new IllegalArgumentException(
                    "Bạn không thể tự gỡ quyền ADMIN của chính mình"
            );
        }

        // Không cho hạ quyền Admin cuối cùng đang hoạt động
        if (user.isActive() && wasAdmin && !willBeAdmin) {
            ensureAnotherActiveAdminExists();
        }

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setRoles(newRoles);

        User updatedUser = userRepository.save(user);

        return convertToDTO(updatedUser);
    }

    @Override
    public AdminUserDTO updateUserStatus(
            long userId,
            boolean active,
            String currentAdminUsername
    ) {

        User user = findUserById(userId);

        // Không cho Admin tự khóa tài khoản
        if (!active
                && user.getUsername().equals(currentAdminUsername)) {

            throw new IllegalArgumentException(
                    "Bạn không thể tự khóa tài khoản của chính mình"
            );
        }

        // Không cho khóa Admin cuối cùng đang hoạt động
        if (!active && user.isActive() && hasRole(user, "ADMIN")) {
            ensureAnotherActiveAdminExists();
        }

        user.setActive(active);

        User updatedUser = userRepository.save(user);

        return convertToDTO(updatedUser);
    }

    private User findUserById(long userId) {

        return userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Không tìm thấy tài khoản có ID: " + userId
                        )
                );
    }

    private Set<Role> getRoles(Set<String> roleNames) {

        if (roleNames == null || roleNames.isEmpty()) {
            throw new IllegalArgumentException(
                    "Tài khoản phải có ít nhất một quyền"
            );
        }

        Set<Role> roles = new LinkedHashSet<>();

        for (String roleName : roleNames) {

            if (isBlank(roleName)) {
                throw new IllegalArgumentException("Tên quyền không hợp lệ");
            }

            String normalizedRole = roleName.trim().toUpperCase();

            Role role = roleRepository.findById(normalizedRole)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Quyền không tồn tại: " + normalizedRole
                            )
                    );

            roles.add(role);
        }

        return roles;
    }

    private boolean hasRole(User user, String roleName) {

        if (user.getRoles() == null) {
            return false;
        }

        return user.getRoles()
                .stream()
                .anyMatch(role ->
                        role.getRoleName().equalsIgnoreCase(roleName)
                );
    }

    private boolean containsRole(Set<Role> roles, String roleName) {

        return roles.stream()
                .anyMatch(role ->
                        role.getRoleName().equalsIgnoreCase(roleName)
                );
    }

    private void ensureAnotherActiveAdminExists() {

        long activeAdminCount =
                userRepository.countByIsActiveTrueAndRoles_RoleName("ADMIN");

        if (activeAdminCount <= 1) {
            throw new IllegalArgumentException(
                    "Không thể thực hiện vì hệ thống phải có ít nhất một Admin đang hoạt động"
            );
        }
    }

    private AdminUserDTO convertToDTO(User user) {

        Set<String> roleNames = new LinkedHashSet<>();

        if (user.getRoles() != null) {
            roleNames = user.getRoles()
                    .stream()
                    .map(Role::getRoleName)
                    .collect(Collectors.toCollection(LinkedHashSet::new));
        }

        return new AdminUserDTO(
                user.getUserId(),
                user.getFirstName(),
                user.getLastName(),
                user.getUsername(),
                user.getPhoneNumber(),
                user.isActive(),
                roleNames
        );
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}