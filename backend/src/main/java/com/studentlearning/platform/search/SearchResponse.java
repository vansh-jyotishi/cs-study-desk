package com.studentlearning.platform.search;

import java.util.List;

/** Results of a search, plus the result types that couldn't be loaded this time. */
public record SearchResponse(String query, List<SearchResult> results, List<String> unavailable) {
}
