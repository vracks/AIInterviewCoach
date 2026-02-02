package com.interviewcoach.controller;

import com.interviewcoach.dto.ChatRequest;
import com.interviewcoach.dto.ChatResponse;
import com.interviewcoach.prompt.PromptTemplate;
import com.interviewcoach.service.LlmService;
import com.interviewcoach.service.LlmService.ChatMessage;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final LlmService llmService;
    private final PromptTemplate promptTemplate;

    @PostMapping
    public ResponseEntity<ChatResponse> chat(@Valid @RequestBody ChatRequest request) {
        String systemPrompt = promptTemplate.load("system-prompt.txt");
        String sessionId = request.sessionId() != null ? request.sessionId() : UUID.randomUUID().toString();

        List<ChatMessage> messages = List.of(
                new ChatMessage("user", request.message())
        );

        String reply = llmService.chat(messages, systemPrompt);

        return ResponseEntity.ok(new ChatResponse(
                sessionId,
                reply,
                System.currentTimeMillis()
        ));
    }
}
