package com.studentlearning.platform.preferences;

import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studentlearning.platform.common.ApiException;
import com.studentlearning.platform.search.SearchService;
import com.studentlearning.platform.user.User;
import com.studentlearning.platform.user.UserRepository;

@Service
public class PreferencesService {

    private static final Set<String> LEVELS = Set.of("beginner", "intermediate", "advanced");
    private static final int MAX_RECENT = 8;

    private final UserRepository users;
    private final ObjectMapper json;

    public PreferencesService(UserRepository users, ObjectMapper json) {
        this.users = users;
        this.json = json.copy().configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }

    public Preferences get(User user) {
        String raw = user.getPreferences();
        if (raw == null || raw.isBlank()) {
            return new Preferences();
        }
        try {
            return json.readValue(raw, Preferences.class);
        } catch (Exception e) {
            return new Preferences();
        }
    }

    /** Saves the result types and level the student chose. Recent searches are kept as they are. */
    @Transactional
    public Preferences update(User detached, List<String> types, String level) {
        if (level != null && !LEVELS.contains(level)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "level must be beginner, intermediate or advanced.");
        }
        User user = users.findById(detached.getId()).orElseThrow();
        Preferences prefs = get(user);
        if (types != null) {
            prefs.types = SearchService.TYPES.stream().filter(types::contains).toList();
        }
        if (level != null) {
            prefs.level = level;
        }
        save(user, prefs);
        return prefs;
    }

    /** Puts a query at the top of the student's recent searches. */
    @Transactional
    public void recordSearch(User detached, String query) {
        User user = users.findById(detached.getId()).orElseThrow();
        Preferences prefs = get(user);
        prefs.recent.removeIf(r -> r.equalsIgnoreCase(query));
        prefs.recent.add(0, query);
        if (prefs.recent.size() > MAX_RECENT) {
            prefs.recent = new java.util.ArrayList<>(prefs.recent.subList(0, MAX_RECENT));
        }
        prefs.searched = true;
        save(user, prefs);
    }

    @Transactional
    public Preferences clearRecent(User detached) {
        User user = users.findById(detached.getId()).orElseThrow();
        Preferences prefs = get(user);
        prefs.recent.clear();
        save(user, prefs);
        return prefs;
    }

    private void save(User user, Preferences prefs) {
        try {
            user.setPreferences(json.writeValueAsString(prefs));
        } catch (Exception e) {
            throw new IllegalStateException("Could not save preferences", e);
        }
        users.save(user);
    }
}
