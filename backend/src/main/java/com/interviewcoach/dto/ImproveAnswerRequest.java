package com.interviewcoach.dto;

import jakarta.validation.constraints.NotBlank;

public record ImproveAnswerRequest(
        @NotBlank String sessionId,
        @NotBlank String originalAnswer
) {
}
