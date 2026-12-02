package com.studentlearning.platform.progress;

import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.studentlearning.platform.auth.AuthService;

import jakarta.validation.Valid;

/** Test results for the logged-in student. Every endpoint needs "Authorization: Bearer <token>". */
@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final AuthService auth;
    private final ProgressService progress;

    public ProgressController(AuthService auth, ProgressService progress) {
        this.auth = auth;
        this.progress = progress;
    }

    @GetMapping
    public ProgressResponse mine(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        return progress.get(auth.requireUser(authorization));
    }

    @PostMapping("/attempts")
    public ProgressResponse record(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
                                   @Valid @RequestBody AttemptRequest req) {
        return progress.recordAttempt(auth.requireUser(authorization), req);
    }
}
