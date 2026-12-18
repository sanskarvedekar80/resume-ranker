
import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import "./CandidateJobs.css";

function CandidateJobs() {
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedResumes, setSelectedResumes] = useState({});
  const [loading, setLoading] = useState(true);
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [withdrawingJobId, setWithdrawingJobId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchPageData = async () => {
      try {
        setLoading(true);
        setError("");

        const email = localStorage.getItem("email");

        if (!email) {
          throw new Error("Please login again.");
        }

        const [jobsResponse, dashboardResponse] = await Promise.all([
          apiFetch("/api/jobs"),
          apiFetch(
            `/api/candidates/dashboard?email=${encodeURIComponent(email)}`
          ),
        ]);

        if (!jobsResponse.ok) {
          throw new Error("Unable to load available jobs.");
        }

        if (!dashboardResponse.ok) {
          throw new Error("Unable to load candidate details.");
        }

        const jobsData = await jobsResponse.json();
        const dashboardData = await dashboardResponse.json();

        setJobs(jobsData);

        const [resumeResponse, applicationResponse] = await Promise.all([
          apiFetch(`/api/resumes/candidate/${dashboardData.candidateId}`),
          apiFetch("/api/applications/my-applications"),
        ]);

        if (!resumeResponse.ok) {
          throw new Error("Unable to load your resumes.");
        }

        if (!applicationResponse.ok) {
          throw new Error("Unable to load your applications.");
        }

        const resumeData = await resumeResponse.json();
        const applicationData = await applicationResponse.json();

        setResumes(resumeData);
        setApplications(applicationData);

        if (resumeData.length > 0) {
          const defaultSelections = {};

          jobsData.forEach((job) => {
            defaultSelections[job.id] = String(resumeData[0].id);
          });

          setSelectedResumes(defaultSelections);
        }
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchPageData();
  }, []);

  const handleResumeChange = (jobId, resumeId) => {
    setSelectedResumes((previous) => ({
      ...previous,
      [jobId]: resumeId,
    }));

    setMessage("");
    setError("");
  };

  // Find the application for this job and selected resume.
  const getSelectedApplication = (jobId) => {
    const selectedResumeId = selectedResumes[jobId];

    if (!selectedResumeId) return null;

    return (
      applications.find(
        (application) =>
          Number(application.jobId) === Number(jobId) &&
          Number(application.resumeId) === Number(selectedResumeId)
      ) || null
    );
  };

  const handleApply = async (jobId) => {
    const resumeId = selectedResumes[jobId];
    const existingApplication = getSelectedApplication(jobId);

    if (!resumeId) {
      setError("Please select a resume before applying.");
      return;
    }

    if (
      existingApplication &&
      existingApplication.status !== "WITHDRAWN"
    ) {
      setError("You already have an application for this job and resume.");
      return;
    }

    try {
      setApplyingJobId(jobId);
      setError("");
      setMessage("");

      const response = await apiFetch(
        `/api/applications/apply/${jobId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            resumeId: Number(resumeId),
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit your application.");
      }

      // If this application was previously withdrawn, update its existing row.
      setApplications((previous) => {
        const existingIndex = previous.findIndex(
          (application) => application.id === data.id
        );

        if (existingIndex !== -1) {
          return previous.map((application) =>
            application.id === data.id ? data : application
          );
        }

        return [...previous, data];
      });

      setMessage("Application submitted successfully!");
    } catch (err) {
      setError(err.message || "Unable to submit your application.");
    } finally {
      setApplyingJobId(null);
    }
  };

  const handleWithdraw = async (jobId) => {
    const application = getSelectedApplication(jobId);

    if (!application) {
      setError("Application not found.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application? You can apply again later."
    );

    if (!confirmed) return;

    try {
      setWithdrawingJobId(jobId);
      setError("");
      setMessage("");

      const response = await apiFetch(
        `/api/applications/withdraw/${application.id}`,
        {
          method: "PUT",
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Unable to withdraw application.");
      }

      setApplications((previous) =>
        previous.map((item) =>
          item.id === data.id ? data : item
        )
      );

      setMessage(`Application #${application.id} withdrawn successfully.`);
    } catch (err) {
      setError(err.message || "Unable to withdraw application.");
    } finally {
      setWithdrawingJobId(null);
    }
  };

  if (loading) {
    return (
      <div className="candidate-jobs-page">
        <p className="candidate-jobs-loading">Loading available jobs...</p>
      </div>
    );
  }

  return (
    <div className="candidate-jobs-page">
      <div className="candidate-jobs-heading">
        <div>
          <span className="candidate-jobs-eyebrow">
            CAREER OPPORTUNITIES
          </span>
          <h1>Find Jobs</h1>
          <p>Explore available opportunities and apply using your resume.</p>
        </div>

        <div className="candidate-jobs-count">
          <strong>{jobs.length}</strong>
          <span>Available Jobs</span>
        </div>
      </div>

      {message && (
        <div className="candidate-jobs-message success">
          {message}
        </div>
      )}

      {error && (
        <div className="candidate-jobs-message error">
          {error}
        </div>
      )}

      {resumes.length === 0 && (
        <div className="candidate-jobs-warning">
          <h3>No resume available</h3>
          <p>
            Please upload a resume in the My Resume section before applying
            for jobs.
          </p>
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="candidate-jobs-empty">
          <h2>No jobs available right now</h2>
          <p>Please check again later for new opportunities.</p>
        </div>
      ) : (
        <div className="candidate-jobs-grid">
          {jobs.map((job) => {
            const application = getSelectedApplication(job.id);
            const status = application?.status;

            const canWithdraw =
              status === "NEW" || status === "SHORTLISTED";

            const isRejected = status === "REJECTED";
            const isWithdrawn = status === "WITHDRAWN";

            const isApplying = applyingJobId === job.id;
            const isWithdrawing = withdrawingJobId === job.id;

            return (
              <div className="candidate-job-card" key={job.id}>
                <div className="candidate-job-top">
                  <div className="candidate-job-icon">💼</div>

                  <span className="candidate-job-id">
                    Job #{job.id}
                  </span>
                </div>

                <h2>{job.title}</h2>

                <p className="candidate-job-description">
                  {job.description || "No job description provided."}
                </p>

                <div className="candidate-job-details">
                  <div>
                    <span>Required Skills</span>
                    <strong>{job.requiredSkills || "Not specified"}</strong>
                  </div>

                  <div>
                    <span>Education</span>
                    <strong>
                      {job.requiredEducation || "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Experience</span>
                    <strong>
                      {job.requiredExperience || "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Keywords</span>
                    <strong>
                      {job.requiredKeywords || "Not specified"}
                    </strong>
                  </div>
                </div>

                <div className="candidate-job-apply-section">
                  <label htmlFor={`resume-${job.id}`}>
                    Select Resume
                  </label>

                  <select
                    id={`resume-${job.id}`}
                    value={selectedResumes[job.id] || ""}
                    onChange={(e) =>
                      handleResumeChange(job.id, e.target.value)
                    }
                    disabled={
                      resumes.length === 0 ||
                      isApplying ||
                      isWithdrawing
                    }
                  >
                    <option value="">Choose your resume</option>

                    {resumes.map((resume) => (
                      <option key={resume.id} value={resume.id}>
                        {resume.originalFileName} (Version {resume.version})
                      </option>
                    ))}
                  </select>

                  {canWithdraw ? (
                    <button
                      type="button"
                      className="candidate-withdraw-button"
                      onClick={() => handleWithdraw(job.id)}
                      disabled={isWithdrawing || isApplying}
                    >
                      {isWithdrawing
                        ? "Withdrawing..."
                        : "Withdraw Application"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={`candidate-apply-button ${
                        isRejected ? "applied" : ""
                      }`}
                      onClick={() => handleApply(job.id)}
                      disabled={
                        !selectedResumes[job.id] ||
                        resumes.length === 0 ||
                        isRejected ||
                        isApplying ||
                        isWithdrawing
                      }
                    >
                      {isApplying
                        ? "Applying..."
                        : isRejected
                        ? "Application Rejected"
                        : isWithdrawn
                        ? "Apply Again"
                        : "Apply Now"}
                    </button>
                  )}

                  {status && (
                    <p className="candidate-job-application-status">
                      Application status: <strong>{status}</strong>
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CandidateJobs;
