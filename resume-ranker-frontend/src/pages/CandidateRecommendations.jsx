
import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import "./CandidateRecommendations.css";

function CandidateRecommendations() {
  const [jobs, setJobs] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [withdrawingJobId, setWithdrawingJobId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchInitialData = async () => {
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

        if (!jobsResponse.ok || !dashboardResponse.ok) {
          throw new Error("Unable to load jobs or candidate details.");
        }

        const jobsData = await jobsResponse.json();
        const dashboardData = await dashboardResponse.json();

        const [resumeResponse, applicationResponse] = await Promise.all([
          apiFetch(`/api/resumes/candidate/${dashboardData.candidateId}`),
          apiFetch("/api/applications/my-applications"),
        ]);

        if (!resumeResponse.ok || !applicationResponse.ok) {
          throw new Error("Unable to load resumes or applications.");
        }

        const resumeData = await resumeResponse.json();
        const applicationData = await applicationResponse.json();

        setJobs(jobsData);
        setResumes(resumeData);
        setApplications(applicationData);

        if (resumeData.length > 0) {
          const firstResumeId = String(resumeData[0].id);
          setSelectedResumeId(firstResumeId);

          await calculateRecommendations(jobsData, firstResumeId);
        }
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Calculate matching scores for every job
  const calculateRecommendations = async (jobsList, resumeId) => {
    setMatching(true);
    setError("");

    try {
      const results = await Promise.all(
        jobsList.map(async (job) => {
          try {
            const response = await apiFetch(
              `/api/jobs/${job.id}/match/${resumeId}`
            );

            if (!response.ok) {
              throw new Error("Matching unavailable");
            }

            const matchData = await response.json();

            return {
              ...job,
              match: matchData,
              matchError: "",
            };
          } catch {
            return {
              ...job,
              match: null,
              matchError: "Unable to calculate match.",
            };
          }
        })
      );

      results.sort((a, b) => {
        const scoreA = a.match?.matchPercentage ?? -1;
        const scoreB = b.match?.matchPercentage ?? -1;
        return scoreB - scoreA;
      });

      setRecommendations(results);
    } finally {
      setMatching(false);
    }
  };

  const handleResumeChange = async (resumeId) => {
    setSelectedResumeId(resumeId);
    setMessage("");
    setError("");

    if (!resumeId) {
      setRecommendations([]);
      return;
    }

    await calculateRecommendations(jobs, resumeId);
  };

  // Find application for the selected job and resume
  const getSelectedApplication = (jobId) => {
    return (
      applications.find(
        (application) =>
          Number(application.jobId) === Number(jobId) &&
          Number(application.resumeId) === Number(selectedResumeId)
      ) || null
    );
  };

  // Apply or reapply
  const handleApply = async (jobId) => {
    if (!selectedResumeId) {
      setError("Please select a resume first.");
      return;
    }

    const existingApplication = getSelectedApplication(jobId);

    if (
      existingApplication &&
      existingApplication.status !== "WITHDRAWN"
    ) {
      setError("You already have an application using this resume.");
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
            resumeId: Number(selectedResumeId),
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit application.");
      }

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
      setError(err.message || "Unable to submit application.");
    } finally {
      setApplyingJobId(null);
    }
  };

  // Withdraw application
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

      setMessage(
        `Application #${application.id} withdrawn successfully.`
      );
    } catch (err) {
      setError(err.message || "Unable to withdraw application.");
    } finally {
      setWithdrawingJobId(null);
    }
  };

  const getScoreClass = (score) => {
    if (score >= 75) return "excellent";
    if (score >= 50) return "good";
    return "low";
  };

  // Display an individual matching score
  const renderScoreBreakdown = (label, score, weight) => {
    const safeScore = Math.max(0, Math.min(Number(score) || 0, 100));

    return (
      <div className="recommendation-breakdown-item" key={label}>
        <div className="recommendation-breakdown-heading">
          <span>{label}</span>
          <strong className={getScoreClass(safeScore)}>
            {safeScore.toFixed(2)}%
          </strong>
        </div>

        <div className="recommendation-breakdown-track">
          <div
            className={`recommendation-breakdown-fill ${getScoreClass(
              safeScore
            )}`}
            style={{ width: `${safeScore}%` }}
          />
        </div>

        <span className="recommendation-breakdown-weight">
          Weight: {weight}
        </span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="candidate-recommendations-page">
        <p className="recommendations-loading">
          Preparing your job recommendations...
        </p>
      </div>
    );
  }

  return (
    <div className="candidate-recommendations-page">
      <div className="recommendations-heading">
        <div>
          <span className="recommendations-eyebrow">
            SMART JOB MATCHING
          </span>
          <h1>Job Recommendations</h1>
          <p>
            Discover jobs ranked according to how well your resume matches
            their requirements.
          </p>
        </div>

        <div className="recommendations-count">
          <strong>{recommendations.length}</strong>
          <span>Jobs Analyzed</span>
        </div>
      </div>

      {error && (
        <div className="recommendations-message error">
          {error}
        </div>
      )}

      {message && (
        <div className="recommendations-message success">
          {message}
        </div>
      )}

      <div className="recommendations-resume-selector">
        <div>
          <h3>Matching Resume</h3>
          <p>Select which resume should be used to calculate your matches.</p>
        </div>

        <select
          value={selectedResumeId}
          onChange={(e) => handleResumeChange(e.target.value)}
          disabled={resumes.length === 0 || matching}
        >
          <option value="">Choose a resume</option>

          {resumes.map((resume) => (
            <option key={resume.id} value={resume.id}>
              {resume.originalFileName} (Version {resume.version})
            </option>
          ))}
        </select>
      </div>

      {resumes.length === 0 ? (
        <div className="recommendations-empty">
          <h2>Upload a resume first</h2>
          <p>
            We need your parsed resume details to recommend suitable jobs.
            Visit My Resume and upload a resume.
          </p>
        </div>
      ) : matching ? (
        <div className="recommendations-loading">
          Calculating match percentages for available jobs...
        </div>
      ) : recommendations.length === 0 ? (
        <div className="recommendations-empty">
          <h2>No jobs available</h2>
          <p>Check again later for new opportunities.</p>
        </div>
      ) : (
        <>
          <div className="recommendations-sort-info">
            <span>Ranked by resume match</span>
            <span>Highest match first</span>
          </div>

          <div className="recommendations-grid">
            {recommendations.map((job) => {
              const match = job.match;
              const score = match?.matchPercentage ?? 0;

              const application = getSelectedApplication(job.id);
              const status = application?.status;

              const canWithdraw =
                status === "NEW" || status === "SHORTLISTED";

              const isRejected = status === "REJECTED";
              const isWithdrawn = status === "WITHDRAWN";

              const isApplying = applyingJobId === job.id;
              const isWithdrawing = withdrawingJobId === job.id;

              return (
                <div className="recommendation-card" key={job.id}>
                  <div className="recommendation-card-top">
                    <span className="recommendation-job-icon">💼</span>
                    <span className="recommendation-job-id">
                      Job #{job.id}
                    </span>
                  </div>

                  <h2>{job.title}</h2>

                  <p className="recommendation-description">
                    {job.description || "No job description provided."}
                  </p>

                  {match ? (
                    <>
                      <div className="recommendation-score-section">
                        <div className="recommendation-score-heading">
                          <span>Resume Match</span>
                          <strong className={getScoreClass(score)}>
                            {score.toFixed(2)}%
                          </strong>
                        </div>

                        <div className="recommendation-progress">
                          <div
                            className={`recommendation-progress-fill ${getScoreClass(score)}`}
                            style={{
                              width: `${Math.max(0, Math.min(score, 100))}%`,
                            }}
                          />
                        </div>
                      </div>

                      {/* Individual matching score breakdown */}
                      <div className="recommendation-breakdown">
                        <div className="recommendation-breakdown-title">
                          <h3>Match Score Breakdown</h3>
                          <span>How your resume matches this job</span>
                        </div>

                        {renderScoreBreakdown(
                          "Skills",
                          match.skillScore,
                          "60%"
                        )}

                        {renderScoreBreakdown(
                          "Tools & Platforms",
                          match.toolScore,
                          "20%"
                        )}

                        {renderScoreBreakdown(
                          "Education",
                          match.educationScore,
                          "10%"
                        )}

                        {renderScoreBreakdown(
                          "Experience",
                          match.experienceScore,
                          "10%"
                        )}
                      </div>

                      <div className="recommendation-match-details">
                        <div className="recommendation-match-group">
                          <h4>
                            Matched Skills ({match.matchedSkills?.length || 0})
                          </h4>

                          <div className="recommendation-tags">
                            {match.matchedSkills?.length > 0 ? (
                              match.matchedSkills.map((skill) => (
                                <span className="matched-tag" key={skill}>
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="recommendation-no-data">
                                No matching skills
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="recommendation-match-group">
                          <h4>
                            Missing Skills ({match.missingSkills?.length || 0})
                          </h4>

                          <div className="recommendation-tags">
                            {match.missingSkills?.length > 0 ? (
                              match.missingSkills.map((skill) => (
                                <span className="missing-tag" key={skill}>
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="recommendation-no-data">
                                No missing skills
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="recommendation-match-group">
                          <h4>
                            Matched Tools & Platforms (
                            {match.matchedTools?.length || 0})
                          </h4>

                          <div className="recommendation-tags">
                            {match.matchedTools?.length > 0 ? (
                              match.matchedTools.map((tool) => (
                                <span className="matched-tag" key={tool}>
                                  {tool}
                                </span>
                              ))
                            ) : (
                              <span className="recommendation-no-data">
                                No matching tools or platforms
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="recommendation-match-group">
                          <h4>
                            Missing Tools & Platforms (
                            {match.missingTools?.length || 0})
                          </h4>

                          <div className="recommendation-tags">
                            {match.missingTools?.length > 0 ? (
                              match.missingTools.map((tool) => (
                                <span className="missing-tag" key={tool}>
                                  {tool}
                                </span>
                              ))
                            ) : (
                              <span className="recommendation-no-data">
                                No missing tools or platforms
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="recommendation-match-error">
                      {job.matchError || "Match score unavailable."}
                    </div>
                  )}

                  <div className="recommendation-job-requirements">
                    <div>
                      <span>Required Education</span>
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
                  </div>

                  {canWithdraw ? (
                    <button
                      type="button"
                      className="recommendation-withdraw-button"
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
                      className={`recommendation-apply-button ${
                        isRejected ? "applied" : ""
                      }`}
                      onClick={() => handleApply(job.id)}
                      disabled={
                        !match ||
                        !selectedResumeId ||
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
                    <p className="recommendation-application-status">
                      Application Status: <strong>{status}</strong>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default CandidateRecommendations;
