package com.studentlearning.platform.preferences;

import java.util.ArrayList;
import java.util.List;

/** A student's search settings and recent searches. Stored as JSON in users.preferences. */
public class Preferences {

    /** Which kinds of results to show. Empty means all of them. */
    public List<String> types = new ArrayList<>();

    /** beginner, intermediate or advanced. */
    public String level = "beginner";

    /** Newest first, at most 8. */
    public List<String> recent = new ArrayList<>();

    /** False until the student has run their first search, so the frontend can show the "Start search" welcome. */
    public boolean searched;
}
