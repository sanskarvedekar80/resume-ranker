package com.resumeranker.controller;

import com.resumeranker.entity.MatchResult;
import com.resumeranker.service.RankingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ranking")
public class RankingController {

    private final RankingService rankingService;

    public RankingController(RankingService rankingService) {
        this.rankingService = rankingService;
    }

    @GetMapping("/{jobId}")
    public ResponseEntity<List<MatchResult>> rankCandidates(
            @PathVariable Long jobId) {

        return ResponseEntity.ok(
                rankingService.rankCandidates(jobId)
        );
    }
    
    @GetMapping("/{jobId}/filter")
    public ResponseEntity<List<MatchResult>> filterCandidates(
            @PathVariable Long jobId,
            @RequestParam double minScore) {

        List<MatchResult> results =
                rankingService.rankCandidates(jobId);

        List<MatchResult> filteredResults = results.stream()
                .filter(result -> result.getOverallScore() >= minScore)
                .toList();

        return ResponseEntity.ok(filteredResults);
    }
}