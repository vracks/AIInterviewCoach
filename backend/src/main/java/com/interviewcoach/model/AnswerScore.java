package com.interviewcoach.model;

import java.util.List;

public record AnswerScore(
        int overallScore,
        int technicalAccuracy,
        int completeness,
        int clarity,
        int depth,
        String feedback,
        List<String> strengths,
        List<String> improvements
) {
}
