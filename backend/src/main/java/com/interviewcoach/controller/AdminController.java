package com.interviewcoach.controller;

import com.interviewcoach.service.CostTrackingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final CostTrackingService costTrackingService;

    @GetMapping("/usage")
    public ResponseEntity<CostTrackingService.UsageStats> getUsage() {
        return ResponseEntity.ok(costTrackingService.getUsageStats());
    }
}
