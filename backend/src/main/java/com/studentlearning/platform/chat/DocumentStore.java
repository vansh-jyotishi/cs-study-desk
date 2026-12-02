package com.studentlearning.platform.chat;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import com.studentlearning.platform.common.ApiException;

/**
 * Keeps each student's uploaded study material in memory, cut into chunks, and finds the chunks
 * most related to a question. Nothing is written to the database or to disk, so uploads are
 * gone when the backend restarts.
 */
@Component
public class DocumentStore {

    public static final int MAX_DOCUMENTS = 5;
    public static final int MAX_CHARS = 400_000;
    private static final int CHUNK_CHARS = 1200;
    private static final int CHUNK_OVERLAP = 150;
    private static final Set<String> STOP_WORDS = Set.of("the", "and", "for", "are", "but", "not", "you", "all", "can", "was", "what",
            "with", "this", "that", "from", "have", "how", "why", "does", "about", "which", "when", "where", "explain", "tell", "give");

    public record DocumentInfo(String id, String name, int characters, Instant uploadedAt) { }

    public record Chunk(String documentName, String text) { }

    private record Document(DocumentInfo info, List<String> chunks) { }

    private final Map<Long, List<Document>> byUser = new ConcurrentHashMap<>();

    public DocumentInfo add(long userId, String name, String text) {
        String cleaned = text.replace("\u0000", "").replaceAll("[ \\t]+", " ").replaceAll("\\n{3,}", "\n\n").trim();
        if (cleaned.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No readable text was found in that file. Scanned PDFs (images of pages) can't be read.");
        }
        if (cleaned.length() > MAX_CHARS) {
            cleaned = cleaned.substring(0, MAX_CHARS);
        }
        List<Document> docs = byUser.computeIfAbsent(userId, k -> new ArrayList<>());
        synchronized (docs) {
            if (docs.size() >= MAX_DOCUMENTS) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "You can keep " + MAX_DOCUMENTS + " files at a time. Remove one first.");
            }
            DocumentInfo info = new DocumentInfo(UUID.randomUUID().toString(), name, cleaned.length(), Instant.now());
            docs.add(new Document(info, split(cleaned)));
            return info;
        }
    }

    public List<DocumentInfo> list(long userId) {
        List<Document> docs = byUser.getOrDefault(userId, List.of());
        synchronized (docs) {
            return docs.stream().map(Document::info).toList();
        }
    }

    public void remove(long userId, String id) {
        List<Document> docs = byUser.get(userId);
        if (docs != null) {
            synchronized (docs) {
                docs.removeIf(d -> d.info().id().equals(id));
            }
        }
    }

    /** The chunks of this student's files that share the most words with the question, best first. */
    public List<Chunk> relevant(long userId, String question, int limit) {
        List<Document> docs = byUser.getOrDefault(userId, List.of());
        record Scored(Chunk chunk, double score, int order) { }
        List<Scored> scored = new ArrayList<>();
        Set<String> terms = words(question);
        synchronized (docs) {
            int order = 0;
            for (Document d : docs) {
                for (String text : d.chunks()) {
                    String lower = text.toLowerCase(Locale.ROOT);
                    double score = 0;
                    for (String term : terms) {
                        int from = 0;
                        int hits = 0;
                        while ((from = lower.indexOf(term, from)) >= 0 && hits < 5) {
                            hits++;
                            from += term.length();
                        }
                        score += hits == 0 ? 0 : 1 + 0.2 * (hits - 1);
                    }
                    scored.add(new Scored(new Chunk(d.info().name(), text), score, order++));
                }
            }
        }
        // If nothing matches (for example "summarise this"), fall back to the start of the files.
        boolean anyMatch = scored.stream().anyMatch(s -> s.score() > 0);
        return scored.stream()
                .sorted(anyMatch ? Comparator.comparingDouble(Scored::score).reversed().thenComparingInt(Scored::order)
                                 : Comparator.comparingInt(Scored::order))
                .limit(limit)
                .sorted(Comparator.comparingInt(Scored::order))
                .map(Scored::chunk)
                .toList();
    }

    private static Set<String> words(String text) {
        Set<String> out = new HashSet<>();
        for (String w : text.toLowerCase(Locale.ROOT).split("[^a-z0-9+#]+")) {
            if (w.length() > 2 && !STOP_WORDS.contains(w)) {
                out.add(w);
            }
        }
        return out;
    }

    private static List<String> split(String text) {
        List<String> chunks = new ArrayList<>();
        int start = 0;
        while (start < text.length()) {
            int end = Math.min(start + CHUNK_CHARS, text.length());
            if (end < text.length()) {
                // Prefer to cut at a paragraph or sentence end.
                int cut = Math.max(text.lastIndexOf("\n", end), text.lastIndexOf(". ", end));
                if (cut > start + CHUNK_CHARS / 2) {
                    end = cut + 1;
                }
            }
            chunks.add(text.substring(start, end).trim());
            if (end >= text.length()) {
                break;
            }
            start = end - CHUNK_OVERLAP;
        }
        return chunks;
    }
}
