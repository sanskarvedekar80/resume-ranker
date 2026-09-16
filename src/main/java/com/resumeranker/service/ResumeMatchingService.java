package com.resumeranker.service;

import com.resumeranker.dto.MatchResult;
import com.resumeranker.entity.Job;
import com.resumeranker.entity.Resume;
import com.resumeranker.entity.ResumeProfile;
import com.resumeranker.repository.JobRepository;
import com.resumeranker.repository.ResumeProfileRepository;
import com.resumeranker.repository.ResumeRepository;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class ResumeMatchingService {

    private final JobRepository jobRepository;

    private final ResumeRepository resumeRepository;

    private final ResumeProfileRepository
            resumeProfileRepository;

    public ResumeMatchingService(

            JobRepository jobRepository,

            ResumeRepository resumeRepository,

            ResumeProfileRepository
                    resumeProfileRepository

    ) {

        this.jobRepository = jobRepository;

        this.resumeRepository = resumeRepository;

        this.resumeProfileRepository =
                resumeProfileRepository;
    }

    public MatchResult matchResume(

            Long jobId,

            Long resumeId

    ) {

        // Get job

        Job job = jobRepository
                .findById(jobId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Job not found"
                        )
                );


        // Check resume exists

        Resume resume = resumeRepository
                .findById(resumeId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Resume not found"
                        )
                );


        // Get parsed resume profile

        ResumeProfile profile =
                resumeProfileRepository
                        .findByResumeId(resumeId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Resume profile not found"
                                )
                        );


        // Convert skills to sets

        Set<String> requiredSkills =
                convertToSet(
                        job.getRequiredSkills()
                );

        Set<String> resumeSkills =
                convertToSet(
                        profile.getSkills()
                );


        // Match skills

        List<String> matchedSkills =
                findMatched(
                        requiredSkills,
                        resumeSkills
                );

        List<String> missingSkills =
                findMissing(
                        requiredSkills,
                        resumeSkills
                );


        // Convert keywords to sets

        Set<String> requiredKeywords =
                convertToSet(
                        job.getRequiredKeywords()
                );

        Set<String> resumeKeywords =
                convertToSet(
                        profile.getKeywords()
                );


        // Match keywords

        List<String> matchedKeywords =
                findMatched(
                        requiredKeywords,
                        resumeKeywords
                );

        List<String> missingKeywords =
                findMissing(
                        requiredKeywords,
                        resumeKeywords
                );


        // Calculate scores

        double skillScore =
                calculatePercentage(
                        matchedSkills.size(),
                        requiredSkills.size()
                );

        double keywordScore =
                calculatePercentage(
                        matchedKeywords.size(),
                        requiredKeywords.size()
                );


        // Weighted final score

        double finalScore =
                (skillScore * 0.70)
                        +
                (keywordScore * 0.30);


        // Build result

        MatchResult result =
                new MatchResult();

        result.setJobId(jobId);

        result.setResumeId(resumeId);

        result.setMatchPercentage(
                Math.round(finalScore * 100.0) / 100.0
        );

        result.setMatchedSkills(
                matchedSkills
        );

        result.setMissingSkills(
                missingSkills
        );

        result.setMatchedKeywords(
                matchedKeywords
        );

        result.setMissingKeywords(
                missingKeywords
        );

        return result;
    }


    // Convert comma-separated text to lowercase Set

    private Set<String> convertToSet(
            String value
    ) {

        Set<String> result =
                new HashSet<>();

        if (
                value == null
                ||
                value.isBlank()
        ) {

            return result;
        }

        String[] values =
                value.split(",");

        for (String item : values) {

            String cleaned =
                    item.trim()
                            .toLowerCase();

            if (!cleaned.isBlank()) {

                result.add(cleaned);
            }
        }

        return result;
    }


    // Find matched items

    private List<String> findMatched(

            Set<String> required,

            Set<String> available

    ) {

        List<String> matched =
                new ArrayList<>();

        for (String item : required) {

            if (
                    available.contains(item)
            ) {

                matched.add(item);
            }
        }

        return matched;
    }


    // Find missing items

    private List<String> findMissing(

            Set<String> required,

            Set<String> available

    ) {

        List<String> missing =
                new ArrayList<>();

        for (String item : required) {

            if (
                    !available.contains(item)
            ) {

                missing.add(item);
            }
        }

        return missing;
    }


    // Calculate percentage safely

    private double calculatePercentage(

            int matched,

            int total

    ) {

        if (total == 0) {

            return 0;
        }

        return (
                (double) matched
                        /
                total
        ) * 100;
    }
}
