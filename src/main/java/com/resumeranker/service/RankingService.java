package com.resumeranker.service;

import com.resumeranker.entity.MatchResult;
import com.resumeranker.entity.Resume;
import com.resumeranker.repository.ResumeRepository;
import com.resumeranker.repository.ResumeProfileRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class RankingService {

    private final ResumeRepository resumeRepository;
    private final ResumeProfileRepository resumeProfileRepository;
    private final MatchingService matchingService;

    public RankingService(ResumeRepository resumeRepository,
                          ResumeProfileRepository resumeProfileRepository,
                          MatchingService matchingService) {
        this.resumeRepository = resumeRepository;
        this.resumeProfileRepository = resumeProfileRepository;
        this.matchingService = matchingService;
    }

    public List<MatchResult> rankCandidates(Long jobId) {

        List<Resume> resumes = resumeRepository.findAll();

        List<MatchResult> results = new ArrayList<>();

        for (Resume resume : resumes) {

            if (!resumeProfileRepository.findByResumeId(resume.getId()).isPresent()) {
                continue;
            }

            MatchResult result =
                    matchingService.calculateMatch(jobId, resume.getId());

            results.add(result);
        }

        results.sort(
                Comparator.comparingDouble(MatchResult::getOverallScore)
                          .reversed()
        );

        return results;
    }
}