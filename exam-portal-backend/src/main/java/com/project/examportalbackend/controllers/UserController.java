
package com.project.examportalbackend.controllers;

import com.project.examportalbackend.models.User;
import com.project.examportalbackend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@CrossOrigin
@RestController
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(Authentication authentication) {
        User user = userRepository.findByUsername(
                authentication.getName()
        );

        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(createProfileResponse(user));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            Authentication authentication,
            @RequestBody Map<String, String> request
    ) {
        User user = userRepository.findByUsername(
                authentication.getName()
        );

        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        String firstName = request.get("firstName");
        String lastName = request.get("lastName");
        String phoneNumber = request.get("phoneNumber");

        if (firstName == null || firstName.trim().isEmpty()
                || lastName == null || lastName.trim().isEmpty()
                || phoneNumber == null || phoneNumber.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body("Họ, tên và số điện thoại không được để trống.");
        }

        user.setFirstName(firstName.trim());
        user.setLastName(lastName.trim());
        user.setPhoneNumber(phoneNumber.trim());

        User savedUser = userRepository.save(user);

        return ResponseEntity.ok(createProfileResponse(savedUser));
    }

    private Map<String, Object> createProfileResponse(User user) {
        Map<String, Object> result = new HashMap<>();

        result.put("userId", user.getUserId());
        result.put("firstName", user.getFirstName());
        result.put("lastName", user.getLastName());
        result.put("username", user.getUsername());
        result.put("phoneNumber", user.getPhoneNumber());
        result.put("active", user.isActive());
        result.put("roles", user.getRoles());

        return result;
    }
}
