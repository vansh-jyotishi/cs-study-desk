package com.studentlearning.platform.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Enter your name.") @Size(max = 80, message = "Name is too long.") String name,
        @NotBlank(message = "Enter your email.") @Email(message = "Enter a valid email address.") @Size(max = 160) String email,
        @NotBlank(message = "Choose a password.") @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters.") String password) {
}
