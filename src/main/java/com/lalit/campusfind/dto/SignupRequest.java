package com.lalit.campusfind.dto;

import jakarta.validation.constraints.*;

public record SignupRequest(
        @NotBlank(message = "Enter your name") @Size(max = 80, message = "Use 80 characters or fewer") String fullName,
        @NotBlank(message = "Enter your email") @Email(message = "Enter a valid email") @Size(max = 150, message = "Use 150 characters or fewer") String email,
        // BCrypt reads only the first 72 bytes
        @NotNull(message = "Choose a password") @Size(min = 8, max = 72, message = "Use 8 to 72 characters") String password,
        @NotBlank(message = "Enter your phone number") @Pattern(regexp = "\\+?[0-9 ]{10,15}", message = "Enter a 10 digit phone number") String phone) {
}
