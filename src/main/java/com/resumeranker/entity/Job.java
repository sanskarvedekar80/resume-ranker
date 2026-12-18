
package com.resumeranker.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "jobs")
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String description;

    @Column(columnDefinition = "LONGTEXT")
    private String requiredSkills;

    @Column(columnDefinition = "LONGTEXT")
    private String requiredTools;

    @Column(columnDefinition = "LONGTEXT")
    private String requiredEducation;

    @Column(columnDefinition = "LONGTEXT")
    private String requiredExperience;

    // Temporary: retained during migration
    @Column(columnDefinition = "LONGTEXT")
    private String requiredKeywords;

    private LocalDateTime createdAt;

    public Job() {
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getRequiredSkills() {
        return requiredSkills;
    }

    public void setRequiredSkills(String requiredSkills) {
        this.requiredSkills = requiredSkills;
    }

    public String getRequiredTools() {
        return requiredTools;
    }

    public void setRequiredTools(String requiredTools) {
        this.requiredTools = requiredTools;
    }

    public String getRequiredEducation() {
        return requiredEducation;
    }

    public void setRequiredEducation(String requiredEducation) {
        this.requiredEducation = requiredEducation;
    }

    public String getRequiredExperience() {
        return requiredExperience;
    }

    public void setRequiredExperience(String requiredExperience) {
        this.requiredExperience = requiredExperience;
    }

    // Temporary: retained during migration
    public String getRequiredKeywords() {
        return requiredKeywords;
    }

    public void setRequiredKeywords(String requiredKeywords) {
        this.requiredKeywords = requiredKeywords;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
