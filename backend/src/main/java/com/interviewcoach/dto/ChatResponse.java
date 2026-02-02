package com.interviewcoach.dto;

public record ChatResponse(
        String sessionId,
        String message,
        long timestamp
) {
}
