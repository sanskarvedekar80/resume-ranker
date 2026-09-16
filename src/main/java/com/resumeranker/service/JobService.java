package com.resumeranker.service;

import com.resumeranker.entity.Job;
import com.resumeranker.repository.CandidateApplicationRepository;
import com.resumeranker.repository.JobRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.resumeranker.service.NotificationService;
import java.util.List;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final NotificationService notificationService;

    private final CandidateApplicationRepository
            applicationRepository;


    public JobService(
            JobRepository jobRepository,
            CandidateApplicationRepository applicationRepository,
            NotificationService notificationService
    ) {
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.notificationService = notificationService;
    }


    // ==============================
    // CREATE JOB
    // ==============================

    public Job createJob(Job job) {

        System.out.println(">>> CREATE JOB CALLED");

        Job savedJob = jobRepository.save(job);

        System.out.println(">>> JOB SAVED: " + savedJob.getTitle());

        notificationService.createNotification(
                "New Job Added",
                "A new job \"" + savedJob.getTitle() + "\" has been added.",
                "JOB"
        );

        System.out.println(">>> NOTIFICATION CREATED");

        return savedJob;
    }

    // ==============================
    // GET ALL JOBS
    // ==============================

    public List<Job> getAllJobs() {

        return jobRepository.findAll();
    }


    // ==============================
    // GET JOB BY ID
    // ==============================

    public Job getJobById(Long jobId) {

        return jobRepository
                .findById(jobId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Job not found"
                        )
                );
    }


    // ==============================
    // DELETE JOB
    // ==============================

    @Transactional
    public void deleteJob(Long jobId) {

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() ->
                        new RuntimeException("Job not found")
                );

        String jobTitle = job.getTitle();

        // Delete related applications
        applicationRepository.deleteByJobId(jobId);

        // Delete job
        jobRepository.delete(job);

        // Create notification
        notificationService.createNotification(
                "Job Deleted",
                "Job \"" + jobTitle + "\" was deleted successfully.",
                "JOB_DELETED"
        );
    }
}