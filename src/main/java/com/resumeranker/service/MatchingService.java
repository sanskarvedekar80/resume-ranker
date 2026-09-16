package com.resumeranker.service;

import com.resumeranker.entity.Job;
import com.resumeranker.entity.MatchResult;
import com.resumeranker.entity.Resume;
import com.resumeranker.entity.ResumeProfile;
import com.resumeranker.repository.JobRepository;
import com.resumeranker.repository.ResumeProfileRepository;
import com.resumeranker.repository.ResumeRepository;
import org.springframework.stereotype.Service;
import com.resumeranker.entity.SkillGapResult;
import com.resumeranker.entity.RecommendationResult;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

@Service
public class MatchingService {

    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final ResumeProfileRepository resumeProfileRepository;

    public MatchingService(JobRepository jobRepository,
                           ResumeRepository resumeRepository,
                           ResumeProfileRepository resumeProfileRepository) {

        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
        this.resumeProfileRepository = resumeProfileRepository;
    }

    public MatchResult calculateMatch(Long jobId, Long resumeId) {

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new RuntimeException("Resume not found"));

        ResumeProfile profile = resumeProfileRepository.findByResumeId(resumeId)
                .orElseThrow(() -> new RuntimeException("Resume profile not found"));

        MatchResult result = new MatchResult();

        result.setJobId(jobId);
        result.setResumeId(resumeId);
        result.setCandidateName(profile.getName());

        double skillScore = calculateSkillScore(
                profile.getSkills(),
                job.getRequiredSkills()
        );

        result.setSkillScore(skillScore);
        
        double educationScore = calculateEducationScore(
                profile.getEducation(),
                job.getRequiredEducation()
        );
        
        double experienceScore = calculateExperienceScore(
                profile.getExperience(),
                job.getRequiredExperience()
        );

        result.setExperienceScore(experienceScore);
        
        double keywordScore = calculateKeywordScore(
                profile.getKeywords(),
                job.getRequiredKeywords()
        );
        result.setKeywordScore(keywordScore);

        double overallScore =
                (skillScore * 0.50) +
                (educationScore * 0.15) +
                (experienceScore * 0.20) +
                (keywordScore * 0.15);

        result.setOverallScore(overallScore);

        result.setEducationScore(educationScore);

        return result;
    }

    private double calculateSkillScore(String resumeSkills,
                                       String requiredSkills) {

        if (resumeSkills == null || requiredSkills == null) {
            return 0;
        }

        Set<String> resumeSkillSet = normalizeAndSplit(resumeSkills);
        Set<String> requiredSkillSet = normalizeAndSplit(requiredSkills);

        if (requiredSkillSet.isEmpty()) {
            return 0;
        }

        int matchedSkills = 0;

        for (String requiredSkill : requiredSkillSet) {

            if (resumeSkillSet.contains(requiredSkill)) {
                matchedSkills++;
            }
        }

        return (matchedSkills * 100.0) / requiredSkillSet.size();
    }
    
    private double calculateEducationScore(String resumeEducation,
            String requiredEducation) {
		
		if (resumeEducation == null || requiredEducation == null) {
		return 0;
		}
		
		if (resumeEducation.isBlank() || requiredEducation.isBlank()) {
		return 0;
		}
		
		String resumeEducationNormalized =
		resumeEducation.trim().toLowerCase();
		
		String requiredEducationNormalized =
		requiredEducation.trim().toLowerCase();
		
		if (resumeEducationNormalized.contains(requiredEducationNormalized)
		|| requiredEducationNormalized.contains(resumeEducationNormalized)) {
		return 100;
		}
		
		return 0;
		}
    private double calculateExperienceScore(String resumeExperience,
		            String requiredExperience) {
		
		if (resumeExperience == null || requiredExperience == null) {
		return 0;
		}
		
		
		
		double resumeYears = extractYears(resumeExperience);
		double requiredYears = extractYears(requiredExperience);
		
		if (requiredYears <= 0) {
		return 0;
		}
		
		if (resumeYears >= requiredYears) {
		return 100;
		}
		
		return (resumeYears / requiredYears) * 100;
		}
    
			    private double calculateKeywordScore(String resumeKeywords,
			            String requiredKeywords) {
			
			if (resumeKeywords == null || requiredKeywords == null) {
			return 0;
			}
			
			Set<String> resumeKeywordSet = normalizeAndSplit(resumeKeywords);
			Set<String> requiredKeywordSet = normalizeAndSplit(requiredKeywords);
			
			if (requiredKeywordSet.isEmpty()) {
			return 0;
			}
			
			int matchedKeywords = 0;
			
			for (String requiredKeyword : requiredKeywordSet) {
			if (resumeKeywordSet.contains(requiredKeyword)) {
			matchedKeywords++;
			}
			}
			
			return (matchedKeywords * 100.0) / requiredKeywordSet.size();
			}
			    

    private Set<String> normalizeAndSplit(String text) {

        Set<String> result = new HashSet<>();

        Arrays.stream(text.split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .filter(skill -> !skill.isEmpty())
                .forEach(result::add);

        return result;
    }
    
    private double extractYears(String text) {

        if (text == null || text.isBlank()) {
            return 0;
        }

        java.util.regex.Pattern pattern =
                java.util.regex.Pattern.compile("(\\d+(?:\\.\\d+)?)\\s*(?:years?|yrs?)");

        java.util.regex.Matcher matcher =
                pattern.matcher(text.toLowerCase());

        if (matcher.find()) {
            return Double.parseDouble(matcher.group(1));
        }

        return 0;
    }
    
    public SkillGapResult calculateSkillGap(Long jobId, Long resumeId) {

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        ResumeProfile profile = resumeProfileRepository
                .findByResumeId(resumeId)
                .orElseThrow(() -> new RuntimeException("Resume profile not found"));

        Set<String> resumeSkills =
                normalizeAndSplit(profile.getSkills());

        Set<String> requiredSkills =
                normalizeAndSplit(job.getRequiredSkills());

        java.util.List<String> matchedSkills = new java.util.ArrayList<>();
        java.util.List<String> missingSkills = new java.util.ArrayList<>();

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
    
    public RecommendationResult getRecommendation(Long jobId, Long resumeId) {

        MatchResult matchResult = calculateMatch(jobId, resumeId);

        SkillGapResult skillGap =
                calculateSkillGap(jobId, resumeId);

        RecommendationResult result = new RecommendationResult();

        result.setJobId(jobId);
        result.setResumeId(resumeId);
        result.setCandidateName(matchResult.getCandidateName());
        result.setOverallScore(matchResult.getOverallScore());
        result.setMissingSkills(skillGap.getMissingSkills());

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
}
