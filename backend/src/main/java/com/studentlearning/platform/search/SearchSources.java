package com.studentlearning.platform.search;

import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

import com.fasterxml.jackson.databind.JsonNode;
import com.studentlearning.platform.common.Http;

/**
 * Talks to each public API and turns its answer into SearchResult objects.
 * One method per result type. The base URLs are properties only so tests can point them at a fake server.
 */
@Component
public class SearchSources {

    private static final Duration TIMEOUT = Duration.ofSeconds(7);
    private static final int PER_SOURCE = 6;

    private final Http http;

    @Value("${app.search.youtube-api-key:}") private String youtubeKey;
    @Value("${app.search.wikipedia-url:https://en.wikipedia.org}") private String wikipediaUrl;
    @Value("${app.search.youtube-url:https://www.googleapis.com}") private String youtubeUrl;
    @Value("${app.search.devto-url:https://dev.to}") private String devtoUrl;
    @Value("${app.search.openlibrary-url:https://openlibrary.org}") private String openLibraryUrl;
    @Value("${app.search.stackexchange-url:https://api.stackexchange.com}") private String stackExchangeUrl;
    @Value("${app.search.github-url:https://api.github.com}") private String githubUrl;

    public SearchSources(Http http) {
        this.http = http;
    }

    public boolean videoConfigured() {
        return youtubeKey != null && !youtubeKey.isBlank();
    }

    /** Wikipedia: short explanations of a concept. */
    public List<SearchResult> concepts(String q) throws Exception {
        JsonNode root = http.getJson(wikipediaUrl + "/w/rest.php/v1/search/page?limit=" + PER_SOURCE + "&q=" + Http.enc(q), TIMEOUT);
        List<SearchResult> out = new ArrayList<>();
        for (JsonNode p : root.path("pages")) {
            String thumb = p.path("thumbnail").path("url").asText("");
            if (thumb.startsWith("//")) thumb = "https:" + thumb;
            String description = clean(p.path("description").asText(""));
            String excerpt = clean(p.path("excerpt").asText(""));
            out.add(new SearchResult("concept", "Wikipedia", p.path("title").asText(),
                    "https://en.wikipedia.org/wiki/" + Http.enc(p.path("key").asText()).replace("+", "_"),
                    excerpt.isBlank() ? description : excerpt + "…", description, thumb.isBlank() ? null : thumb));
        }
        return out;
    }

    /** Wikipedia page titles that start with what the student has typed so far. */
    public List<String> titleSuggestions(String prefix) throws Exception {
        JsonNode root = http.getJson(wikipediaUrl + "/w/rest.php/v1/search/title?limit=6&q=" + Http.enc(prefix), Duration.ofSeconds(3));
        List<String> out = new ArrayList<>();
        for (JsonNode p : root.path("pages")) {
            out.add(p.path("title").asText());
        }
        return out;
    }

    /** YouTube: tutorial videos. Needs YOUTUBE_API_KEY. */
    public List<SearchResult> videos(String q, String level) throws Exception {
        String query = q + " tutorial" + ("beginner".equals(level) ? " for beginners" : "advanced".equals(level) ? " advanced" : "");
        JsonNode root = http.getJson(youtubeUrl + "/youtube/v3/search?part=snippet&type=video&safeSearch=strict&relevanceLanguage=en&maxResults="
                + PER_SOURCE + "&q=" + Http.enc(query) + "&key=" + Http.enc(youtubeKey), TIMEOUT);
        List<SearchResult> out = new ArrayList<>();
        for (JsonNode item : root.path("items")) {
            String id = item.path("id").path("videoId").asText("");
            if (id.isBlank()) continue;
            JsonNode s = item.path("snippet");
            String thumb = s.path("thumbnails").path("medium").path("url").asText("");
            out.add(new SearchResult("video", "YouTube", clean(s.path("title").asText()), "https://www.youtube.com/watch?v=" + id,
                    clean(s.path("description").asText("")), clean(s.path("channelTitle").asText("")), thumb.isBlank() ? null : thumb));
        }
        return out;
    }

