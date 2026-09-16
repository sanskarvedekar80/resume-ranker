package com.resumeranker.service;

import com.resumeranker.dto.ShortlistedCandidateResponse;
import com.resumeranker.entity.CandidateApplication;
import com.resumeranker.entity.CandidateStatus;
import com.resumeranker.entity.Resume;
import com.resumeranker.repository.CandidateApplicationRepository;
import com.resumeranker.repository.ResumeRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ShortlistService {

    private final CandidateApplicationRepository applicationRepository;

    private final ResumeRepository resumeRepository;
    private final NotificationService notificationService;


    public ShortlistService(
            CandidateApplicationRepository applicationRepository,
            ResumeRepository resumeRepository,
            NotificationService notificationService) {

        this.applicationRepository = applicationRepository;

        this.resumeRepository = resumeRepository;

        this.notificationService = notificationService;
    }


    // ==========================================
    // SHORTLIST CANDIDATE
    // ==========================================

    public CandidateApplication shortlistCandidate(

            Long jobId,

            Long resumeId

    ) {

        CandidateApplication application =

                applicationRepository
                        .findByJobIdAndResumeId(
                                jobId,
                                resumeId
                        )
                        .orElseGet(() ->
                                new CandidateApplication(

                                        jobId,

                                        resumeId,

                                        CandidateStatus.NEW

                                )
                        );


        application.setStatus(
                CandidateStatus.SHORTLISTED
        );


        application.setUpdatedAt(
                LocalDateTime.now()
        );


        CandidateApplication savedApplication =

                applicationRepository.save(
                        application
                );


        // ======================================
        // GET CANDIDATE DETAILS
        // ======================================

        Resume resume =
                resumeRepository
                        .findById(resumeId)
                        .orElse(null);


        if (resume != null &&
                resume.getCandidate() != null) {


            notificationService.createNotification(

                    "Candidate shortlisted",

                    resume.getCandidate()
                            .getFullName()
                            + " has been shortlisted.",

                    "SHORTLIST"

            );

        }


        return savedApplication;
    }

    // ==========================================
    // GET SHORTLISTED CANDIDATES
    // ==========================================

    public List<ShortlistedCandidateResponse>
    getShortlistedCandidates(Long jobId) {

        List<CandidateApplication> applications =
                applicationRepository
                        .findByJobIdAndStatus(
                                jobId,
                                CandidateStatus.SHORTLISTED
                        );

        return applications.stream()
                .map(this::convertToResponse)
                .toList();
    }


    // ==========================================
    // CONVERT TO RESPONSE DTO
    // ==========================================

    private ShortlistedCandidateResponse
    convertToResponse(
            CandidateApplication application) {

        Resume resume =
                resumeRepository
                        .findById(
                                application.getResumeId()
                        )
                        .orElse(null);

        ShortlistedCandidateResponse response =
                new ShortlistedCandidateResponse();

        response.setApplicationId(
                application.getId()
        );

        response.setJobId(
                application.getJobId()
        );

        response.setResumeId(
                application.getResumeId()
        );

        response.setStatus(
                application.getStatus().name()
        );

        response.setShortlistedAt(
                application.getUpdatedAt()
        );

        // ======================================
        // RESUME + CANDIDATE DETAILS
        // ======================================

        if (resume != null &&
                resume.getCandidate() != null) {

            response.setCandidateId(
                    resume.getCandidate().getId()
            );

            response.setCandidateName(
                    resume.getCandidate().getFullName()
            );

            response.setCandidateEmail(
                    resume.getCandidate().getEmail()
            );

            response.setCandidatePhone(
                    resume.getCandidate().getPhone()
            );

            response.setCandidateLocation(
                    resume.getCandidate().getLocation()
            );

            response.setResumeFileName(
                    resume.getOriginalFileName()
            );
        }

        return response;
    }

}