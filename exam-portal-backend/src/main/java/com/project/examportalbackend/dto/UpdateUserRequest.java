package com.project.examportalbackend.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.Set;

@Getter
@Setter
public class UpdateUserRequest {

    private String firstName;
    private String lastName;
    private String phoneNumber;
    private Set<String> roles;
}