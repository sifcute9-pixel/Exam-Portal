package com.project.examportalbackend.models;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class QuizCreatorDTO {

    private Long userId;
    private String username;
    private String firstName;
    private String lastName;

    public QuizCreatorDTO(User user) {
        this.userId = user.getUserId();
        this.username = user.getUsername();
        this.firstName = user.getFirstName();
        this.lastName = user.getLastName();
    }
}