    /** DEV Community: programming articles. Its public API finds articles by tag, so the query is turned into likely tags. */
    public List<SearchResult> articles(String q) throws Exception {
        List<SearchResult> out = new ArrayList<>();
        Set<String> seen = new LinkedHashSet<>();
        for (String tag : tagsFor(q)) {
            JsonNode root = http.getJson(devtoUrl + "/api/articles?per_page=" + PER_SOURCE + "&top=365&tag=" + Http.enc(tag), TIMEOUT);
            for (JsonNode a : root) {
                String url = a.path("url").asText("");
                if (url.isBlank() || !seen.add(url)) continue;
                String meta = a.path("user").path("name").asText("");
                int minutes = a.path("reading_time_minutes").asInt(0);
                if (minutes > 0) meta = (meta.isBlank() ? "" : meta + " · ") + minutes + " min read";
                out.add(new SearchResult("article", "DEV Community", clean(a.path("title").asText()), url,
                        clean(a.path("description").asText("")), meta, null));
                if (out.size() >= PER_SOURCE) return out;
            }
        }
        return out;
    }

    /** "binary search tree" -> ["binarysearchtree", "binary", "search", "tree"] (at most three tags are tried). */
    static List<String> tagsFor(String q) {
        Set<String> tags = new LinkedHashSet<>();
        String lower = q.toLowerCase(Locale.ROOT);
        String squashed = lower.replaceAll("[^a-z0-9]", "");
        if (!squashed.isBlank()) tags.add(squashed);
        for (String word : lower.split("[^a-z0-9]+")) {
            if (word.length() > 2) tags.add(word);
        }
        return tags.stream().limit(3).toList();
    }

    /** Open Library: books. */
    public List<SearchResult> books(String q) throws Exception {
        JsonNode root = http.getJson(openLibraryUrl + "/search.json?limit=" + PER_SOURCE
                + "&fields=key,title,author_name,first_publish_year,cover_i&q=" + Http.enc(q), TIMEOUT);
        List<SearchResult> out = new ArrayList<>();
        for (JsonNode d : root.path("docs")) {
            List<String> authors = new ArrayList<>();
            d.path("author_name").forEach(a -> { if (authors.size() < 2) authors.add(a.asText()); });
            String year = d.path("first_publish_year").asText("");
            String meta = String.join(", ", authors) + (year.isBlank() ? "" : (authors.isEmpty() ? "" : " · ") + year);
            String cover = d.path("cover_i").asText("");
            out.add(new SearchResult("book", "Open Library", clean(d.path("title").asText()), "https://openlibrary.org" + d.path("key").asText(),
                    "", meta, cover.isBlank() ? null : "https://covers.openlibrary.org/b/id/" + cover + "-M.jpg"));
        }
        return out;
    }

    /** Stack Overflow: the highest-voted questions. */
    public List<SearchResult> questions(String q) throws Exception {
        JsonNode root = http.getJson(stackExchangeUrl + "/2.3/search/advanced?order=desc&sort=votes&site=stackoverflow&pagesize="
                + PER_SOURCE + "&q=" + Http.enc(q), TIMEOUT);
        List<SearchResult> out = new ArrayList<>();
        for (JsonNode i : root.path("items")) {
            List<String> tags = new ArrayList<>();
            i.path("tags").forEach(t -> { if (tags.size() < 4) tags.add(t.asText()); });
            out.add(new SearchResult("qa", "Stack Overflow", clean(i.path("title").asText()), i.path("link").asText(),
                    String.join(", ", tags), i.path("score").asInt() + " votes · " + i.path("answer_count").asInt() + " answers", null));
        }
        return out;
    }

    /** GitHub: popular repositories, often curated lists and example code. */
    public List<SearchResult> code(String q) throws Exception {
        JsonNode root = http.getJson(githubUrl + "/search/repositories?sort=stars&order=desc&per_page=" + PER_SOURCE + "&q=" + Http.enc(q), TIMEOUT);
        List<SearchResult> out = new ArrayList<>();
        for (JsonNode r : root.path("items")) {
            String language = r.path("language").asText("");
            out.add(new SearchResult("code", "GitHub", r.path("full_name").asText(), r.path("html_url").asText(),
                    clean(r.path("description").asText("")),
                    "★ " + r.path("stargazers_count").asInt() + (language.isBlank() || "null".equals(language) ? "" : " · " + language), null));
        }
        return out;
    }

    /** Removes HTML tags and entities that some APIs put in titles and excerpts, and trims long text. */
    static String clean(String text) {
        if (text == null || "null".equals(text)) return "";
        String plain = HtmlUtils.htmlUnescape(text.replaceAll("<[^>]*>", "")).replaceAll("\\s+", " ").trim();
        return plain.length() > 240 ? plain.substring(0, 237) + "…" : plain;
    }
}
