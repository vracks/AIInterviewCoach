package com.interviewcoach.dto;

import com.interviewcoach.model.AnswerScore;

public record ScoreResponse(
        String sessionId,
        AnswerScore score
) {
}
