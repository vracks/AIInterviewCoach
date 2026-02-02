package com.interviewcoach.service;

import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;

@Slf4j
@Service
public class CostTrackingService {

    private final double inputPerMillion;
    private final double outputPerMillion;
    private final double dailyLimit;

    private final AtomicLong dailyInputTokens = new AtomicLong(0);
    private final AtomicLong dailyOutputTokens = new AtomicLong(0);
    private final AtomicReference<LocalDate> currentDate = new AtomicReference<>(LocalDate.now());

    @Getter
    private volatile long totalInputTokens = 0;
    @Getter
    private volatile long totalOutputTokens = 0;

    public CostTrackingService(
            @Value("${cost.input-per-million:0.15}") double inputPerMillion,
            @Value("${cost.output-per-million:0.60}") double outputPerMillion,
            @Value("${cost.daily-limit:10.00}") double dailyLimit) {
        this.inputPerMillion = inputPerMillion;
        this.outputPerMillion = outputPerMillion;
        this.dailyLimit = dailyLimit;
    }

    public void recordUsage(int inputTokens, int outputTokens) {
        resetIfNewDay();
        dailyInputTokens.addAndGet(inputTokens);
        dailyOutputTokens.addAndGet(outputTokens);
        totalInputTokens += inputTokens;
        totalOutputTokens += outputTokens;
    }

    public boolean isDailyLimitExceeded() {
        resetIfNewDay();
        return getDailyCost() >= dailyLimit;
    }

    public double getDailyCost() {
        return (dailyInputTokens.get() * inputPerMillion / 1_000_000)
                + (dailyOutputTokens.get() * outputPerMillion / 1_000_000);
    }

    public double getTotalCost() {
        return (totalInputTokens * inputPerMillion / 1_000_000)
                + (totalOutputTokens * outputPerMillion / 1_000_000);
    }

    public UsageStats getUsageStats() {
        return new UsageStats(
                dailyInputTokens.get(),
                dailyOutputTokens.get(),
                getDailyCost(),
                dailyLimit,
                totalInputTokens,
                totalOutputTokens,
                getTotalCost()
        );
    }

    @Scheduled(cron = "0 0 0 * * *")
    public void resetDaily() {
        dailyInputTokens.set(0);
        dailyOutputTokens.set(0);
        currentDate.set(LocalDate.now());
        log.info("Daily cost tracking reset");
    }

    private void resetIfNewDay() {
        LocalDate today = LocalDate.now();
        if (!today.equals(currentDate.get())) {
            currentDate.set(today);
            dailyInputTokens.set(0);
            dailyOutputTokens.set(0);
        }
    }

    public record UsageStats(
            long dailyInputTokens,
            long dailyOutputTokens,
            double dailyCost,
            double dailyLimit,
            long totalInputTokens,
            long totalOutputTokens,
            double totalCost
    ) {
    }
}
