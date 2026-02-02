package com.interviewcoach.controller;

import com.interviewcoach.dto.*;
import com.interviewcoach.model.AnswerScore;
import com.interviewcoach.model.InterviewSession;
import com.interviewcoach.service.CostTrackingService;
import com.interviewcoach.service.InterviewService;
import com.interviewcoach.service.SessionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/interview")
@RequiredArgsConstructor
public class InterviewController {

    private final InterviewService interviewService;
    private final SessionService sessionService;
    private final CostTrackingService costTrackingService;

    @PostMapping("/start")
    public ResponseEntity<StartInterviewResponse> startInterview(
            @Valid @RequestBody StartInterviewRequest request) {
        InterviewSession session = interviewService.startInterview(request.role(), request.difficulty());

        String firstQuestion = session.getConversationHistory().isEmpty()
                ? "Let's begin the interview."
                : session.getConversationHistory().get(0).content();

        return ResponseEntity.ok(new StartInterviewResponse(
                session.getId(),
                firstQuestion,
                session.getRole(),
                session.getDifficulty()
        ));
    }

    @PostMapping("/message")
    public ResponseEntity<ChatResponse> sendMessage(@Valid @RequestBody ChatRequest request) {
        if (request.sessionId() == null) {
            return ResponseEntity.badRequest().build();
        }

        String reply = interviewService.continueInterview(request.sessionId(), request.message());

        return ResponseEntity.ok(new ChatResponse(
                request.sessionId(),
                reply,
                System.currentTimeMillis()
        ));
    }

    @GetMapping(value = "/message/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> sendMessageStream(
            @RequestParam String sessionId,
            @RequestParam String message) {
        return interviewService.continueInterviewStream(sessionId, message);
    }

    @PostMapping("/{sessionId}/score")
    public ResponseEntity<ScoreResponse> scoreAnswer(@PathVariable String sessionId) {
        AnswerScore score = interviewService.scoreLastAnswer(sessionId);
        return ResponseEntity.ok(new ScoreResponse(sessionId, score));
    }

    @PostMapping("/improve")
    public ResponseEntity<ImproveAnswerResponse> improveAnswer(
            @Valid @RequestBody ImproveAnswerRequest request) {
        String improved = interviewService.improveAnswer(request.sessionId(), request.originalAnswer());

        String improvedAnswer = improved;
        String explanation = "";
        if (improved.contains("**Key Differences:**")) {
            int splitIndex = improved.indexOf("**Key Differences:**");
            improvedAnswer = improved.substring(0, splitIndex).trim();
            explanation = improved.substring(splitIndex).trim();
        }

        improvedAnswer = improvedAnswer.replace("**Improved Answer:**", "").trim();

        return ResponseEntity.ok(new ImproveAnswerResponse(
                request.sessionId(), improvedAnswer, explanation));
    }

    @GetMapping("/{sessionId}/summary")
    public ResponseEntity<String> getSessionSummary(@PathVariable String sessionId) {
        String summary = interviewService.getSessionSummary(sessionId);
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/history")
    public ResponseEntity<List<Map<String, Object>>> getHistory() {
        List<Map<String, Object>> history = sessionService.getAllSessions().stream()
                .map(session -> Map.<String, Object>of(
                        "sessionId", session.getId(),
                        "role", session.getRole(),
                        "difficulty", session.getDifficulty(),
                        "questionCount", session.getQuestionCount(),
                        "createdAt", session.getCreatedAt().toString()
                ))
                .toList();
        return ResponseEntity.ok(history);
    }

    @DeleteMapping("/{sessionId}")
    public ResponseEntity<Void> endInterview(@PathVariable String sessionId) {
        interviewService.endInterview(sessionId);
        return ResponseEntity.noContent().build();
    }
}
