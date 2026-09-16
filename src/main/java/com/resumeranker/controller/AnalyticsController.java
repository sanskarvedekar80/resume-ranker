package com.resumeranker.controller;

import com.resumeranker.entity.AnalyticsResult;
import com.resumeranker.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/{jobId}")
    public ResponseEntity<AnalyticsResult> getJobAnalytics(
            @PathVariable Long jobId) {

        return ResponseEntity.ok(
                analyticsService.getJobAnalytics(jobId)
        );
    }
}