
package com.resumeranker.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "resume_profiles")
public class ResumeProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "resume_id", nullable = false, unique = true)
    private Resume resume;

    @Column(columnDefinition = "LONGTEXT")
    private String skills;

    @Column(columnDefinition = "LONGTEXT")
    private String tools;

    @Column(columnDefinition = "LONGTEXT")
    private String education;

    @Column(columnDefinition = "LONGTEXT")
    private String experience;

    @Column(columnDefinition = "LONGTEXT")
    private String certifications;

    // Temporary: retained during migration
    @Column(columnDefinition = "LONGTEXT")
    private String keywords;

    @Column
    private String name;

    @Column
    private String email;

    @Column
    private String phone;

    public ResumeProfile() {
    }

    // Existing constructor retained for compatibility
    public ResumeProfile(
            Resume resume,
            String name,
            String email,
            String phone,
            String skills,
            String education,
            String experience,
            String certifications,
            String keywords
    ) {
        this.resume = resume;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.skills = skills;
        this.education = education;
        this.experience = experience;
        this.certifications = certifications;
        this.keywords = keywords;
    }

    public Long getId() {
        return id;
    }

    public Resume getResume() {
        return resume;
    }

    public void setResume(Resume resume) {
        this.resume = resume;
    }

    public String getSkills() {
        return skills;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }

    public String getTools() {
        return tools;
    }

    public void setTools(String tools) {
        this.tools = tools;
    }

    public String getEducation() {
        return education;
    }

    public void setEducation(String education) {
        this.education = education;
    }

    public String getExperience() {
        return experience;
    }

    public void setExperience(String experience) {
        this.experience = experience;
    }

    public String getCertifications() {
        return certifications;
    }

    public void setCertifications(String certifications) {
        this.certifications = certifications;
    }

    // Temporary: retained during migration
    public String getKeywords() {
        return keywords;
    }

    public void setKeywords(String keywords) {
        this.keywords = keywords;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }
}
