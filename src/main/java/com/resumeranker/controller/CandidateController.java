package com.resumeranker.controller;

import com.resumeranker.entity.Candidate;
import com.resumeranker.entity.Resume;

import com.resumeranker.repository.CandidateApplicationRepository;
import com.resumeranker.repository.CandidateRepository;
import com.resumeranker.repository.ResumeRepository;
import org.springframework.transaction.annotation.Transactional;
import com.resumeranker.repository.ResumeProfileRepository;
import org.springframework.web.bind.annotation.*;
import com.resumeranker.service.NotificationService;

import com.resumeranker.entity.CandidateApplication;
import com.resumeranker.entity.CandidateStatus;
import com.resumeranker.service.JobService;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;

import java.util.List;

@RestController
@RequestMapping("/api/candidates")
@CrossOrigin(origins = "http://localhost:5173")
public class CandidateController {

    private final CandidateRepository candidateRepository;
    private final ResumeProfileRepository resumeProfileRepository;
    private final NotificationService notificationService;

    private final ResumeRepository resumeRepository;

    private final CandidateApplicationRepository
            applicationRepository;
    private final JobService jobService;


    public CandidateController(
            CandidateRepository candidateRepository,
            NotificationService notificationService,
            ResumeRepository resumeRepository,
            CandidateApplicationRepository applicationRepository,
            ResumeProfileRepository resumeProfileRepository,
            JobService jobService
    ) {
        this.candidateRepository = candidateRepository;
        this.resumeRepository = resumeRepository;
        this.applicationRepository = applicationRepository;
        this.resumeProfileRepository = resumeProfileRepository;
        this.notificationService = notificationService;
        this.jobService = jobService;
    }
    // ==============================
    // GET ALL CANDIDATES
    // ==============================

    @GetMapping
    public List<Candidate> getAllCandidates() {

        return candidateRepository.findAll();
    }


    // ==============================
    // GET CANDIDATE BY ID
    // ==============================

    @GetMapping("/{id}")
    public Candidate getCandidateById(
            @PathVariable Long id
    ) {

        return candidateRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Candidate not found"
                        )
                );
    }


    // ==============================
    // CREATE CANDIDATE
    // ==============================

  
    @PostMapping
    public Candidate createCandidate(
            @RequestBody Candidate candidate
    ) {

        Candidate savedCandidate =
                candidateRepository.save(candidate);


        notificationService.createNotification(
                "New Candidate Added",
                "Candidate \"" + savedCandidate.getFullName()
                        + "\" has been added successfully.",
                "CANDIDATE"
        );



        return savedCandidate;
    }
    // ==============================
    // UPDATE CANDIDATE
    // ==============================

    @PutMapping("/{id}")
    public Candidate updateCandidate(

            @PathVariable Long id,

            @RequestBody Candidate updatedCandidate

    ) {

        Candidate candidate =
                candidateRepository
                        .findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Candidate not found"
                                )
                        );


        candidate.setFullName(
                updatedCandidate.getFullName()
        );

        candidate.setEmail(
                updatedCandidate.getEmail()
        );

        candidate.setPhone(
                updatedCandidate.getPhone()
        );

        candidate.setLocation(
                updatedCandidate.getLocation()
        );


        return candidateRepository.save(
                candidate
        );
    }


    // ==============================
    // DELETE CANDIDATE
    // ==============================
    @DeleteMapping("/{id}")
    
    public void deleteCandidate(@PathVariable Long id) {

        System.out.println(">>> DELETE CANDIDATE CALLED");

        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Candidate not found")
                );

        String candidateName = candidate.getFullName();

        System.out.println(">>> CANDIDATE FOUND: " + candidateName);

        List<Resume> resumes = resumeRepository.findByCandidateId(id);

        for (Resume resume : resumes) {
            applicationRepository.deleteByResumeId(resume.getId());

            resumeProfileRepository.findByResumeId(resume.getId())
                    .ifPresent(resumeProfileRepository::delete);

            resumeRepository.delete(resume);
        }

        candidateRepository.delete(candidate);

        System.out.println(">>> CANDIDATE DELETED");

        notificationService.createNotification(
                "Candidate Deleted",
                "Candidate \"" + candidateName + "\" was deleted successfully.",
                "CANDIDATE_DELETED"
        );

        System.out.println(">>> CANDIDATE NOTIFICATION CREATED");
    }
    
 // ========================================
 // CANDIDATE DASHBOARD STATISTICS
 // ========================================

 @GetMapping("/dashboard")
 public Map<String, Object> getDashboardStats(
         @RequestParam String email
 ) {

     // Find candidate using registered email
     Candidate candidate = candidateRepository
             .findByEmail(email)
             .orElseThrow(() ->
                     new RuntimeException("Candidate not found")
             );

     // Get all candidate resumes
     List<Resume> resumes =
             resumeRepository.findByCandidateIdOrderByVersionDesc(
                     candidate.getId()
             );

     // Collect resume IDs
     List<Long> resumeIds = new ArrayList<>();

     for (Resume resume : resumes) {
         resumeIds.add(resume.getId());
     }

     // Get applications linked to candidate resumes
     List<CandidateApplication> applications =
             resumeIds.isEmpty()
                     ? new ArrayList<>()
                     : applicationRepository.findByResumeIdIn(resumeIds);

     // Count shortlisted applications
     long shortlistedCount = applications.stream()
             .filter(application ->
                     application.getStatus() == CandidateStatus.SHORTLISTED
             )
             .count();

     // Latest resume status
     String resumeStatus = resumes.isEmpty()
             ? "NOT_UPLOADED"
             : resumes.get(0).getStatus().name();

     // Prepare response
     Map<String, Object> response = new LinkedHashMap<>();

     response.put("candidateId", candidate.getId());
     response.put("candidateName", candidate.getFullName());
     response.put("availableJobs", jobService.getAllJobs().size());
     response.put("totalApplications", applications.size());
     response.put("shortlistedApplications", shortlistedCount);
     response.put("resumeCount", resumes.size());
     response.put("resumeStatus", resumeStatus);

     return response;
 }
}