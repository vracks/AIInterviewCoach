package com.interviewcoach.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "llm")
public record LlmProperties(
        String provider,
        String apiKey,
        String model,
        double temperature,
        int maxTokens
) {
}
