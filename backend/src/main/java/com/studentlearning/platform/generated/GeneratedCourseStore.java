package com.studentlearning.platform.generated;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;

/**
 * Keeps all AI-generated courses in one JSON file, newest first, so they survive restarts without a database table.
 * In Docker the file lives in the "course-data" volume at /app/data/generated-courses.json.
 */
@Component
public class GeneratedCourseStore {

    private static final Logger log = LoggerFactory.getLogger(GeneratedCourseStore.class);
    private static final TypeReference<ArrayList<GeneratedCourse>> TYPE = new TypeReference<>() { };

    private final Path file;
    private final ObjectMapper json;
    private final List<GeneratedCourse> courses = new ArrayList<>();

    public GeneratedCourseStore(@Value("${app.courses.file:data/generated-courses.json}") String file, ObjectMapper json) {
        this.file = Path.of(file).toAbsolutePath();
        this.json = json.copy()
                .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false)
                .enable(SerializationFeature.INDENT_OUTPUT);
        if (Files.exists(this.file)) {
            try {
                courses.addAll(this.json.readValue(this.file.toFile(), TYPE));
                log.info("Loaded {} generated course(s) from {}", courses.size(), this.file);
            } catch (IOException e) {
                // Don't start with an empty list and overwrite a file that someone may want to repair.
                throw new IllegalStateException("Could not read " + this.file + ". Fix or delete that file and start again.", e);
            }
        } else {
            log.info("Generated courses will be saved to {}", this.file);
        }
    }

    public synchronized List<GeneratedCourse> all() {
        return List.copyOf(courses);
    }

    public synchronized void add(GeneratedCourse course) {
        courses.add(0, course);
        save();
    }

    public synchronized boolean remove(String id) {
        boolean removed = courses.removeIf(c -> c.id.equals(id));
        if (removed) {
            save();
        }
        return removed;
    }

    /** Writes to a temporary file first and then swaps it in, so a crash can't leave a half-written file. */
    private void save() {
        try {
            Files.createDirectories(file.getParent());
            Path temp = file.resolveSibling(file.getFileName() + ".tmp");
            json.writeValue(temp.toFile(), courses);
            Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new IllegalStateException("Could not save generated courses to " + file, e);
        }
    }
}
