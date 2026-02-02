package com.interviewcoach.dto.llm;

import java.util.List;

public record OpenAiStreamChunk(
        String id,
        String object,
        List<Choice> choices
) {
    public record Choice(int index, Delta delta, String finishReason) {
        public record Delta(String role, String content) {
        }
    }
}
