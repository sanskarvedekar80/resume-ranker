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


    public CandidateController(

            CandidateRepository candidateRepository,
            
            NotificationService notificationService,

            ResumeRepository resumeRepository,

            CandidateApplicationRepository applicationRepository,

            ResumeProfileRepository resumeProfileRepository

    ) {

        this.candidateRepository = candidateRepository;

        this.resumeRepository = resumeRepository;

        this.applicationRepository = applicationRepository;

        this.resumeProfileRepository = resumeProfileRepository;
        
        this.notificationService = notificationService;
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
}