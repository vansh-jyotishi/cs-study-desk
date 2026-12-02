package com.studentlearning.platform.chat;

import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studentlearning.platform.common.ApiException;
import com.studentlearning.platform.common.Http;

/**
 * Calls Groq's chat API (it uses the same request format as OpenAI).
 * GROQ_API_KEYS can hold several keys separated by commas. Each request starts with the next key in turn,
 * and if a key is rate-limited or rejected the same request is retried with the following key.
 */
@Component
public class GroqClient {

    private static final Logger log = LoggerFactory.getLogger(GroqClient.class);
    /** Parts of model names that mark speech, safety, embedding and other non-chat models. */
    private static final List<String> NOT_CHAT = List.of("whisper", "tts", "guard", "embed", "playai", "orpheus", "distil", "compound", "allam");

    private final Http http;
    private final ObjectMapper json;
    private final List<String> keys;
    /** The model in use. Starts as GROQ_MODEL and is replaced if Groq says that model no longer exists. */
    private volatile String model;
    private final String configuredModel;
    private final String baseUrl;
    private final AtomicInteger next = new AtomicInteger();

    public GroqClient(Http http, ObjectMapper json,
                      @Value("${app.groq.api-keys:}") String apiKeys,
                      @Value("${app.groq.model:llama-3.3-70b-versatile}") String model,
                      @Value("${app.groq.base-url:https://api.groq.com/openai/v1}") String baseUrl) {
        this.http = http;
        this.json = json;
        this.keys = Arrays.stream(apiKeys.split("[,\\s]+")).map(String::trim).filter(k -> !k.isEmpty()).toList();
        this.model = model;
        this.configuredModel = model;
        this.baseUrl = baseUrl.replaceAll("/+$", "");
        if (keys.isEmpty()) {
            log.warn("GROQ_API_KEYS is not set. The chatbot will answer with a setup message until it is.");
        } else {
            log.info("Chatbot ready with {} Groq key(s), model {}", keys.size(), model);
        }
    }

    public boolean configured() {
        return !keys.isEmpty();
    }

    /** Sends the conversation and returns the assistant's reply text. */
    public String chat(List<Map<String, String>> messages) {
        return chat(messages, 1024);
    }

    /** Same, with room for a longer reply (used when generating a whole course). */
    public String chat(List<Map<String, String>> messages, int maxTokens) {
        if (keys.isEmpty()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The chatbot isn't set up yet. Add GROQ_API_KEYS to the .env file and restart the backend.");
        }
        int start = Math.floorMod(next.getAndIncrement(), keys.size());
        boolean rateLimited = false;
        boolean triedOtherModel = false;
        for (int i = 0; i < keys.size(); i++) {
            int index = (start + i) % keys.size();
            try {
                Http.Response res = post(keys.get(index), messages, maxTokens);
                if (!res.ok() && !triedOtherModel && modelMissing(res)) {
                    // Groq retires models from time to time. Ask it which ones exist now and retry once.
                    triedOtherModel = true;
                    String replacement = pickAvailableModel(keys.get(index));
                    if (replacement != null) {
                        log.warn("Groq model '{}' is not available. Switching to '{}'. Set GROQ_MODEL in .env to choose one yourself.", model, replacement);
                        model = replacement;
                        res = post(keys.get(index), messages, maxTokens);
                    }
                }
                if (res.ok()) {
                    String reply = json.readTree(res.body()).path("choices").path(0).path("message").path("content").asText("");
                    if (!reply.isBlank()) {
                        return reply;
                    }
                    log.warn("Groq key #{} returned an empty reply", index + 1);
                    continue;
                }
                rateLimited |= res.status() == 429;
                // Never log the key itself, only which one it was.
                log.warn("Groq key #{} failed with HTTP {}: {}", index + 1, res.status(), errorMessage(res.body()));
                if (res.status() == 400 || res.status() == 404 || res.status() == 413) {
                    // The request itself is the problem (bad model name, too long), so another key won't help.
                    throw new ApiException(HttpStatus.BAD_GATEWAY, "The chatbot couldn't answer: " + errorMessage(res.body()));
                }
            } catch (ApiException e) {
                throw e;
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            } catch (Exception e) {
                log.warn("Groq key #{} failed: {}", index + 1, e.toString());
            }
        }
        throw new ApiException(rateLimited ? HttpStatus.TOO_MANY_REQUESTS : HttpStatus.BAD_GATEWAY,
                rateLimited ? "The chatbot has hit its free usage limit for now. Try again in a minute."
                            : "The chatbot couldn't be reached. Check the Groq keys and your internet connection.");
    }

    private Http.Response post(String key, List<Map<String, String>> messages, int maxTokens) throws Exception {
        String body = json.writeValueAsString(Map.of("model", model, "messages", messages, "temperature", 0.3, "max_tokens", maxTokens));
        return http.send("POST", baseUrl + "/chat/completions",
                Map.of("Authorization", "Bearer " + key, "Content-Type", "application/json"), body, Duration.ofSeconds(45));
    }

    private boolean modelMissing(Http.Response res) {
        if (res.status() != 404 && res.status() != 400) {
            return false;
        }
        String text = res.body().toLowerCase(Locale.ROOT);
        return text.contains("model_not_found") || text.contains("model_decommissioned")
                || (text.contains("model") && (text.contains("does not exist") || text.contains("decommissioned")));
    }

    /**
     * Asks Groq for its current model list and picks a general chat model:
     * speech, safety and embedding models are skipped, and larger general-purpose Llama models are preferred.
     */
    private String pickAvailableModel(String key) {
        try {
            Http.Response res = http.send("GET", baseUrl + "/models", Map.of("Authorization", "Bearer " + key), null, Duration.ofSeconds(10));
            if (!res.ok()) {
                return null;
            }
            String best = null;
            int bestScore = Integer.MIN_VALUE;
            for (JsonNode m : json.readTree(res.body()).path("data")) {
                String id = m.path("id").asText("");
                String lower = id.toLowerCase(Locale.ROOT);
                if (id.isBlank() || id.equals(configuredModel) || !m.path("active").asBoolean(true)
                        || NOT_CHAT.stream().anyMatch(lower::contains)) {
                    continue;
                }
                int score = 0;
                if (lower.contains("versatile")) score += 4;
                if (lower.contains("llama")) score += 3;
                if (lower.contains("70b") || lower.contains("90b") || lower.contains("120b")) score += 2;
                if (lower.contains("instant") || lower.contains("8b")) score += 1;
                if (lower.contains("preview") || lower.contains("vision")) score -= 2;
                if (score > bestScore || (score == bestScore && best != null && id.compareTo(best) > 0)) {
                    best = id;
                    bestScore = score;
                }
            }
            return best;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return null;
        } catch (Exception e) {
            log.warn("Could not read Groq's model list: {}", e.toString());
            return null;
        }
    }

    private String errorMessage(String body) {
        try {
            JsonNode node = json.readTree(body);
            String message = node.path("error").path("message").asText("");
            return message.isBlank() ? "no details" : message;
        } catch (Exception e) {
            return "no details";
        }
    }
}
