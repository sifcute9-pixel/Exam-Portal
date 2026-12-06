package com.project.examportalbackend.services;

import com.project.examportalbackend.models.User;

public interface AIAssistantService {
    String ask(String message, User currentUser);
}
