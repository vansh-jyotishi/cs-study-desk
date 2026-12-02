package com.studentlearning.platform.generated;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.studentlearning.platform.auth.AuthService;

/** AI-generated courses. Anyone can read them; generating, deleting and ticking lessons need a login. */
@RestController
@RequestMapping("/api/generated-courses")
public class GeneratedCourseController {

    public record CreateRequest(String topic, String level, String goal) { }

    public record LessonRequest(boolean done) { }

    private final AuthService auth;
    private final GeneratedCourseService courses;

    public GeneratedCourseController(AuthService auth, GeneratedCourseService courses) {
        this.auth = auth;
        this.courses = courses;
    }

    @GetMapping
    public List<GeneratedCourse> all() {
        return courses.all();
    }

    /** Body: {"topic":"Graph algorithms","level":"beginner","goal":"prepare for interviews"}. Takes 10 to 30 seconds. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GeneratedCourse create(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
                                  @RequestBody CreateRequest req) {
        return courses.create(auth.requireUser(authorization), req.topic(), req.level(), req.goal());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
                       @PathVariable("id") String id) {
        courses.delete(auth.requireUser(authorization), id);
    }

    /** The logged-in student's ticked lessons for every generated course. */
    @GetMapping("/lessons")
    public Map<String, TreeSet<Integer>> lessons(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        return courses.lessonProgress(auth.requireUser(authorization));
    }

    /** Tick or untick a lesson. Body: {"done":true}. Returns the ticked lesson numbers for that course. */
    @PutMapping("/{id}/lessons/{index}")
    public Set<Integer> lesson(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
                               @PathVariable("id") String id, @PathVariable("index") int index, @RequestBody LessonRequest req) {
        return courses.setLessonDone(auth.requireUser(authorization), id, index, req.done());
    }
}
