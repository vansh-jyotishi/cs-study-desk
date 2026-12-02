package com.studentlearning.platform.progress;

import java.time.Instant;
import java.util.Map;
import java.util.TreeMap;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studentlearning.platform.user.User;
import com.studentlearning.platform.user.UserRepository;

@Service
public class ProgressService {

    private static final TypeReference<TreeMap<String, CourseProgress>> TYPE = new TypeReference<>() { };

    private final UserRepository users;
    private final ObjectMapper json;

    public ProgressService(UserRepository users, ObjectMapper json) {
        this.users = users;
        this.json = json;
    }

    @Transactional(readOnly = true)
    public ProgressResponse get(User user) {
        return summarise(read(user));
    }

    @Transactional
    public ProgressResponse recordAttempt(User detached, AttemptRequest req) {
        User user = users.findById(detached.getId()).orElseThrow();
        Map<String, CourseProgress> courses = read(user);
        courses.computeIfAbsent(req.courseId(), k -> new CourseProgress()).record(req.score(), req.total(), Instant.now());
        try {
            user.setPerformance(json.writeValueAsString(courses));
        } catch (Exception e) {
            throw new IllegalStateException("Could not save progress", e);
        }
        users.save(user);
        return summarise(courses);
    }

    private Map<String, CourseProgress> read(User user) {
        String raw = user.getPerformance();
        if (raw == null || raw.isBlank()) {
            return new TreeMap<>();
        }
        try {
            return json.readValue(raw, TYPE);
        } catch (Exception e) {
            throw new IllegalStateException("Stored progress for user " + user.getId() + " is not valid JSON", e);
        }
    }

    private static ProgressResponse summarise(Map<String, CourseProgress> courses) {
        int tests = courses.values().stream().mapToInt(c -> c.attempts).sum();
        Integer avg = courses.isEmpty() ? null : (int) Math.round(courses.values().stream()
                .mapToDouble(c -> 100.0 * c.bestScore / Math.max(c.bestTotal, 1))
                .average().orElse(0));
        return new ProgressResponse(courses, tests, courses.size(), avg);
    }
}
