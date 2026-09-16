package com.resumeranker.service;

import com.resumeranker.entity.Candidate;
import com.resumeranker.entity.Resume;
import com.resumeranker.entity.ResumeProfile;
import com.resumeranker.entity.ResumeStatus;

import com.resumeranker.parser.ParsedResume;
import com.resumeranker.parser.ResumeParser;
import com.resumeranker.parser.ResumeTextExtractor;

import com.resumeranker.repository.CandidateRepository;
import com.resumeranker.repository.ResumeProfileRepository;
import com.resumeranker.repository.ResumeRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final CandidateRepository candidateRepository;
    private final ResumeTextExtractor textExtractor;
    private final ResumeParser resumeParser;
    private final ResumeProfileRepository resumeProfileRepository;
    private final NotificationService notificationService;

    @Value("${resume.upload.dir}")
    private String uploadDirectory;


    public ResumeService(
            ResumeRepository resumeRepository,
            CandidateRepository candidateRepository,
            ResumeTextExtractor textExtractor,
            ResumeParser resumeParser,
            ResumeProfileRepository resumeProfileRepository,
            NotificationService notificationService
    ) {

        this.resumeRepository = resumeRepository;
        this.candidateRepository = candidateRepository;
        this.textExtractor = textExtractor;
        this.resumeParser = resumeParser;
        this.resumeProfileRepository = resumeProfileRepository;
        this.notificationService = notificationService;
    }


    // =====================================================
    // GET PARSED RESUME
    // =====================================================

    public ParsedResume getParsedResume(Long resumeId) {

        Resume resume = getResume(resumeId);

        ResumeProfile profile =
                resumeProfileRepository
                        .findByResumeId(resumeId)
                        .orElseGet(() ->
                                createResumeProfile(resume)
                        );

        return convertToParsedResume(profile);
    }


    // =====================================================
    // CREATE RESUME PROFILE IF MISSING
    // =====================================================

    private ResumeProfile createResumeProfile(
            Resume resume
    ) {

        try {

            String extractedText =
                    resume.getExtractedText();


            // If text was not stored earlier,
            // extract it again from the physical file

            if (extractedText == null ||
                    extractedText.isBlank()) {

                Path filePath =
                        Paths.get(
                                resume.getFilePath()
                        );


                extractedText =
                        textExtractor.extractText(
                                filePath,
                                resume.getFileType()
                        );


                resume.setExtractedText(
                        extractedText
                );


                resumeRepository.save(resume);
            }


            // Parse resume text

            ParsedResume parsedResume =
                    resumeParser.parse(
                            extractedText
                    );


            // Create profile

            ResumeProfile profile =
                    new ResumeProfile(

                            resume,

                            parsedResume.getName(),

                            parsedResume.getEmail(),

                            parsedResume.getPhone(),

                            joinList(
                                    parsedResume.getSkills()
                            ),

                            parsedResume.getEducation(),

                            parsedResume.getExperience(),

                            joinList(
                                    parsedResume
                                            .getCertifications()
                            ),

                            joinList(
                                    parsedResume
                                            .getKeywords()
                            )
                    );


            return resumeProfileRepository.save(
                    profile
            );

        } catch (Exception e) {

            throw new RuntimeException(
                    "Failed to parse resume: "
                            + e.getMessage(),
                    e
            );
        }
        
    }


    // =====================================================
    // CONVERT RESUME PROFILE TO PARSED RESUME
    // =====================================================

    private ParsedResume convertToParsedResume(
            ResumeProfile profile
    ) {

        ParsedResume result =
                new ParsedResume();


        result.setName(
                profile.getName()
        );

        result.setEmail(
                profile.getEmail()
        );

        result.setPhone(
                profile.getPhone()
        );

        result.setSkills(
                splitToList(
                        profile.getSkills()
                )
        );

        result.setEducation(
                profile.getEducation()
        );

        result.setExperience(
                profile.getExperience()
        );

        result.setCertifications(
                splitToList(
                        profile.getCertifications()
                )
        );

        result.setKeywords(
                splitToList(
                        profile.getKeywords()
                )
        );


        return result;
    }


    // =====================================================
    // UPLOAD RESUME
    // =====================================================

    public Resume uploadResume(
            Long candidateId,
            MultipartFile file
    ) throws IOException {


        Candidate candidate =
                candidateRepository
                        .findById(candidateId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Candidate not found"
                                )
                        );


        validateResumeFile(file);


        String originalFileName =
                file.getOriginalFilename();


        // Create upload directory

        Path uploadPath =
                Paths.get(uploadDirectory);


        if (!Files.exists(uploadPath)) {

            Files.createDirectories(
                    uploadPath
            );
        }


        // Generate unique stored file name

        String storedFileName =
                UUID.randomUUID()
                        + "_"
                        + originalFileName;


        Path filePath =
                uploadPath.resolve(
                        storedFileName
                );


        // Save physical file

        Files.copy(
                file.getInputStream(),
                filePath,
                StandardCopyOption.REPLACE_EXISTING
        );


        // Extract resume text

        String extractedText =
                textExtractor.extractText(
                        filePath,
                        file.getContentType()
                );


        // Calculate resume version

        int version =
                getNextResumeVersion(
                        candidateId
                );


        // Create resume entity

        Resume resume =
                new Resume(

                        candidate,

                        originalFileName,

                        storedFileName,

                        file.getContentType(),

                        file.getSize(),

                        filePath.toString(),

                        version
                );


        resume.setExtractedText(
                extractedText
        );


        resume.setStatus(
                ResumeStatus.PROCESSED
        );


        Resume savedResume =
                resumeRepository.save(
                        resume
                );


        // Parse resume

        ParsedResume parsedResume =
                resumeParser.parse(
                        extractedText
                );


        // Save parsed profile

        ResumeProfile profile =
                new ResumeProfile(

                        savedResume,

                        parsedResume.getName(),

                        parsedResume.getEmail(),

                        parsedResume.getPhone(),

                        joinList(
                                parsedResume.getSkills()
                        ),

                        parsedResume.getEducation(),

                        parsedResume.getExperience(),

                        joinList(
                                parsedResume
                                        .getCertifications()
                        ),

                        joinList(
                                parsedResume
                                        .getKeywords()
                        )
                );


        resumeProfileRepository.save(
                profile
        );
        notificationService.createNotification(

                "Resume processed",

                "Resume for "
                        + candidate.getFullName()
                        + " has been processed successfully.",

                "RESUME"

        );


        return savedResume;
    }


    // =====================================================
    // GET ALL RESUMES OF CANDIDATE
    // =====================================================

    public List<Resume> getCandidateResumes(
            Long candidateId
    ) {

        if (!candidateRepository.existsById(
                candidateId
        )) {

            throw new RuntimeException(
                    "Candidate not found"
            );
        }


        return resumeRepository
                .findByCandidateIdOrderByVersionDesc(
                        candidateId
                );
    }


    // =====================================================
    // GET SINGLE RESUME
    // =====================================================

    public Resume getResume(
            Long resumeId
    ) {

        return resumeRepository
                .findById(resumeId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Resume not found"
                        )
                );
    }


    // =====================================================
    // DELETE RESUME
    // =====================================================

    public void deleteResume(
            Long resumeId
    ) throws IOException {


        Resume resume =
                getResume(resumeId);


        // Delete parsed profile first

        resumeProfileRepository
                .findByResumeId(resumeId)
                .ifPresent(
                        resumeProfileRepository::delete
                );


        // Delete physical file

        Path filePath =
                Paths.get(
                        resume.getFilePath()
                );


        if (Files.exists(filePath)) {

            Files.delete(
                    filePath
            );
        }


        // Delete resume from database

        resumeRepository.delete(
                resume
        );
    }


    // =====================================================
    // VALIDATE RESUME FILE
    // =====================================================

    private void validateResumeFile(
            MultipartFile file
    ) {


        if (file == null ||
                file.isEmpty()) {

            throw new RuntimeException(
                    "Resume file is empty"
            );
        }


        String originalFileName =
                file.getOriginalFilename();


        if (originalFileName == null ||
                originalFileName.isBlank()) {

            throw new RuntimeException(
                    "Invalid file name"
            );
        }


        String fileName =
                originalFileName
                        .toLowerCase();


        if (!fileName.endsWith(".pdf")
                &&
                !fileName.endsWith(".docx")) {

            throw new RuntimeException(
                    "Only PDF and DOCX files are allowed"
            );
        }
    }


    // =====================================================
    // GET NEXT RESUME VERSION
    // =====================================================

    private int getNextResumeVersion(
            Long candidateId
    ) {

        return resumeRepository
                .findByCandidateIdOrderByVersionDesc(
                        candidateId
                )
                .stream()
                .findFirst()
                .map(
                        resume ->
                                resume.getVersion() + 1
                )
                .orElse(1);
    }


    // =====================================================
    // CONVERT LIST TO STRING
    // =====================================================

    private String joinList(
            List<String> values
    ) {

        if (values == null ||
                values.isEmpty()) {

            return "";
        }


        return String.join(
                ", ",
                values
        );
    }


    // =====================================================
    // CONVERT STRING TO LIST
    // =====================================================

    private List<String> splitToList(
            String value
    ) {

        if (value == null ||
                value.isBlank()) {

            return new ArrayList<>();
        }


        return new ArrayList<>(

                Arrays.asList(
                        value.split(
                                ",\\s*"
                        )
                )
        );
    }

}