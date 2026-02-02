package com.interviewcoach.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;

@Slf4j
@Service
public class RateLimitService {

    private final int requestsPerMinute;
    private final ConcurrentHashMap<String, ConcurrentLinkedQueue<Long>> requestLog = new ConcurrentHashMap<>();

    public RateLimitService(@Value("${rate-limit.requests-per-minute:30}") int requestsPerMinute) {
        this.requestsPerMinute = requestsPerMinute;
    }

    public boolean isAllowed(String clientId) {
        long now = System.currentTimeMillis();
        long windowStart = now - 60_000;

        ConcurrentLinkedQueue<Long> timestamps = requestLog.computeIfAbsent(clientId, k -> new ConcurrentLinkedQueue<>());

        // Remove old entries
        while (!timestamps.isEmpty() && timestamps.peek() < windowStart) {
            timestamps.poll();
        }

        if (timestamps.size() >= requestsPerMinute) {
            log.warn("Rate limit exceeded for client: {}", clientId);
            return false;
        }

        timestamps.add(now);
        return true;
    }

    public int getRemainingRequests(String clientId) {
        long windowStart = System.currentTimeMillis() - 60_000;
        ConcurrentLinkedQueue<Long> timestamps = requestLog.get(clientId);
        if (timestamps == null) return requestsPerMinute;

        while (!timestamps.isEmpty() && timestamps.peek() < windowStart) {
            timestamps.poll();
        }

        return Math.max(0, requestsPerMinute - timestamps.size());
    }
}
