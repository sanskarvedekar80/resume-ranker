
package com.resumeranker.service;

import com.resumeranker.entity.Candidate;
import com.resumeranker.entity.CandidateApplication;
import com.resumeranker.entity.CandidateStatus;
import com.resumeranker.entity.Job;
import com.resumeranker.entity.Resume;
import com.resumeranker.repository.CandidateApplicationRepository;
import com.resumeranker.repository.CandidateRepository;
import com.resumeranker.repository.JobRepository;
import com.resumeranker.repository.ResumeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

@Service
public class CandidateApplicationService {

    private final CandidateApplicationRepository applicationRepository;
    private final CandidateRepository candidateRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;

    public CandidateApplicationService(
            CandidateApplicationRepository applicationRepository,
            CandidateRepository candidateRepository,
            JobRepository jobRepository,
            ResumeRepository resumeRepository
    ) {
        this.applicationRepository = applicationRepository;
        this.candidateRepository = candidateRepository;
        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
    }

    // Apply for a job
    @Transactional
    public CandidateApplication applyForJob(
            String email, Long jobId, Long resumeId) {

        Candidate candidate = candidateRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Candidate profile not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() ->
                        new RuntimeException("Job not found"));

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() ->
                        new RuntimeException("Resume not found"));

        if (!resume.getCandidate().getId().equals(candidate.getId())) {
            throw new RuntimeException(
                    "You cannot apply using another candidate's resume");
        }

        var existingApplication = applicationRepository
                .findByJobIdAndResumeId(jobId, resumeId);

        if (existingApplication.isPresent()) {

            CandidateApplication application = existingApplication.get();

            if (application.getStatus() == CandidateStatus.WITHDRAWN) {

                application.setStatus(CandidateStatus.NEW);
                application.setUpdatedAt(LocalDateTime.now());

                return applicationRepository.save(application);
            }

            throw new RuntimeException(
                    "You have already applied for this job using this resume");
        }

        CandidateApplication application =
                new CandidateApplication(
                        job.getId(),
                        resume.getId(),
                        CandidateStatus.NEW
                );

        return applicationRepository.save(application);
    }

    // Withdraw an application
    @Transactional
    public CandidateApplication withdrawApplication(
            String email, Long applicationId) {

        Candidate candidate = candidateRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Candidate profile not found"));

        CandidateApplication application =
                applicationRepository.findById(applicationId)
                        .orElseThrow(() ->
                                new RuntimeException("Application not found"));

        Resume resume = resumeRepository.findById(application.getResumeId())
                .orElseThrow(() ->
                        new RuntimeException("Resume not found"));

        if (!resume.getCandidate().getId().equals(candidate.getId())) {
            throw new RuntimeException(
                    "You cannot withdraw another candidate's application");
        }

        if (application.getStatus() != CandidateStatus.NEW
                && application.getStatus() != CandidateStatus.SHORTLISTED) {

            throw new RuntimeException(
                    "Only NEW or SHORTLISTED applications can be withdrawn");
        }

        application.setStatus(CandidateStatus.WITHDRAWN);
        application.setUpdatedAt(LocalDateTime.now());

        return applicationRepository.save(application);
    }

    // Get all applications belonging to a candidate
    public List<CandidateApplication> getCandidateApplications(String email) {

        Candidate candidate = candidateRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Candidate profile not found"));

        List<Resume> resumes =
                resumeRepository.findByCandidateId(candidate.getId());

        if (resumes.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> resumeIds = resumes.stream()
                .map(Resume::getId)
                .toList();

        return applicationRepository.findByResumeIdIn(resumeIds);
    }
}
