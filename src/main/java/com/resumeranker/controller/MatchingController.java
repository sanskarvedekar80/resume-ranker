package com.resumeranker.controller;

import com.resumeranker.entity.MatchResult;
import com.resumeranker.service.MatchingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/matching")
public class MatchingController {

    private final MatchingService matchingService;

    public MatchingController(MatchingService matchingService) {
        this.matchingService = matchingService;
    }

    @GetMapping
    public ResponseEntity<MatchResult> calculateMatch(
            @RequestParam Long jobId,
            @RequestParam Long resumeId) {

        return ResponseEntity.ok(
                matchingService.calculateMatch(jobId, resumeId)
        );
    }
    @GetMapping("/skill-gap")
    public ResponseEntity<com.resumeranker.entity.SkillGapResult> calculateSkillGap(
            @RequestParam Long jobId,
            @RequestParam Long resumeId) {

        return ResponseEntity.ok(
                matchingService.calculateSkillGap(jobId, resumeId)
        );
    }
    @GetMapping("/recommendation")
    public ResponseEntity<com.resumeranker.entity.RecommendationResult> getRecommendation(
            @RequestParam Long jobId,
            @RequestParam Long resumeId) {

        return ResponseEntity.ok(
                matchingService.getRecommendation(jobId, resumeId)
        );
    }
}
