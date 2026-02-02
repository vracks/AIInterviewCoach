package com.interviewcoach.dto;

import com.interviewcoach.model.AnswerScore;

import java.util.List;

public record SessionSummaryResponse(
        String sessionId,
        double averageScore,
        List<QuestionBreakdown> questions,
        List<String> topStrengths,
        List<String> areasToImprove,
        String overallFeedback
) {
    public record QuestionBreakdown(
            String question,
            String answer,
            AnswerScore score
    ) {
    }
}
