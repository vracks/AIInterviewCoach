package com.interviewcoach.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewcoach.model.AnswerScore;
import com.interviewcoach.model.InterviewSession;
import com.interviewcoach.prompt.PromptTemplate;
import com.interviewcoach.service.LlmService.ChatMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ScoringService {

    private final LlmService llmService;
    private final PromptTemplate promptTemplate;
    private final ObjectMapper objectMapper;

    public AnswerScore scoreLastAnswer(InterviewSession session) {
        List<ChatMessage> history = session.getConversationHistory();
        if (history.size() < 2) {
            throw new IllegalStateException("No answer to score yet");
        }

        // Find the last question-answer pair
        String lastAnswer = null;
        String lastQuestion = null;
        for (int i = history.size() - 1; i >= 0; i--) {
            if (history.get(i).role().equals("user") && lastAnswer == null) {
                lastAnswer = history.get(i).content();
            }
            if (history.get(i).role().equals("assistant") && lastAnswer != null) {
                lastQuestion = history.get(i).content();
                break;
            }
        }

        if (lastQuestion == null || lastAnswer == null) {
            throw new IllegalStateException("Could not find question-answer pair");
        }

        String scoringPrompt = promptTemplate.load("scoring-prompt.txt", Map.of(
                "role", session.getRole().getDisplayName(),
                "difficulty", session.getDifficulty().getDisplayName(),
                "question", lastQuestion,
                "answer", lastAnswer
        ));

        String jsonResponse = llmService.chat(List.of(), scoringPrompt);
        return parseScore(jsonResponse);
    }

    public String improveAnswer(InterviewSession session, String originalAnswer) {
        List<ChatMessage> history = session.getConversationHistory();

        // Find the question for this answer
        String question = null;
        for (int i = history.size() - 1; i >= 0; i--) {
            if (history.get(i).role().equals("assistant")) {
                question = history.get(i).content();
                break;
            }
        }

        String improvePrompt = promptTemplate.load("improve-answer-prompt.txt", Map.of(
                "role", session.getRole().getDisplayName(),
                "question", question != null ? question : "the interview question",
                "answer", originalAnswer
        ));

        return llmService.chat(List.of(), improvePrompt);
    }

    public String generateSessionSummary(InterviewSession session) {
        String summaryPrompt = promptTemplate.load("session-summary-prompt.txt", Map.of(
                "role", session.getRole().getDisplayName(),
                "difficulty", session.getDifficulty().getDisplayName(),
                "questionCount", String.valueOf(session.getQuestionCount())
        ));

        List<ChatMessage> messages = List.of(
                new ChatMessage("user",
                        "Here is the full interview conversation:\n\n" + formatConversation(session))
        );

        return llmService.chat(messages, summaryPrompt);
    }

    private AnswerScore parseScore(String jsonResponse) {
        try {
            // Extract JSON from potential markdown code blocks
            String json = jsonResponse;
            if (json.contains("```json")) {
                json = json.substring(json.indexOf("```json") + 7);
                json = json.substring(0, json.indexOf("```"));
            } else if (json.contains("```")) {
                json = json.substring(json.indexOf("```") + 3);
                json = json.substring(0, json.indexOf("```"));
            }
            return objectMapper.readValue(json.trim(), AnswerScore.class);
        } catch (Exception e) {
            log.error("Failed to parse score JSON: {}", jsonResponse, e);
            return new AnswerScore(5, 5, 5, 5, 5,
                    "Unable to parse detailed score. " + jsonResponse,
                    List.of(), List.of());
        }
    }

    private String formatConversation(InterviewSession session) {
        StringBuilder sb = new StringBuilder();
        for (ChatMessage msg : session.getConversationHistory()) {
            String label = msg.role().equals("assistant") ? "Interviewer" : "Candidate";
            sb.append(label).append(": ").append(msg.content()).append("\n\n");
        }
        return sb.toString();
    }
}
