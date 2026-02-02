package com.interviewcoach.dto;

import com.interviewcoach.model.DifficultyLevel;
import com.interviewcoach.model.InterviewRole;

public record StartInterviewResponse(
        String sessionId,
        String firstQuestion,
        InterviewRole role,
        DifficultyLevel difficulty
) {
}
