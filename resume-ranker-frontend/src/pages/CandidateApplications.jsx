
import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import "./CandidateApplications.css";

function CandidateApplications() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError("");

        const email = localStorage.getItem("email");

        if (!email) {
          throw new Error("Please login again.");
        }

        const dashboardResponse = await apiFetch(
          `/api/candidates/dashboard?email=${encodeURIComponent(email)}`
        );

        if (!dashboardResponse.ok) {
          throw new Error("Unable to load candidate details.");
        }

        const dashboard = await dashboardResponse.json();

        const [applicationResponse, jobResponse, resumeResponse] =
          await Promise.all([
            apiFetch("/api/applications/my-applications"),
            apiFetch("/api/jobs"),
            apiFetch(`/api/resumes/candidate/${dashboard.candidateId}`),
          ]);

        if (!applicationResponse.ok) {
          throw new Error("Unable to load your applications.");
        }

        if (!jobResponse.ok) {
          throw new Error("Unable to load job details.");
        }

        if (!resumeResponse.ok) {
          throw new Error("Unable to load resume details.");
        }

        const [applicationData, jobData, resumeData] = await Promise.all([
          applicationResponse.json(),
          jobResponse.json(),
          resumeResponse.json(),
        ]);

        setApplications(applicationData);
        setJobs(jobData);
        setResumes(resumeData);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getJob = (jobId) =>
    jobs.find((job) => Number(job.id) === Number(jobId));

  const getResume = (resumeId) =>
    resumes.find((resume) => Number(resume.id) === Number(resumeId));

  const getStatusClass = (status) => {
    switch (status) {
      case "SHORTLISTED":
        return "shortlisted";
      case "REJECTED":
        return "rejected";
      case "WITHDRAWN":
        return "withdrawn";
      default:
        return "new";
    }
  };

  const handleWithdraw = async (applicationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application? You can apply again later."
    );

    if (!confirmed) {
      return;
    }

    try {
      setWithdrawingId(applicationId);
      setError("");
      setMessage("");

      const response = await apiFetch(
        `/api/applications/withdraw/${applicationId}`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to withdraw application.");
      }

      setApplications((previousApplications) =>
        previousApplications.map((application) =>
          Number(application.id) === Number(applicationId)
            ? data
            : application
        )
      );

      setMessage(`Application #${applicationId} withdrawn successfully.`);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setWithdrawingId(null);
    }
  };

  if (loading) {
    return (
      <div className="candidate-applications-page">
        <p className="applications-loading">Loading your applications...</p>
      </div>
    );
  }

  return (
    <div className="candidate-applications-page">
      <div className="candidate-applications-heading">
        <div>
          <span className="applications-eyebrow">APPLICATION TRACKER</span>
          <h1>My Applications</h1>
          <p>Track the jobs you've applied for and check their status.</p>
        </div>

        <div className="applications-count-card">
          <strong>{applications.length}</strong>
          <span>Total Applications</span>
        </div>
      </div>

      {error && (
        <div className="applications-error">
          {error}
        </div>
      )}

      {message && (
        <div className="applications-success">
          {message}
        </div>
      )}

      {!error && applications.length === 0 ? (
        <div className="applications-empty">
          <div className="applications-empty-icon">📂</div>
          <h2>No applications yet</h2>
          <p>
            You haven't applied for any jobs. Visit Find Jobs to explore
            available opportunities.
          </p>
        </div>
      ) : (
        <div className="applications-list">
          {applications.map((application) => {
            const job = getJob(application.jobId);
            const resume = getResume(application.resumeId);

            const canWithdraw =
              application.status === "NEW" ||
              application.status === "SHORTLISTED";

            return (
              <div
                className="application-card"
                key={application.id}
              >
                <div className="application-card-header">
                  <div className="application-job-icon">💼</div>

                  <div className="application-job-info">
                    <h2>{job?.title || `Job #${application.jobId}`}</h2>
                    <span>Application #{application.id}</span>
                  </div>

                  <span
                    className={`application-status ${getStatusClass(
                      application.status
                    )}`}
                  >
                    {application.status}
                  </span>
                </div>

                <div className="application-details">
                  <div className="application-detail-item">
                    <span>Job ID</span>
                    <strong>{application.jobId}</strong>
                  </div>

                  <div className="application-detail-item">
                    <span>Resume Submitted</span>
                    <strong>
                      {resume?.originalFileName ||
                        `Resume #${application.resumeId}`}
                    </strong>
                  </div>

                  <div className="application-detail-item">
                    <span>Application Status</span>
                    <strong>{application.status}</strong>
                  </div>

                  <div className="application-detail-item">
                    <span>Last Updated</span>
                    <strong>
                      {application.updatedAt
                        ? new Date(application.updatedAt).toLocaleString()
                        : "Not available"}
                    </strong>
                  </div>
                </div>

                {canWithdraw && (
                  <div className="application-actions">
                    <button
                      className="withdraw-application-btn"
                      onClick={() => handleWithdraw(application.id)}
                      disabled={withdrawingId === application.id}
                    >
                      {withdrawingId === application.id
                        ? "Withdrawing..."
                        : "Withdraw Application"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CandidateApplications;
