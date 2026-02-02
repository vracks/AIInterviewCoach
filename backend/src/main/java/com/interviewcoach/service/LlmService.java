package com.interviewcoach.service;

import reactor.core.publisher.Flux;

import java.util.List;

public interface LlmService {

    String chat(List<ChatMessage> messages, String systemPrompt);

    Flux<String> chatStream(List<ChatMessage> messages, String systemPrompt);

    record ChatMessage(String role, String content) {
    }
}
