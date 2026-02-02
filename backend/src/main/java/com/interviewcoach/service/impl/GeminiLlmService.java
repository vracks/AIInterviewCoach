package com.interviewcoach.service.impl;

import com.interviewcoach.config.LlmProperties;
import com.interviewcoach.dto.llm.GeminiRequest;
import com.interviewcoach.dto.llm.GeminiResponse;
import com.interviewcoach.service.LlmService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(name = "llm.provider", havingValue = "gemini")
public class GeminiLlmService implements LlmService {

    private static final String GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models/";

    private final WebClient webClient;
    private final LlmProperties llmProperties;

    @Override
    public String chat(List<ChatMessage> messages, String systemPrompt) {
        GeminiRequest request = buildRequest(messages, systemPrompt);
        String url = GEMINI_API_BASE + llmProperties.model() + ":generateContent?key=" + llmProperties.apiKey();

        GeminiResponse response = webClient.post()
                .uri(url)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(request)
                .retrieve()
                .bodyToMono(GeminiResponse.class)
                .block();

        if (response == null || response.candidates() == null || response.candidates().isEmpty()) {
            throw new RuntimeException("Empty response from Gemini");
        }

        String content = response.candidates().get(0).content().parts().get(0).text();
        log.debug("Gemini response tokens: {}", response.usageMetadata());
        return content;
    }

    @Override
    public Flux<String> chatStream(List<ChatMessage> messages, String systemPrompt) {
        return Flux.just(chat(messages, systemPrompt));
    }

    private GeminiRequest buildRequest(List<ChatMessage> messages, String systemPrompt) {
        List<GeminiRequest.Content> contents = new ArrayList<>();

        for (ChatMessage msg : messages) {
            String role = msg.role().equals("assistant") ? "model" : "user";
            contents.add(new GeminiRequest.Content(
                    role,
                    List.of(new GeminiRequest.Part(msg.content()))
            ));
        }

        // If no messages, add a placeholder
        if (contents.isEmpty()) {
            contents.add(new GeminiRequest.Content(
                    "user",
                    List.of(new GeminiRequest.Part("Begin the interview."))
            ));
        }

        return new GeminiRequest(
                contents,
                new GeminiRequest.GenerationConfig(llmProperties.temperature(), llmProperties.maxTokens()),
                new GeminiRequest.SystemInstruction(List.of(new GeminiRequest.Part(systemPrompt)))
        );
    }
}
