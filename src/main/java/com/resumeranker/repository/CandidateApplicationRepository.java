package com.resumeranker.repository;

import com.resumeranker.entity.CandidateApplication;
import com.resumeranker.entity.CandidateStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface CandidateApplicationRepository
        extends JpaRepository<CandidateApplication, Long> {

    Optional<CandidateApplication> findByJobIdAndResumeId(
            Long jobId,
            Long resumeId
    );

    List<CandidateApplication> findByJobIdAndStatus(
            Long jobId,
            CandidateStatus status
    );
    
    List<CandidateApplication> findByResumeIdIn(List<Long> resumeIds);

    @Modifying
    @Transactional
    void deleteByResumeId(Long resumeId);

    // DELETE APPLICATIONS FOR A JOB
    @Modifying
    @Transactional
    void deleteByJobId(Long jobId);
}