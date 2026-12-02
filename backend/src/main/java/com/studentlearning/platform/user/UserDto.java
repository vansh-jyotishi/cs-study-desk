package com.studentlearning.platform.user;

import java.time.Instant;

/** What the API returns about a user. Never includes the password hash. */
public record UserDto(Long id, String name, String email, Instant createdAt) {

    public static UserDto from(User u) {
        return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getCreatedAt());
    }
}
