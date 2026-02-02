package com.interviewcoach.dto.llm;

import java.util.List;

public record ClaudeResponse(
        String id,
        String type,
        String role,
        List<Content> content,
        Usage usage
) {
    public record Content(String type, String text) {
    }

    public record Usage(int inputTokens, int outputTokens) {
    }
}
