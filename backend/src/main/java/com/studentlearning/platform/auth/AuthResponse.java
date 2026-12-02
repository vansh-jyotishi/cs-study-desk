package com.studentlearning.platform.auth;

import com.studentlearning.platform.user.UserDto;

/** Returned after sign up or log in. The frontend sends the token back as "Authorization: Bearer <token>". */
public record AuthResponse(String token, UserDto user) {
}
