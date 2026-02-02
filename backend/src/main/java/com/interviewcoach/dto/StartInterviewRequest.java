package com.interviewcoach.dto;

import com.interviewcoach.model.DifficultyLevel;
import com.interviewcoach.model.InterviewRole;
import jakarta.validation.constraints.NotNull;

public record StartInterviewRequest(
        @NotNull(message = "Role is required")
        InterviewRole role,
        @NotNull(message = "Difficulty is required")
        DifficultyLevel difficulty
) {
}
