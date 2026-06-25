package com.autodelovi.dto;

import com.autodelovi.model.Role;
import lombok.Data;

@Data
public class LoginResponse {
    private Long id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private Role role;
    private String token;
    private String message;
}
