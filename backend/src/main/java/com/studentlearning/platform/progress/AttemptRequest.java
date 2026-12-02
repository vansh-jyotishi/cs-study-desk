package com.studentlearning.platform.progress;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/** Sent by the frontend when a student finishes a course test. */
public record AttemptRequest(
        @NotBlank(message = "courseId is required.")
        @Pattern(regexp = "[a-z0-9-]{1,40}", message = "courseId must be lowercase letters, digits or dashes.") String courseId,
        @Min(value = 0, message = "score can't be negative.") int score,
        @Min(value = 1, message = "total must be at least 1.") @Max(value = 200, message = "total is too large.") int total) {

    @AssertTrue(message = "score can't be more than total.")
    public boolean isScoreWithinTotal() {
        return score <= total;
    }
}
