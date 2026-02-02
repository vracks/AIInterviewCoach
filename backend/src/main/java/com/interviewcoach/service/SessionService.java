package com.interviewcoach.service;

import com.interviewcoach.model.DifficultyLevel;
import com.interviewcoach.model.InterviewRole;
import com.interviewcoach.model.InterviewSession;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
public class SessionService {

    private final ConcurrentHashMap<String, InterviewSession> sessions = new ConcurrentHashMap<>();

    public InterviewSession createSession(InterviewRole role, DifficultyLevel difficulty) {
        String id = UUID.randomUUID().toString();
        InterviewSession session = new InterviewSession(id, role, difficulty);
        sessions.put(id, session);
        log.debug("Created session {} for role={} difficulty={}", id, role, difficulty);
        return session;
    }

    public Optional<InterviewSession> getSession(String sessionId) {
        InterviewSession session = sessions.get(sessionId);
        if (session != null && session.isExpired()) {
            sessions.remove(sessionId);
            log.debug("Session {} expired and removed", sessionId);
            return Optional.empty();
        }
        return Optional.ofNullable(session);
    }

    public void removeSession(String sessionId) {
        sessions.remove(sessionId);
        log.debug("Removed session {}", sessionId);
    }

    public List<InterviewSession> getAllSessions() {
        return new ArrayList<>(sessions.values());
    }

    @Scheduled(fixedRate = 300_000) // every 5 minutes
    public void cleanupExpiredSessions() {
        int before = sessions.size();
        sessions.entrySet().removeIf(entry -> entry.getValue().isExpired());
        int removed = before - sessions.size();
        if (removed > 0) {
            log.info("Cleaned up {} expired sessions", removed);
        }
    }
}
