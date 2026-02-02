package com.interviewcoach.dto.llm;

import java.util.List;

public record OpenAiResponse(
        String id,
        String object,
        List<Choice> choices,
        Usage usage
) {
    public record Choice(int index, Message message, String finishReason) {
        public record Message(String role, String content) {
        }
    }

    public record Usage(int promptTokens, int completionTokens, int totalTokens) {
    }
}
