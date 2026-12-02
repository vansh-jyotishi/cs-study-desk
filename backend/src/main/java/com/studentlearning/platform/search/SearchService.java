package com.studentlearning.platform.search;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.studentlearning.platform.common.ApiException;

import jakarta.annotation.PreDestroy;

/** Runs one search across all the chosen sources at the same time and remembers the answer for a while. */
@Service
public class SearchService {

    /** Result types in the order they are shown. */
    public static final List<String> TYPES = List.of("concept", "video", "article", "book", "qa", "code");

    private static final Logger log = LoggerFactory.getLogger(SearchService.class);
    private static final int MAX_CACHE = 500;

    private record Cached(SearchResponse response, Instant at) { }

    private final SearchSources sources;
    private final Duration cacheFor;
    private final Map<String, Cached> cache = new ConcurrentHashMap<>();
    private final ExecutorService pool = Executors.newFixedThreadPool(12);

    public SearchService(SearchSources sources, @Value("${app.search.cache-minutes:30}") long cacheMinutes) {
        this.sources = sources;
        this.cacheFor = Duration.ofMinutes(cacheMinutes);
    }

    @PreDestroy
    void shutdown() {
        pool.shutdownNow();
    }

    public SearchResponse search(String rawQuery, List<String> requestedTypes, String level) {
        String q = normalise(rawQuery);
        if (q.length() < 2) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Type at least 2 characters to search.");
        }
        List<String> types = TYPES.stream().filter(t -> requestedTypes == null || requestedTypes.isEmpty() || requestedTypes.contains(t)).toList();
        if (types.isEmpty()) {
            types = TYPES;
        }
        String key = q.toLowerCase(Locale.ROOT) + "|" + String.join(",", types) + "|" + level;
        Cached hit = cache.get(key);
        if (hit != null && hit.at().plus(cacheFor).isAfter(Instant.now())) {
            return hit.response();
        }

        Map<String, Future<List<SearchResult>>> running = new LinkedHashMap<>();
        List<String> unavailable = new ArrayList<>();
        for (String type : types) {
            if (type.equals("video") && !sources.videoConfigured()) {
                unavailable.add(type);
                continue;
            }
            running.put(type, pool.submit(taskFor(type, q, level)));
        }
        List<SearchResult> results = new ArrayList<>();
        running.forEach((type, future) -> {
            try {
                results.addAll(future.get(9, TimeUnit.SECONDS));
            } catch (Exception e) {
                future.cancel(true);
                unavailable.add(type);
                log.warn("Search source '{}' failed for '{}': {}", type, q, e.getCause() != null ? e.getCause().toString() : e.toString());
            }
        });

        SearchResponse response = new SearchResponse(q, results, unavailable);
        // Only remember complete answers, so a source that was briefly down gets retried next time.
        if (unavailable.stream().allMatch(t -> t.equals("video") && !sources.videoConfigured())) {
            if (cache.size() >= MAX_CACHE) {
                cache.clear();
            }
            cache.put(key, new Cached(response, Instant.now()));
        }
        return response;
    }

    public List<String> suggest(String rawPrefix) {
        String prefix = normalise(rawPrefix);
        if (prefix.length() < 2) {
            return List.of();
        }
        try {
            return pool.submit(() -> sources.titleSuggestions(prefix)).get(3, TimeUnit.SECONDS);
        } catch (Exception e) {
            return List.of();
        }
    }

    private Callable<List<SearchResult>> taskFor(String type, String q, String level) {
        return switch (type) {
            case "concept" -> () -> sources.concepts(q);
            case "video" -> () -> sources.videos(q, level);
            case "article" -> () -> sources.articles(q);
            case "book" -> () -> sources.books(q);
            case "qa" -> () -> sources.questions(q);
            default -> () -> sources.code(q);
        };
    }

    static String normalise(String q) {
        String s = q == null ? "" : q.replaceAll("\\s+", " ").trim();
        return s.length() > 100 ? s.substring(0, 100) : s;
    }
}
