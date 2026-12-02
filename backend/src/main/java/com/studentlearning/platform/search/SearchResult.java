package com.studentlearning.platform.search;

/**
 * One resource found by a search.
 * type is one of: concept, video, article, book, qa, code.
 */
public record SearchResult(String type, String source, String title, String url, String description, String meta, String thumbnail) {
}
