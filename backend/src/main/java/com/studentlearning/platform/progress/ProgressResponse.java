package com.studentlearning.platform.progress;

import java.util.Map;

/** All of a student's results, plus totals for the progress page. */
public record ProgressResponse(Map<String, CourseProgress> courses, int testsTaken, int coursesAttempted, Integer averageBestPercent) {
}
