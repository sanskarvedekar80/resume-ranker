
package com.resumeranker.controller;

import com.resumeranker.dto.ApplyJobRequest;
import com.resumeranker.entity.CandidateApplication;
import com.resumeranker.entity.User;
import com.resumeranker.entity.Role;
import com.resumeranker.service.CandidateApplicationService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "http://localhost:5173")
public class CandidateApplicationController {

    private final CandidateApplicationService applicationService;

    public CandidateApplicationController(
            CandidateApplicationService applicationService
    ) {
        this.applicationService = applicationService;
    }

    // =========================================
    // APPLY FOR A JOB
    // =========================================

    @PostMapping("/apply/{jobId}")
    public ResponseEntity<?> applyForJob(
            @PathVariable Long jobId,
            @RequestBody ApplyJobRequest request,
            Authentication authentication
    ) {

        try {

            User user = (User) authentication.getPrincipal();

            if (user.getRole() != Role.CANDIDATE) {
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body(Map.of("message",
                                "Only candidates can apply for jobs"));
            }

            CandidateApplication application =
                    applicationService.applyForJob(
                            user.getEmail(),
                            jobId,
                            request.getResumeId()
                    );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(application);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // =========================================
    // GET MY APPLICATIONS
    // =========================================

    @GetMapping("/my-applications")
    public ResponseEntity<?> getMyApplications(
            Authentication authentication
    ) {

        try {

            User user = (User) authentication.getPrincipal();

            if (user.getRole() != Role.CANDIDATE) {
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body(Map.of("message",
                                "Only candidates can view applications"));
            }

            List<CandidateApplication> applications =
                    applicationService.getCandidateApplications(
                            user.getEmail()
                    );

            return ResponseEntity.ok(applications);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // =========================================
    // WITHDRAW APPLICATION
    // =========================================

    @PutMapping("/withdraw/{applicationId}")
    public ResponseEntity<?> withdrawApplication(
            @PathVariable Long applicationId,
            Authentication authentication
    ) {

        try {

            User user = (User) authentication.getPrincipal();

            if (user.getRole() != Role.CANDIDATE) {
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body(Map.of("message",
                                "Only candidates can withdraw applications"));
            }

            CandidateApplication application =
                    applicationService.withdrawApplication(
                            user.getEmail(),
                            applicationId
                    );

            return ResponseEntity.ok(application);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }
}
