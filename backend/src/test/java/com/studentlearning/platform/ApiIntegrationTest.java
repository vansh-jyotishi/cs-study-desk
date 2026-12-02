package com.studentlearning.platform;

import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private String register(String email) throws Exception {
        String body = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Asha\",\"email\":\"" + email + "\",\"password\":\"secret123\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token", notNullValue()))
                .andExpect(jsonPath("$.user.email", is(email.toLowerCase())))
                .andReturn().getResponse().getContentAsString();
        JsonNode node = json.readTree(body);
        return node.get("token").asText();
    }

    @Test
    void registerLoginAndMe() throws Exception {
        String token = register("Asha@Example.com");

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Asha")))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"asha@example.com\",\"password\":\"secret123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", notNullValue()));

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"asha@example.com\",\"password\":\"wrong-pass\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error", is("Wrong email or password.")));
    }

    @Test
    void duplicateEmailAndBadInputAreRejected() throws Exception {
        register("dup@example.com");
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"B\",\"email\":\"dup@example.com\",\"password\":\"secret123\"}"))
                .andExpect(status().isConflict());
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"B\",\"email\":\"not-an-email\",\"password\":\"short\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void progressNeedsLoginAndTracksBestAndLast() throws Exception {
        mvc.perform(get("/api/progress")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/progress").header("Authorization", "Bearer forged.token")).andExpect(status().isUnauthorized());

        String auth = "Bearer " + register("progress@example.com");
        mvc.perform(get("/api/progress").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.testsTaken", is(0)));

        attempt(auth, "{\"courseId\":\"java\",\"score\":5,\"total\":8}");
        attempt(auth, "{\"courseId\":\"java\",\"score\":7,\"total\":8}");
        attempt(auth, "{\"courseId\":\"java\",\"score\":4,\"total\":8}");
        attempt(auth, "{\"courseId\":\"dsa\",\"score\":8,\"total\":8}");

        mvc.perform(get("/api/progress").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.testsTaken", is(4)))
                .andExpect(jsonPath("$.coursesAttempted", is(2)))
                .andExpect(jsonPath("$.courses.java.attempts", is(3)))
                .andExpect(jsonPath("$.courses.java.bestScore", is(7)))
                .andExpect(jsonPath("$.courses.java.lastScore", is(4)))
                .andExpect(jsonPath("$.averageBestPercent", is(94)));

        mvc.perform(post("/api/progress/attempts").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":\"java\",\"score\":9,\"total\":8}"))
                .andExpect(status().isBadRequest());
    }

    private void attempt(String auth, String body) throws Exception {
        mvc.perform(post("/api/progress/attempts")
                        .header("Authorization", auth).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk());
    }
}
