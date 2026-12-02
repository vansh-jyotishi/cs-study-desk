package com.studentlearning.platform.common;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import java.util.zip.GZIPInputStream;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/** Small helper for calling other services' JSON APIs. */
@Component
public class Http {

    public record Response(int status, String body) {
        public boolean ok() { return status >= 200 && status < 300; }
    }

    private static final String USER_AGENT = "CSStudyDesk/0.4 (student learning project)";

    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();
    private final ObjectMapper json;

    public Http(ObjectMapper json) {
        this.json = json;
    }

    public static String enc(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    /** GET a URL and parse the JSON. Throws if the call fails or the status isn't 2xx. */
    public JsonNode getJson(String url, Duration timeout) throws IOException, InterruptedException {
        Response res = send("GET", url, Map.of("Accept", "application/json"), null, timeout);
        if (!res.ok()) {
            throw new IOException("HTTP " + res.status() + " from " + URI.create(url).getHost());
        }
        return json.readTree(res.body());
    }

    public Response send(String method, String url, Map<String, String> headers, String body, Duration timeout)
            throws IOException, InterruptedException {
        HttpRequest.Builder req = HttpRequest.newBuilder(URI.create(url))
                .timeout(timeout)
                .header("User-Agent", USER_AGENT)
                .header("Accept-Encoding", "gzip");
        headers.forEach(req::header);
        req.method(method, body == null ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8));
        HttpResponse<byte[]> res = client.send(req.build(), HttpResponse.BodyHandlers.ofByteArray());
        byte[] bytes = res.body();
        // Some APIs (Stack Exchange) always send gzip, and Java's HttpClient doesn't unpack it by itself.
        boolean gzip = res.headers().firstValue("Content-Encoding").map(v -> v.toLowerCase().contains("gzip")).orElse(false);
        if (gzip && bytes.length > 0) {
            try (GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(bytes))) {
                bytes = in.readAllBytes();
            }
        }
        return new Response(res.statusCode(), new String(bytes, StandardCharsets.UTF_8));
    }
}
