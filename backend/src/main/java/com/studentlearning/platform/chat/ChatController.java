package com.studentlearning.platform.chat;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.studentlearning.platform.auth.AuthService;
import com.studentlearning.platform.common.ApiException;

/** The study chatbot. Every endpoint needs a logged-in student. */
@RestController
@RequestMapping("/api/chat")
public class ChatController {

    public record ChatRequest(List<ChatService.Message> messages, Boolean useDocuments) { }

    private final AuthService auth;
    private final ChatService chat;
    private final DocumentStore documents;
    private final TextExtractor extractor;
    private final GroqClient groq;

    public ChatController(AuthService auth, ChatService chat, DocumentStore documents, TextExtractor extractor, GroqClient groq) {
        this.auth = auth;
        this.chat = chat;
        this.documents = documents;
        this.extractor = extractor;
        this.groq = groq;
    }

    /** Body: {"messages":[{"role":"user","content":"What is a heap?"}], "useDocuments": true} */
    @PostMapping
    public ChatService.Reply ask(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
                                 @RequestBody ChatRequest req) {
        long userId = auth.requireUser(authorization).getId();
        return chat.ask(userId, req.messages(), req.useDocuments() == null || req.useDocuments());
    }

    @GetMapping("/status")
    public Map<String, Object> status(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        auth.requireUser(authorization);
        return Map.of("configured", groq.configured(), "maxDocuments", DocumentStore.MAX_DOCUMENTS);
    }

    @GetMapping("/documents")
    public List<DocumentStore.DocumentInfo> list(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        return documents.list(auth.requireUser(authorization).getId());
    }

    @PostMapping("/documents")
    @ResponseStatus(HttpStatus.CREATED)
    public DocumentStore.DocumentInfo upload(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
                                             @RequestParam("file") MultipartFile file) {
        long userId = auth.requireUser(authorization).getId();
        if (file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "That file is empty.");
        }
        String name = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename().replaceAll("[\\\\/\\[\\]\\r\\n]", "_");
        if (name.length() > 80) {
            name = name.substring(name.length() - 80);
        }
        return documents.add(userId, name, extractor.extract(file));
    }

    @DeleteMapping("/documents/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
                       @PathVariable("id") String id) {
        documents.remove(auth.requireUser(authorization).getId(), id);
    }
}
