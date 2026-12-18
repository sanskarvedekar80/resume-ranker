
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
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ResumeMatchingService {

    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final ResumeProfileRepository resumeProfileRepository;

    public ResumeMatchingService(
            JobRepository jobRepository,
            ResumeRepository resumeRepository,
            ResumeProfileRepository resumeProfileRepository
    ) {
        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
        this.resumeProfileRepository = resumeProfileRepository;
    }

    public MatchResult matchResume(Long jobId, Long resumeId) {

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new RuntimeException("Resume not found"));

        ResumeProfile profile = resumeProfileRepository
                .findByResumeId(resumeId)
                .orElseThrow(() -> new RuntimeException("Resume profile not found"));

        // Technical skills
        Map<String, String> requiredSkillLabels =
                convertToDisplayMap(job.getRequiredSkills());

        Set<String> requiredSkills =
                new LinkedHashSet<>(requiredSkillLabels.keySet());

        Set<String> resumeSkills =
                convertToSet(profile.getSkills());

        List<String> matchedSkills =
                findMatched(requiredSkillLabels, resumeSkills);

        List<String> missingSkills =
                findMissing(requiredSkillLabels, resumeSkills);

        // Tools and platforms
        Map<String, String> requiredToolLabels =
                convertToDisplayMap(job.getRequiredTools());

        Set<String> requiredTools =
                new LinkedHashSet<>(requiredToolLabels.keySet());

        Set<String> resumeTools =
                convertToSet(profile.getTools());

        List<String> matchedTools =
                findMatched(requiredToolLabels, resumeTools);

        List<String> missingTools =
                findMissing(requiredToolLabels, resumeTools);

        // Individual scores
        double skillScore = calculatePercentage(
                matchedSkills.size(), requiredSkills.size()
        );

        double toolScore = calculatePercentage(
                matchedTools.size(), requiredTools.size()
        );

        double educationScore = calculateEducationScore(
                job.getRequiredEducation(), profile.getEducation()
        );

        double experienceScore = calculateExperienceScore(
                job.getRequiredExperience(), profile.getExperience()
        );

        // Weighted overall score
        double totalWeightedScore = 0;
        double totalWeight = 0;

        if (!requiredSkills.isEmpty()) {
            totalWeightedScore += skillScore * 0.60;
            totalWeight += 0.60;
        }

        if (!requiredTools.isEmpty()) {
            totalWeightedScore += toolScore * 0.20;
            totalWeight += 0.20;
        }

        if (hasValue(job.getRequiredEducation())) {
            totalWeightedScore += educationScore * 0.10;
            totalWeight += 0.10;
        }

        if (hasValue(job.getRequiredExperience())) {
            totalWeightedScore += experienceScore * 0.10;
            totalWeight += 0.10;
        }

        double finalScore = totalWeight > 0
                ? totalWeightedScore / totalWeight
                : 0;

        // Build response
        MatchResult result = new MatchResult();

        result.setJobId(jobId);
        result.setResumeId(resumeId);
        result.setMatchPercentage(roundScore(finalScore));
        result.setSkillScore(roundScore(skillScore));
        result.setToolScore(roundScore(toolScore));
        result.setEducationScore(roundScore(educationScore));
        result.setExperienceScore(roundScore(experienceScore));

        result.setMatchedSkills(matchedSkills);
        result.setMissingSkills(missingSkills);
        result.setMatchedTools(matchedTools);
        result.setMissingTools(missingTools);

        return result;
    }

    // Convert required values into normalized keys and readable labels
    private Map<String, String> convertToDisplayMap(String value) {

        Map<String, String> result = new LinkedHashMap<>();

        if (!hasValue(value)) {
            return result;
        }

        String[] values = value.split(",");

        for (String item : values) {

            String label = item.trim();

            String normalized =
                    MatchingUtils.normalizeSkillOrTool(label);

            if (!normalized.isBlank()) {
                result.putIfAbsent(normalized, label);
            }
        }

        return result;
    }

    // Convert resume values into normalized Set
    private Set<String> convertToSet(String value) {

        Set<String> result = new LinkedHashSet<>();

        if (!hasValue(value)) {
            return result;
        }

        String[] values = value.split(",");

        for (String item : values) {

            String normalized =
                    MatchingUtils.normalizeSkillOrTool(item);

            if (!normalized.isBlank()) {
                result.add(normalized);
            }
        }

        return result;
    }

    // Return original readable labels for matched items
    private List<String> findMatched(
            Map<String, String> required,
            Set<String> available
    ) {

        List<String> matched = new ArrayList<>();

        for (Map.Entry<String, String> entry : required.entrySet()) {

            if (available.contains(entry.getKey())) {
                matched.add(entry.getValue());
            }
        }

        return matched;
    }

    // Return original readable labels for missing items
    private List<String> findMissing(
            Map<String, String> required,
            Set<String> available
    ) {

        List<String> missing = new ArrayList<>();

        for (Map.Entry<String, String> entry : required.entrySet()) {

            if (!available.contains(entry.getKey())) {
                missing.add(entry.getValue());
            }
        }

        return missing;
    }

    private double calculatePercentage(int matched, int total) {

        if (total == 0) {
            return 0;
        }

        return ((double) matched / total) * 100;
    }

    private double calculateEducationScore(
            String requiredEducation,
            String candidateEducation
    ) {

        if (!hasValue(requiredEducation)
                || !hasValue(candidateEducation)) {
            return 0;
        }

        return MatchingUtils.educationMatches(
                requiredEducation,
                candidateEducation
        ) ? 100 : 0;
    }

    private double calculateExperienceScore(
            String requiredExperience,
            String candidateExperience
    ) {

        if (!hasValue(requiredExperience)
                || !hasValue(candidateExperience)) {
            return 0;
        }

        Double requiredYears =
                MatchingUtils.extractExperienceYears(requiredExperience);

        Double candidateYears =
                MatchingUtils.extractExperienceYears(candidateExperience);

        if (requiredYears == null || candidateYears == null) {
            return 0;
        }

        if (requiredYears == 0) {
            return candidateYears == 0 ? 100 : 0;
        }

        if (candidateYears >= requiredYears) {
            return 100;
        }

        return (candidateYears / requiredYears) * 100;
    }

    private boolean hasValue(String value) {
        return value != null && !value.isBlank();
    }

    private double roundScore(double score) {
        return Math.round(score * 100.0) / 100.0;
    }
}
