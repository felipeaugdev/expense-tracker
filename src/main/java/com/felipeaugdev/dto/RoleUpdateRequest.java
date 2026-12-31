package com.felipeaugdev.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record RoleUpdateRequest(
        @NotBlank(message = "Role is required") @Pattern(regexp = "USER|ADMIN", message = "Role must be USER or ADMIN") String role) {
}
