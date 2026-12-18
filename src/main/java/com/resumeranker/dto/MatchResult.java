
package com.resumeranker.dto;

import java.util.List;

public class MatchResult {

    private Long jobId;

    private Long resumeId;

    private double matchPercentage;

    private double skillScore;

    private double toolScore;

    private double educationScore;

    private double experienceScore;

    private List<String> matchedSkills;

    private List<String> missingSkills;

    private List<String> matchedTools;

    private List<String> missingTools;

    public MatchResult() {

    }

    public Long getJobId() {
        return jobId;
    }

    public void setJobId(Long jobId) {
        this.jobId = jobId;
    }

    public Long getResumeId() {
        return resumeId;
    }

    public void setResumeId(Long resumeId) {
        this.resumeId = resumeId;
    }

    public double getMatchPercentage() {
        return matchPercentage;
    }

    public void setMatchPercentage(double matchPercentage) {
        this.matchPercentage = matchPercentage;
    }

    public double getSkillScore() {
        return skillScore;
    }

    public void setSkillScore(double skillScore) {
        this.skillScore = skillScore;
    }

    public double getToolScore() {
        return toolScore;
    }

    public void setToolScore(double toolScore) {
        this.toolScore = toolScore;
    }

    public double getEducationScore() {
        return educationScore;
    }

    public void setEducationScore(double educationScore) {
        this.educationScore = educationScore;
    }

    public double getExperienceScore() {
        return experienceScore;
    }

    public void setExperienceScore(double experienceScore) {
        this.experienceScore = experienceScore;
    }

    public List<String> getMatchedSkills() {
        return matchedSkills;
    }

    public void setMatchedSkills(List<String> matchedSkills) {
        this.matchedSkills = matchedSkills;
    }

    public List<String> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<String> missingSkills) {
        this.missingSkills = missingSkills;
    }

    public List<String> getMatchedTools() {
        return matchedTools;
    }

    public void setMatchedTools(List<String> matchedTools) {
        this.matchedTools = matchedTools;
    }

    public List<String> getMissingTools() {
        return missingTools;
    }

    public void setMissingTools(List<String> missingTools) {
        this.missingTools = missingTools;
    }
}
