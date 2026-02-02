package com.interviewcoach.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewcoach.config.LlmProperties;
import com.interviewcoach.dto.llm.OpenAiRequest;
import com.interviewcoach.dto.llm.OpenAiResponse;
import com.interviewcoach.dto.llm.OpenAiStreamChunk;
import com.interviewcoach.service.LlmService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(name = "llm.provider", havingValue = "openai", matchIfMissing = true)
public class OpenAiLlmService implements LlmService {

    private static final String OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";

    private final WebClient webClient;
    private final LlmProperties llmProperties;
    private final ObjectMapper objectMapper;

    @Override
    public String chat(List<ChatMessage> messages, String systemPrompt) {
        OpenAiRequest request = buildRequest(messages, systemPrompt, false);

        OpenAiResponse response = webClient.post()
                .uri(OPENAI_API_URL)
                .header("Authorization", "Bearer " + llmProperties.apiKey())
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(request)
                .retrieve()
                .bodyToMono(OpenAiResponse.class)
                .block();

        if (response == null || response.choices() == null || response.choices().isEmpty()) {
            throw new RuntimeException("Empty response from OpenAI");
        }

        String content = response.choices().get(0).message().content();
        log.debug("OpenAI response tokens: {}", response.usage());
        return content;
    }

    @Override
    public Flux<String> chatStream(List<ChatMessage> messages, String systemPrompt) {
        OpenAiRequest request = buildRequest(messages, systemPrompt, true);

        return webClient.post()
                .uri(OPENAI_API_URL)
                .header("Authorization", "Bearer " + llmProperties.apiKey())
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(request)
                .retrieve()
                .bodyToFlux(String.class)
                .filter(line -> !line.isBlank() && !line.equals("[DONE]"))
                .map(line -> {
                    String data = line.startsWith("data: ") ? line.substring(6) : line;
                    if (data.equals("[DONE]")) return "";
                    try {
                        OpenAiStreamChunk chunk = objectMapper.readValue(data, OpenAiStreamChunk.class);
                        if (chunk.choices() != null && !chunk.choices().isEmpty()) {
                            String content = chunk.choices().get(0).delta().content();
                            return content != null ? content : "";
                        }
                    } catch (Exception e) {
                        log.trace("Skipping unparseable chunk: {}", data);
                    }
                    return "";
                })
                .filter(s -> !s.isEmpty());
    }

    private OpenAiRequest buildRequest(List<ChatMessage> messages, String systemPrompt, boolean stream) {
        List<OpenAiRequest.Message> openAiMessages = new ArrayList<>();
        openAiMessages.add(new OpenAiRequest.Message("system", systemPrompt));

        for (ChatMessage msg : messages) {
            openAiMessages.add(new OpenAiRequest.Message(msg.role(), msg.content()));
        }

        return new OpenAiRequest(
                llmProperties.model(),
                openAiMessages,
                llmProperties.temperature(),
                llmProperties.maxTokens(),
                stream ? true : null
        );
    }
}
