package com.interviewcoach.service;

import com.interviewcoach.model.AnswerScore;
import com.interviewcoach.model.DifficultyLevel;
import com.interviewcoach.model.InterviewRole;
import com.interviewcoach.model.InterviewSession;
import com.interviewcoach.prompt.PromptTemplate;
import com.interviewcoach.service.LlmService.ChatMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewService {

    private final LlmService llmService;
    private final SessionService sessionService;
    private final ScoringService scoringService;
    private final PromptTemplate promptTemplate;

    public InterviewSession startInterview(InterviewRole role, DifficultyLevel difficulty) {
        InterviewSession session = sessionService.createSession(role, difficulty);
        String systemPrompt = loadPrompt(role, difficulty);

        String firstQuestion = llmService.chat(List.of(), systemPrompt);
        session.addMessage(new ChatMessage("assistant", firstQuestion));
        session.incrementQuestionCount();

        return session;
    }

    public String continueInterview(String sessionId, String userMessage) {
        InterviewSession session = sessionService.getSession(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found: " + sessionId));

        session.addMessage(new ChatMessage("user", userMessage));

        String systemPrompt = loadPrompt(session.getRole(), session.getDifficulty());
        String reply = llmService.chat(session.getConversationHistory(), systemPrompt);

        session.addMessage(new ChatMessage("assistant", reply));
        session.incrementQuestionCount();

        return reply;
    }

    public Flux<String> continueInterviewStream(String sessionId, String userMessage) {
        InterviewSession session = sessionService.getSession(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found: " + sessionId));

        session.addMessage(new ChatMessage("user", userMessage));

        String systemPrompt = loadPrompt(session.getRole(), session.getDifficulty());
        return llmService.chatStream(session.getConversationHistory(), systemPrompt)
                .doOnNext(chunk -> {})
                .collectList()
                .doOnNext(chunks -> {
                    String fullReply = String.join("", chunks);
                    session.addMessage(new ChatMessage("assistant", fullReply));
                    session.incrementQuestionCount();
                })
                .flatMapMany(chunks -> Flux.fromIterable(chunks));
    }

    public InterviewSession getSession(String sessionId) {
        return sessionService.getSession(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found: " + sessionId));
    }

    public AnswerScore scoreLastAnswer(String sessionId) {
        InterviewSession session = getSession(sessionId);
        return scoringService.scoreLastAnswer(session);
    }

    public String improveAnswer(String sessionId, String originalAnswer) {
        InterviewSession session = getSession(sessionId);
        return scoringService.improveAnswer(session, originalAnswer);
    }

    public String getSessionSummary(String sessionId) {
        InterviewSession session = getSession(sessionId);
        return scoringService.generateSessionSummary(session);
    }

    public void endInterview(String sessionId) {
        sessionService.removeSession(sessionId);
    }

    private String loadPrompt(InterviewRole role, DifficultyLevel difficulty) {
        String fileName = role.getPromptPrefix() + "-" + difficulty.getPromptSuffix() + ".txt";
        try {
            return promptTemplate.load(fileName, Map.of(
                    "role", role.getDisplayName(),
                    "difficulty", difficulty.getDisplayName()
            ));
        } catch (Exception e) {
            log.warn("Role-specific prompt not found: {}, falling back to default", fileName);
            return promptTemplate.load("system-prompt.txt");
        }
    }
}
