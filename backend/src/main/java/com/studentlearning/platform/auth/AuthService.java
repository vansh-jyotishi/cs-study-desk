package com.studentlearning.platform.auth;

import java.time.Instant;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.studentlearning.platform.common.ApiException;
import com.studentlearning.platform.user.User;
import com.studentlearning.platform.user.UserDto;
import com.studentlearning.platform.user.UserRepository;

@Service
public class AuthService {

    private final UserRepository users;
    private final TokenService tokens;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthService(UserRepository users, TokenService tokens) {
        this.users = users;
        this.tokens = tokens;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = normalise(req.email());
        if (users.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists. Try logging in.");
        }
        User user = new User(req.name().trim(), email, encoder.encode(req.password()));
        user.setLastLoginAt(Instant.now());
        users.save(user);
        return new AuthResponse(tokens.issue(user.getId()), UserDto.from(user));
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        User user = users.findByEmail(normalise(req.email()))
                .filter(u -> encoder.matches(req.password(), u.getPasswordHash()))
                .orElseThrow(() -> ApiException.unauthorized("Wrong email or password."));
        user.setLastLoginAt(Instant.now());
        return new AuthResponse(tokens.issue(user.getId()), UserDto.from(user));
    }

    /** Reads "Authorization: Bearer <token>" and loads the user, or throws 401. */
    @Transactional(readOnly = true)
    public User requireUser(String authorizationHeader) {
        String token = null;
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            token = authorizationHeader.substring(7).trim();
        }
        long id = tokens.verify(token);
        return users.findById(id).orElseThrow(() -> ApiException.unauthorized("This account no longer exists."));
    }

    private static String normalise(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
