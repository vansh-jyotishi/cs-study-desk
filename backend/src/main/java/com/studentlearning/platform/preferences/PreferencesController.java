package com.studentlearning.platform.preferences;

import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.studentlearning.platform.auth.AuthService;

/** The logged-in student's search preferences and recent searches. */
@RestController
@RequestMapping("/api/preferences")
public class PreferencesController {

    public record UpdateRequest(List<String> types, String level) { }

    private final AuthService auth;
    private final PreferencesService preferences;

    public PreferencesController(AuthService auth, PreferencesService preferences) {
        this.auth = auth;
        this.preferences = preferences;
    }

    @GetMapping
    public Preferences mine(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        return preferences.get(auth.requireUser(authorization));
    }

    @PutMapping
    public Preferences update(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
                              @RequestBody UpdateRequest req) {
        return preferences.update(auth.requireUser(authorization), req.types(), req.level());
    }

    @DeleteMapping("/recent")
    public Preferences clearRecent(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        return preferences.clearRecent(auth.requireUser(authorization));
    }
}
