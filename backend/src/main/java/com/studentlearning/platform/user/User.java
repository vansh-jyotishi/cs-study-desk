package com.studentlearning.platform.user;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * The only table in the database. Holds the login details and, in the
 * "performance" column, the student's test results per course as JSON, for example:
 * {"java": {"attempts": 3, "bestScore": 7, "bestTotal": 8, "lastScore": 6, "lastTotal": 8, "lastAttemptAt": "..."}}
 */
@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(nullable = false, unique = true, length = 160)
    private String email;

    /** BCrypt hash. The plain password is never stored. */
    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "last_login_at")
    private Instant lastLoginAt;

    @Column(name = "performance", columnDefinition = "TEXT")
    private String performance;

    /** Search preferences and recent searches as JSON, for example {"types":["video","book"],"level":"beginner","recent":["binary trees"]}. */
    @Column(name = "preferences", columnDefinition = "TEXT")
    private String preferences;

    /** Lessons the student has ticked off in AI-generated courses, as JSON: {"ai-1a2b3c4d": [0, 1, 4]}. */
    @Column(name = "lesson_progress", columnDefinition = "TEXT")
    private String lessonProgress;

    protected User() {
    }

    public User(String name, String email, String passwordHash) {
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getLastLoginAt() { return lastLoginAt; }
    public String getPerformance() { return performance; }

    public void setLastLoginAt(Instant lastLoginAt) { this.lastLoginAt = lastLoginAt; }
    public void setPerformance(String performance) { this.performance = performance; }

    public String getLessonProgress() { return lessonProgress; }
    public void setLessonProgress(String lessonProgress) { this.lessonProgress = lessonProgress; }

    public String getPreferences() { return preferences; }
    public void setPreferences(String preferences) { this.preferences = preferences; }
}
