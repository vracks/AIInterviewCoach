package com.interviewcoach.model;

import com.interviewcoach.service.LlmService.ChatMessage;
import lombok.Data;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
public class InterviewSession {
    private final String id;
    private final InterviewRole role;
    private final DifficultyLevel difficulty;
    private final List<ChatMessage> conversationHistory = new ArrayList<>();
    private int questionCount;
    private final Instant createdAt = Instant.now();
    private Instant lastActivityAt = Instant.now();

    public InterviewSession(String id, InterviewRole role, DifficultyLevel difficulty) {
        this.id = id;
        this.role = role;
        this.difficulty = difficulty;
    }

    public void addMessage(ChatMessage message) {
        conversationHistory.add(message);
        lastActivityAt = Instant.now();
    }

    public void incrementQuestionCount() {
        questionCount++;
        lastActivityAt = Instant.now();
    }

    public boolean isExpired() {
        return Instant.now().isAfter(createdAt.plusSeconds(7200));
    }
}
