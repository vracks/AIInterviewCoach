package com.interviewcoach.dto;

public record ImproveAnswerResponse(
        String sessionId,
        String improvedAnswer,
        String explanation
) {
}
