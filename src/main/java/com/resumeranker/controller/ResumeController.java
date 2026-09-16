package com.resumeranker.controller;

import com.resumeranker.entity.Resume;
import com.resumeranker.service.ResumeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpHeaders;
import com.resumeranker.parser.ParsedResume;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadResume(
            @RequestParam Long candidateId,
            @RequestParam("file") MultipartFile file) {

        try {

            Resume resume =
                    resumeService.uploadResume(candidateId, file);

            return ResponseEntity.ok(resume);

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
    
    @GetMapping("/candidate/{candidateId}")
    public ResponseEntity<?> getCandidateResumes(
            @PathVariable Long candidateId) {

        try {

            return ResponseEntity.ok(
                    resumeService.getCandidateResumes(candidateId)
            );

        } catch (Exception e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
    
    @GetMapping("/{resumeId}")
    public ResponseEntity<?> getResume(
            @PathVariable Long resumeId) {

        try {

            return ResponseEntity.ok(
                    resumeService.getResume(resumeId)
            );

        } catch (Exception e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
    
    @GetMapping("/{resumeId}/download")
    public ResponseEntity<Resource> downloadResume(
            @PathVariable Long resumeId) {

        try {

            Resume resume = resumeService.getResume(resumeId);

            Resource resource =
                    new FileSystemResource(resume.getFilePath());

            if (!resource.exists()) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok()
                    .header(
                            HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"" +
                                    resume.getOriginalFileName() +
                                    "\""
                    )
                    .header(
                            HttpHeaders.CONTENT_TYPE,
                            resume.getFileType()
                    )
                    .body(resource);

        } catch (Exception e) {

            return ResponseEntity.notFound().build();
        }
    }
    @DeleteMapping("/{resumeId}")
    public ResponseEntity<?> deleteResume(
            @PathVariable Long resumeId) {

        try {

            resumeService.deleteResume(resumeId);

            return ResponseEntity.ok(
                    "Resume deleted successfully"
            );

        } catch (Exception e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
    @GetMapping("/{resumeId}/parsed")
    public ResponseEntity<?> getParsedResume(
            @PathVariable Long resumeId) {

        try {

            ParsedResume parsedResume =
                    resumeService.getParsedResume(resumeId);

            return ResponseEntity.ok(parsedResume);

        } catch (Exception e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
    @GetMapping("/{resumeId}/view")
    public ResponseEntity<Resource> viewResume(
            @PathVariable Long resumeId) {

        try {

            Resume resume = resumeService.getResume(resumeId);

            Resource resource =
                    new FileSystemResource(
                            resume.getFilePath()
                    );

            if (!resource.exists()) {

                return ResponseEntity
                        .notFound()
                        .build();

            }

            return ResponseEntity
                    .ok()

                    .header(
                            HttpHeaders.CONTENT_DISPOSITION,
                            "inline; filename=\"" +
                                    resume.getOriginalFileName() +
                                    "\""
                    )

                    .header(
                            HttpHeaders.CONTENT_TYPE,
                            resume.getFileType()
                    )

                    .body(resource);

        } catch (Exception e) {

            return ResponseEntity
                    .notFound()
                    .build();

        }

    }
    
}