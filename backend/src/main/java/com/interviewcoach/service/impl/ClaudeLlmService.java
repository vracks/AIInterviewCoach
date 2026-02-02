package com.interviewcoach.service.impl;

import com.interviewcoach.config.LlmProperties;
import com.interviewcoach.dto.llm.ClaudeRequest;
import com.interviewcoach.dto.llm.ClaudeResponse;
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
@ConditionalOnProperty(name = "llm.provider", havingValue = "claude")
public class ClaudeLlmService implements LlmService {

    private static final String CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";
    private static final String ANTHROPIC_VERSION = "2023-06-01";

    private final WebClient webClient;
    private final LlmProperties llmProperties;

    @Override
    public String chat(List<ChatMessage> messages, String systemPrompt) {
        ClaudeRequest request = buildRequest(messages, systemPrompt);

        ClaudeResponse response = webClient.post()
                .uri(CLAUDE_API_URL)
                .header("x-api-key", llmProperties.apiKey())
                .header("anthropic-version", ANTHROPIC_VERSION)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(request)
                .retrieve()
                .bodyToMono(ClaudeResponse.class)
                .block();

        if (response == null || response.content() == null || response.content().isEmpty()) {
            throw new RuntimeException("Empty response from Claude");
        }

        String content = response.content().get(0).text();
        log.debug("Claude response tokens: {}", response.usage());
        return content;
    }

    @Override
    public Flux<String> chatStream(List<ChatMessage> messages, String systemPrompt) {
        return Flux.just(chat(messages, systemPrompt));
    }

    private ClaudeRequest buildRequest(List<ChatMessage> messages, String systemPrompt) {
        List<ClaudeRequest.Message> claudeMessages = new ArrayList<>();

        for (ChatMessage msg : messages) {
            claudeMessages.add(new ClaudeRequest.Message(msg.role(), msg.content()));
        }

        // If no messages, add a placeholder to satisfy the API requirement
        if (claudeMessages.isEmpty()) {
            claudeMessages.add(new ClaudeRequest.Message("user", "Begin the interview."));
        }

        return new ClaudeRequest(
                llmProperties.model(),
                llmProperties.maxTokens(),
                systemPrompt,
                claudeMessages,
                null
        );
    }
}
