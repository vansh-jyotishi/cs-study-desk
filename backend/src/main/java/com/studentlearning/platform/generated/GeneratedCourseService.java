package com.studentlearning.platform.generated;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studentlearning.platform.common.ApiException;
import com.studentlearning.platform.user.User;
import com.studentlearning.platform.user.UserRepository;

@Service
public class GeneratedCourseService {

    /** How many generated courses one student can have at a time. */
    public static final int MAX_PER_STUDENT = 5;
    /** Upper limit for the whole site, so the shared file stays a sensible size. */
    public static final int MAX_TOTAL = 200;
    private static final Set<String> LEVELS = Set.of("beginner", "intermediate", "advanced");
    private static final TypeReference<TreeMap<String, TreeSet<Integer>>> PROGRESS = new TypeReference<>() { };

    private final GeneratedCourseStore store;
    private final CourseGenerator generator;
    private final UserRepository users;
    private final ObjectMapper json;
    /** Students with a course being generated right now, so a double click doesn't make two. */
    private final Set<Long> generating = ConcurrentHashMap.newKeySet();

    public GeneratedCourseService(GeneratedCourseStore store, CourseGenerator generator, UserRepository users, ObjectMapper json) {
        this.store = store;
        this.generator = generator;
        this.users = users;
        this.json = json;
    }

    public List<GeneratedCourse> all() {
        return store.all();
    }

    public GeneratedCourse create(User user, String rawTopic, String rawLevel, String rawGoal) {
        String topic = rawTopic == null ? "" : rawTopic.replaceAll("\\s+", " ").trim();
        if (topic.length() < 2 || topic.length() > 80) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Enter a course topic of 2 to 80 characters.");
        }
        String level = rawLevel != null && LEVELS.contains(rawLevel) ? rawLevel : "beginner";
        String goal = rawGoal == null ? "" : rawGoal.replaceAll("\\s+", " ").trim();
        if (goal.length() > 200) {
            goal = goal.substring(0, 200);
        }

        List<GeneratedCourse> existing = store.all();
        // Someone already made this course: open that one instead of spending AI quota on a copy.
        for (GeneratedCourse c : existing) {
            if (topic.equalsIgnoreCase(c.topic) && level.equals(c.level)) {
                return c;
            }
        }
        if (existing.stream().filter(c -> user.getId().equals(c.creatorId)).count() >= MAX_PER_STUDENT) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You can have " + MAX_PER_STUDENT + " generated courses. Delete one of yours to make another.");
        }
        if (existing.size() >= MAX_TOTAL) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "The site has reached its limit of generated courses.");
        }
        if (!generating.add(user.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "Your course is still being generated. Give it a moment.");
        }
        try {
            GeneratedCourse course = generator.generate(topic, level, goal);
            course.creatorId = user.getId();
            course.createdBy = user.getName().trim().split("\\s+")[0];
            store.add(course);
            return course;
        } finally {
            generating.remove(user.getId());
        }
    }

    public void delete(User user, String courseId) {
        GeneratedCourse course = find(courseId);
        if (!user.getId().equals(course.creatorId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the student who generated a course can delete it.");
        }
        store.remove(courseId);
    }

    /** Which lessons this student has ticked, per course: {"ai-1a2b3c4d": [0, 2]}. */
    @Transactional(readOnly = true)
    public Map<String, TreeSet<Integer>> lessonProgress(User user) {
        return readProgress(users.findById(user.getId()).orElseThrow());
    }

    @Transactional
    public Set<Integer> setLessonDone(User detached, String courseId, int lessonIndex, boolean done) {
        GeneratedCourse course = find(courseId);
        if (lessonIndex < 0 || lessonIndex >= course.lessons.size()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "That lesson doesn't exist.");
        }
        User user = users.findById(detached.getId()).orElseThrow();
        TreeMap<String, TreeSet<Integer>> progress = readProgress(user);
        // Forget ticks for courses that have since been deleted.
        Set<String> live = new TreeSet<>();
        store.all().forEach(c -> live.add(c.id));
        progress.keySet().retainAll(live);

        TreeSet<Integer> ticked = progress.computeIfAbsent(courseId, k -> new TreeSet<>());
        if (done) {
            ticked.add(lessonIndex);
        } else {
            ticked.remove(lessonIndex);
        }
        try {
            user.setLessonProgress(json.writeValueAsString(progress));
        } catch (Exception e) {
            throw new IllegalStateException("Could not save lesson progress", e);
        }
        users.save(user);
        return ticked;
    }

    private GeneratedCourse find(String courseId) {
        return store.all().stream().filter(c -> c.id.equals(courseId)).findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "That course doesn't exist."));
    }

    private TreeMap<String, TreeSet<Integer>> readProgress(User user) {
        String raw = user.getLessonProgress();
        if (raw == null || raw.isBlank()) {
            return new TreeMap<>();
        }
        try {
            return json.readValue(raw, PROGRESS);
        } catch (Exception e) {
            return new TreeMap<>();
        }
    }
}
