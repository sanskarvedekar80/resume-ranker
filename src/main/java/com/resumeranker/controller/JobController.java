package com.resumeranker.controller;

import com.resumeranker.dto.MatchResult;
import com.resumeranker.entity.Job;
import com.resumeranker.service.JobService;
import com.resumeranker.service.ResumeMatchingService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "http://localhost:5173")
public class JobController {

    private final JobService jobService;

    private final ResumeMatchingService resumeMatchingService;

    public JobController(JobService jobService, ResumeMatchingService resumeMatchingService ) {

        this.jobService = jobService;
        this.resumeMatchingService = resumeMatchingService;
    }

    // ==============================
    // CREATE JOB
    // ==============================

    @PostMapping
    public ResponseEntity<Job> createJob(  @RequestBody Job job ) {
 return ResponseEntity.ok( jobService.createJob(job) );
    }

    // ==============================
    // GET ALL JOBS
    // ==============================

    @GetMapping
    public ResponseEntity<List<Job>> getAllJobs() {

        return ResponseEntity.ok(   jobService.getAllJobs() );
    }

    // ==============================
    // GET JOB BY ID
    // ==============================

    @GetMapping("/{jobId}")
    public ResponseEntity<Job> getJobById( @PathVariable Long jobId) {
        return ResponseEntity.ok(
                jobService.getJobById(jobId) );
    }

    // ==============================
    // MATCH RESUME WITH JOB
    // ==============================

    @GetMapping("/{jobId}/match/{resumeId}")
    public ResponseEntity<MatchResult> matchResume(
            @PathVariable Long jobId,
            @PathVariable Long resumeId) {

        MatchResult result = resumeMatchingService.matchResume(
                        jobId, resumeId );

        return ResponseEntity.ok(result);
    }
    
 // ==============================
 // DELETE JOB
 // ==============================

 @DeleteMapping("/{jobId}")
 public ResponseEntity<Void> deleteJob(
         @PathVariable Long jobId
 ) {

     jobService.deleteJob(jobId);

     return ResponseEntity.noContent().build();
 }
}

