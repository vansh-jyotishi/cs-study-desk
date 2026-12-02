package com.studentlearning.platform.progress;

import java.time.Instant;

/** A student's test results for one course. Stored as JSON inside users.performance. */
public class CourseProgress {

    public int attempts;
    public int bestScore;
    public int bestTotal;
    public int lastScore;
    public int lastTotal;
    public Instant lastAttemptAt;

    public void record(int score, int total, Instant at) {
        attempts++;
        lastScore = score;
        lastTotal = total;
        lastAttemptAt = at;
        // Compare as percentages so a course whose test changes length is still fair.
        if (attempts == 1 || (double) score / total > (double) bestScore / Math.max(bestTotal, 1)) {
            bestScore = score;
            bestTotal = total;
        }
    }
}
