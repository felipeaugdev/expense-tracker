package com.felipeaugdev.dto;

import com.felipeaugdev.model.User;

public record UserSummary(Long id, String username, String role) {

    public static UserSummary from(User user) {
        return new UserSummary(user.getId(), user.getUsername(), user.getRole());
    }
}
