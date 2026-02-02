package com.interviewcoach.dto.llm;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record GeminiRequest(
        List<Content> contents,
        GenerationConfig generationConfig,
        SystemInstruction systemInstruction
) {
    public record Content(String role, List<Part> parts) {
    }

    public record Part(String text) {
    }

    public record GenerationConfig(double temperature, int maxOutputTokens) {
    }

    public record SystemInstruction(List<Part> parts) {
    }
}
