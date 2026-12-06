
package com.project.examportalbackend.controllers;

import com.project.examportalbackend.dto.AIAssistantRequest;
import com.project.examportalbackend.dto.AIAssistantResponse;
import com.project.examportalbackend.models.User;
import com.project.examportalbackend.services.AIAssistantService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai-assistant")
public class AIAssistantController {

    @Autowired
    private AIAssistantService aiAssistantService;

    @PreAuthorize("hasAuthority('USER')")
    @PostMapping("/chat")
    public ResponseEntity<?> chat(
            @RequestBody AIAssistantRequest request,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Vui lòng đăng nhập để sử dụng AI Assistant.");
        }

        if (request == null || request.getMessage() == null
                || request.getMessage().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Vui lòng nhập nội dung cần hỗ trợ.");
        }

        if (request.getMessage().length() > 3000) {
            return ResponseEntity.badRequest().body("Tin nhắn không được vượt quá 3000 ký tự.");
        }

        try {
            String reply = aiAssistantService.ask(request.getMessage().trim(), currentUser);
            return ResponseEntity.ok(new AIAssistantResponse(reply, "Exam Portal AI Assistant"));
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ex.getMessage());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }
}
