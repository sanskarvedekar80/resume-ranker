package com.resumeranker.controller;

import com.resumeranker.dto.ShortlistedCandidateResponse;
import com.resumeranker.entity.CandidateApplication;
import com.resumeranker.service.ShortlistService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shortlist")
public class ShortlistController {

    private final ShortlistService shortlistService;


    public ShortlistController(
            ShortlistService shortlistService) {

        this.shortlistService = shortlistService;
    }


    // ==========================================
    // SHORTLIST CANDIDATE
    // ==========================================

    @PostMapping
    public ResponseEntity<CandidateApplication>
    shortlistCandidate(
            @RequestParam Long jobId,
            @RequestParam Long resumeId) {

        return ResponseEntity.ok(
                shortlistService
                        .shortlistCandidate(
                                jobId,
                                resumeId
                        )
        );
    }


    // ==========================================
    // GET SHORTLISTED CANDIDATES
    // ==========================================

    @GetMapping("/{jobId}")
    public ResponseEntity<
            List<ShortlistedCandidateResponse>
            >
    getShortlistedCandidates(
            @PathVariable Long jobId) {

        return ResponseEntity.ok(
                shortlistService
                        .getShortlistedCandidates(jobId)
        );
    }

}