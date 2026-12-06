package com.project.examportalbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminUserDTO {

    private long userId;
    private String firstName;
    private String lastName;
    private String username;
    private String phoneNumber;
    private boolean active;
    private Set<String> roles;
}