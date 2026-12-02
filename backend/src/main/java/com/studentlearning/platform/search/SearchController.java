package com.studentlearning.platform.search;

import java.util.Arrays;
import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.studentlearning.platform.auth.AuthService;
import com.studentlearning.platform.preferences.PreferencesService;

/**
 * Resource search. Anyone can search; when the request carries a login token,
 * the query is also added to that student's recent searches.
 */
@RestController
@RequestMapping("/api/search")
public class SearchController {

    private final SearchService search;
    private final AuthService auth;
    private final PreferencesService preferences;

    public SearchController(SearchService search, AuthService auth, PreferencesService preferences) {
        this.search = search;
        this.auth = auth;
        this.preferences = preferences;
    }

    /** Example: /api/search?q=binary+trees&types=video,book&level=beginner */
    @GetMapping
    public SearchResponse search(@RequestParam("q") String q,
                                 @RequestParam(value = "types", required = false) String types,
                                 @RequestParam(value = "level", defaultValue = "beginner") String level,
                                 @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        List<String> wanted = types == null || types.isBlank() ? List.of() : Arrays.asList(types.split(","));
        SearchResponse response = search.search(q, wanted, level);
        if (authorization != null) {
            try {
                preferences.recordSearch(auth.requireUser(authorization), response.query());
            } catch (Exception ignored) {
                // An expired login shouldn't stop the search itself from working.
            }
        }
        return response;
    }

    /** Type-ahead suggestions for the search box. */
    @GetMapping("/suggest")
    public List<String> suggest(@RequestParam("q") String q) {
        return search.suggest(q);
    }
}
