package com.studentlearning.platform.generated;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * A course a student generated with AI. Every generated course is saved in one shared JSON file
 * (see GeneratedCourseStore) and shown to all students in the courses section.
 */
public class GeneratedCourse {

    public String id;
    /** What the student typed in the form. */
    public String topic;
    public String name;
    public String tagline;
    public String description;
    public String level;
    public int hours;
    public List<String> topics = new ArrayList<>();
    public List<Lesson> lessons = new ArrayList<>();
    public List<Question> questions = new ArrayList<>();
    public Instant createdAt;
    /** First name of the student who generated it, shown on the course card. */
    public String createdBy;
    /** That student's user id. Only they can delete the course. */
    public Long creatorId;

    public static class Lesson {
        public String title;
        public String summary;
        /** What to search for to find material on this lesson. */
        public String query;
        /** Real links found by the resource search for this lesson. */
        public List<Resource> resources = new ArrayList<>();
    }

    public static class Resource {
        public String type;
        public String source;
        public String title;
        public String url;
    }

    public static class Question {
        public String q;
        public List<String> options = new ArrayList<>();
        public int answer;
        public String why;
    }
}
