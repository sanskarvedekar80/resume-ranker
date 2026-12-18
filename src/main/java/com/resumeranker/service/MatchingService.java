
package com.resumeranker.service;

import com.resumeranker.entity.Job;
import com.resumeranker.entity.MatchResult;
import com.resumeranker.entity.Resume;
import com.resumeranker.entity.ResumeProfile;
import com.resumeranker.entity.SkillGapResult;
import com.resumeranker.entity.RecommendationResult;

import com.resumeranker.repository.JobRepository;
import com.resumeranker.repository.ResumeProfileRepository;
import com.resumeranker.repository.ResumeRepository;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
public class MatchingService {

    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final ResumeProfileRepository resumeProfileRepository;

    public MatchingService(
            JobRepository jobRepository,
            ResumeRepository resumeRepository,
            ResumeProfileRepository resumeProfileRepository) {

        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
        this.resumeProfileRepository = resumeProfileRepository;
    }

    // ==========================================
    // MAIN MATCHING CALCULATION
    // ==========================================

    public MatchResult calculateMatch(Long jobId, Long resumeId) {

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() ->
                        new RuntimeException("Job not found"));

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() ->
                        new RuntimeException("Resume not found"));

        ResumeProfile profile = resumeProfileRepository
                .findByResumeId(resumeId)
                .orElseThrow(() ->
                        new RuntimeException("Resume profile not found"));

        MatchResult result = new MatchResult();

        result.setJobId(jobId);
        result.setResumeId(resumeId);
        result.setCandidateName(profile.getName());

        // Calculate individual scores
        double skillScore = calculateListScore(
                profile.getSkills(),
                job.getRequiredSkills()
        );

        double toolScore = calculateListScore(
                profile.getTools(),
                job.getRequiredTools()
        );

        double educationScore = calculateEducationScore(
                profile.getEducation(),
                job.getRequiredEducation()
        );

        double experienceScore = calculateExperienceScore(
                profile.getExperience(),
                job.getRequiredExperience()
        );

        result.setSkillScore(skillScore);
        result.setToolScore(toolScore);
        result.setEducationScore(educationScore);
        result.setExperienceScore(experienceScore);

        // Default weights
        double skillWeight = 0.60;
        double toolWeight = 0.20;
        double educationWeight = 0.10;
        double experienceWeight = 0.10;

        // Redistribute weights when a criterion is not specified
        double activeWeight = 0;

        if (hasValue(job.getRequiredSkills())) {
            activeWeight += skillWeight;
        } else {
            skillWeight = 0;
        }

        if (hasValue(job.getRequiredTools())) {
            activeWeight += toolWeight;
        } else {
            toolWeight = 0;
        }

        if (hasValue(job.getRequiredEducation())) {
            activeWeight += educationWeight;
        } else {
            educationWeight = 0;
        }

        if (hasValue(job.getRequiredExperience())) {
            activeWeight += experienceWeight;
        } else {
            experienceWeight = 0;
        }

        // Calculate final weighted score
        double overallScore = 0;

        if (activeWeight > 0) {

            overallScore =
                    (skillScore * skillWeight
                    + toolScore * toolWeight
                    + educationScore * educationWeight
                    + experienceScore * experienceWeight)
                    / activeWeight;
        }

        result.setOverallScore(roundScore(overallScore));

        return result;
    }

    // ==========================================
    // SKILLS AND TOOLS MATCHING
    // ==========================================

    private double calculateListScore(
            String resumeValues,
            String requiredValues) {

        if (!hasValue(requiredValues)) {
            return 0;
        }

        Set<String> resumeSet =
                normalizeAndSplit(resumeValues);

        Set<String> requiredSet =
                normalizeAndSplit(requiredValues);

        if (requiredSet.isEmpty()) {
            return 0;
        }

        int matched = 0;

        for (String required : requiredSet) {

            if (resumeSet.contains(required)) {
                matched++;
            }
        }

        return (matched * 100.0) / requiredSet.size();
    }

    // ==========================================
    // EDUCATION MATCHING
    // ==========================================

    private double calculateEducationScore(
            String resumeEducation,
            String requiredEducation) {

        if (!hasValue(resumeEducation)
                || !hasValue(requiredEducation)) {
            return 0;
        }

        return MatchingUtils.educationMatches(
                requiredEducation,
                resumeEducation
        ) ? 100 : 0;
    }

    // ==========================================
    // EXPERIENCE MATCHING
    // ==========================================

    private double calculateExperienceScore(
            String resumeExperience,
            String requiredExperience) {

        if (!hasValue(resumeExperience)
                || !hasValue(requiredExperience)) {
            return 0;
        }

        Double resumeYears =
                MatchingUtils.extractExperienceYears(
                        resumeExperience
                );

        Double requiredYears =
                MatchingUtils.extractExperienceYears(
                        requiredExperience
                );

        if (resumeYears == null || requiredYears == null) {
            return 0;
        }

        // Fresher requirement
        if (requiredYears == 0) {
            return resumeYears == 0 ? 100 : 0;
        }

        // Candidate meets or exceeds required experience
        if (resumeYears >= requiredYears) {
            return 100;
        }

        // Partial score when candidate has less experience
        return (resumeYears / requiredYears) * 100;
    }

    // ==========================================
    // SKILL GAP ANALYSIS
    // ==========================================

    public SkillGapResult calculateSkillGap(
            Long jobId,
            Long resumeId) {

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() ->
                        new RuntimeException("Job not found"));

        ResumeProfile profile = resumeProfileRepository
                .findByResumeId(resumeId)
                .orElseThrow(() ->
                        new RuntimeException("Resume profile not found"));

        Set<String> resumeSkills =
                normalizeAndSplit(profile.getSkills());

        Set<String> requiredSkills =
                normalizeAndSplit(job.getRequiredSkills());

        List<String> matchedSkills = new ArrayList<>();
        List<String> missingSkills = new ArrayList<>();

        for (String requiredSkill : requiredSkills) {

            if (resumeSkills.contains(requiredSkill)) {
                matchedSkills.add(requiredSkill);
            } else {
                missingSkills.add(requiredSkill);
            }
        }

        SkillGapResult result = new SkillGapResult();

        result.setJobId(jobId);
        result.setResumeId(resumeId);
        result.setCandidateName(profile.getName());

        result.setMatchedSkills(matchedSkills);
        result.setMissingSkills(missingSkills);

        return result;
    }

    // ==========================================
    // CANDIDATE RECOMMENDATION
    // ==========================================

    public RecommendationResult getRecommendation(
            Long jobId,
            Long resumeId) {

        MatchResult matchResult =
                calculateMatch(jobId, resumeId);

        SkillGapResult skillGap =
                calculateSkillGap(jobId, resumeId);

        RecommendationResult result =
                new RecommendationResult();

        result.setJobId(jobId);
        result.setResumeId(resumeId);

        result.setCandidateName(
                matchResult.getCandidateName()
        );

        result.setOverallScore(
                matchResult.getOverallScore()
        );

        result.setMissingSkills(
                skillGap.getMissingSkills()
        );

        double score = matchResult.getOverallScore();

        if (score >= 80) {
            result.setRecommendation("Highly Recommended");

        } else if (score >= 60) {
            result.setRecommendation("Recommended");

        } else if (score >= 40) {
            result.setRecommendation("Consider");

        } else {
            result.setRecommendation("Not Recommended");
        }

        return result;
    }

    // ==========================================
    // COMMON HELPER METHODS
    // ==========================================

    private Set<String> normalizeAndSplit(String text) {

        Set<String> result = new LinkedHashSet<>();

        if (!hasValue(text)) {
            return result;
        }

        String[] values = text.split(",");

        for (String value : values) {

            String normalized =
                    MatchingUtils.normalizeSkillOrTool(value);

            if (!normalized.isBlank()) {
                result.add(normalized);
            }
        }

        return result;
    }

    private boolean hasValue(String value) {

        return value != null && !value.isBlank();
    }

    private double roundScore(double score) {

        return Math.round(score * 100.0) / 100.0;
    }
}
