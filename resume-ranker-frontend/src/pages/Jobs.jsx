import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { apiFetch } from "../api";

const initialFormData = {
  title: "",
  description: "",
  requiredEducation: "",
  requiredExperience: "",
  requiredSkills: "",
  requiredKeywords: "",
};

function Jobs() {
  // ==============================
  // STATES
  // ==============================

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showMatchModal, setShowMatchModal] = useState(false);

  const [candidates, setCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);

  const [selectedResume, setSelectedResume] = useState(null);

  const [matchResult, setMatchResult] = useState(null);
  const [matching, setMatching] = useState(false);

  const [formData, setFormData] = useState({
    ...initialFormData,
  });

  // ==============================
  // LOAD JOBS
  // ==============================

  const loadJobs = async () => {
    try {
      setLoading(true);

      const response = await apiFetch("/api/jobs");

      if (!response.ok) {
        throw new Error("Failed to load jobs");
      }

      const data = await response.json();

      setJobs(data);
    } catch (error) {
      console.error("Error loading jobs:", error);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };
// ==============================
// DELETE JOB
// ==============================

const handleDeleteJob = async (jobId) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this job?"
  );

  if (!confirmed) {
    return;
  }

  try {
    const response = await apiFetch(`/api/jobs/${jobId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete job");
    }

    setJobs((previousJobs) =>
      previousJobs.filter((job) => job.id !== jobId)
    );

    if (selectedJob?.id === jobId) {
      setSelectedJob(null);
    }

    alert("Job deleted successfully!");
  } catch (error) {
    console.error("Error deleting job:", error);
    alert("Failed to delete job.");
  }
};
  useEffect(() => {
    loadJobs();
  }, []);

  // ==============================
  // FORM CHANGE
  // ==============================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // ==============================
  // CREATE JOB
  // ==============================

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await apiFetch("/api/jobs", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to create job");
      }

      setShowModal(false);

      setFormData({
        ...initialFormData,
      });

      await loadJobs();

      alert("Job created successfully!");
    } catch (error) {
      console.error("Error creating job:", error);

      alert("Failed to create job.");
    }
  };

  // ==============================
  // LOAD CANDIDATES WITH RESUMES
  // ==============================

  const loadCandidatesWithResumes = async () => {
    try {
      setLoadingCandidates(true);

      const response = await apiFetch("/api/candidates");

      if (!response.ok) {
        throw new Error("Failed to load candidates");
      }

      const candidatesData = await response.json();

      const candidatesWithResumes = await Promise.all(
        candidatesData.map(async (candidate) => {
          try {
            const resumeResponse = await apiFetch(
              `/api/resumes/candidate/${candidate.id}`
            );

            if (!resumeResponse.ok) {
              return {
                ...candidate,
                resumes: [],
              };
            }

            const resumes = await resumeResponse.json();

            return {
              ...candidate,
              resumes,
            };
          } catch (error) {
            console.error(
              `Error loading resumes for candidate ${candidate.id}:`,
              error
            );

            return {
              ...candidate,
              resumes: [],
            };
          }
        })
      );

      setCandidates(candidatesWithResumes);
    } catch (error) {
      console.error(
        "Error loading candidates with resumes:",
        error
      );

      setCandidates([]);
    } finally {
      setLoadingCandidates(false);
    }
  };

  // ==============================
  // OPEN MATCH MODAL
  // ==============================

 const openMatchModal = async () => {
  setShowMatchModal(true);

  setSelectedResume(null);
  setSelectedCandidate(null);

  setMatchResult(null);

  await loadCandidatesWithResumes();
};

  // ==============================
  // CLOSE MATCH MODAL
  // ==============================

  const handleCloseMatchModal = () => {
  setShowMatchModal(false);

  setSelectedResume(null);
  setSelectedCandidate(null);

  setMatchResult(null);
};

  // ==============================
  // CALCULATE MATCH
  // ==============================

  const handleCalculateMatch = async () => {
    if (!selectedJob || !selectedResume) {
      return;
    }

    try {
      setMatching(true);

      setMatchResult(null);

      const response = await apiFetch(
        `/api/jobs/${selectedJob.id}/match/${selectedResume.id}`,
        {
          method: "GET",
        }
      );

      if (!response.ok) {
        const errorMessage = await response.text();

        throw new Error(
          errorMessage || "Failed to calculate resume match"
        );
      }

      const data = await response.json();

      console.log("Match result:", data);

      setMatchResult(data);
    } catch (error) {
      console.error(
        "Error calculating resume match:",
        error
      );

      alert(
        error.message ||
          "Failed to calculate resume match."
      );
    } finally {
      setMatching(false);
    }
  };

  // ==============================
  // UI
  // ==============================

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">

          {/* ================= HEADER ================= */}

          <div className="dashboard-header">
            <div>
              <p className="welcome-text">
                Job Management 💼
              </p>

              <h1>
                Jobs
              </h1>

              <p className="dashboard-subtitle">
                Create and manage job opportunities.
              </p>
            </div>

            <button
              type="button"
              className="primary-btn"
              onClick={() => setShowModal(true)}
            >
              + Add New Job
            </button>
          </div>


          {/* ================= JOB LIST ================= */}

          <div className="dashboard-panel">
            <div className="page-panel-header">
              <div>
                <h2>
                  All Jobs
                </h2>

                <p>
                  {jobs.length} job
                  {jobs.length !== 1 ? "s" : ""} available
                </p>
              </div>
            </div>


            {loading ? (

              <div className="empty-state">
                <p>
                  Loading jobs...
                </p>
              </div>

            ) : jobs.length === 0 ? (

              <div className="empty-state">
                <p>
                  No jobs available yet.
                </p>
              </div>

            ) : (

              <div className="jobs-grid">

                {jobs.map((job) => (

                  <div
                    className="job-card"
                    key={job.id}
                  >

                    <div className="job-card-top">
                      <div className="job-icon">
                        💼
                      </div>

                      <span className="job-id">
                        Job #{job.id}
                      </span>
                    </div>


                    <h3>
                      {job.title}
                    </h3>


                    <p className="job-description">
                      {job.description}
                    </p>


                    <div className="job-details">

                      <div>
                        <span>
                          🎓 Education
                        </span>

                        <strong>
                          {job.requiredEducation ||
                            "Not specified"}
                        </strong>
                      </div>


                      <div>
                        <span>
                          💼 Experience
                        </span>

                        <strong>
                          {job.requiredExperience ||
                            "Not specified"}
                        </strong>
                      </div>

                    </div>


                    <div className="job-skills">

                      {job.requiredSkills
                        ?.split(",")
                        .filter((skill) => skill.trim())
                        .map((skill, index) => (

                          <span key={index}>
                            {skill.trim()}
                          </span>

                        ))}

                    </div>

                    <div className="job-card-actions">

                      <button
                        type="button"
                        className="view-job-btn"
                        onClick={() => setSelectedJob(job)}
                      >
                        View Job Details →
                      </button>

                      <button
                        type="button"
                        className="delete-job-btn"
                        onClick={() => handleDeleteJob(job.id)}
                      >
                        🗑️ Delete
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>


          {/* ================= ADD JOB MODAL ================= */}

          {showModal && (

            <div className="modal-overlay">

              <div className="job-modal">

                <div className="modal-header">

                  <div>
                    <h2>
                      Add New Job
                    </h2>

                    <p>
                      Create a new job opportunity.
                    </p>
                  </div>


                  <button
                    type="button"
                    className="close-btn"
                    onClick={() => setShowModal(false)}
                  >
                    ×
                  </button>

                </div>


                <form onSubmit={handleSubmit}>

                  <div className="form-group">

                    <label>
                      Job Title
                    </label>

                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="Example: Java Developer"
                      required
                    />

                  </div>


                  <div className="form-group">

                    <label>
                      Description
                    </label>

                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe the job role..."
                      required
                    />

                  </div>


                  <div className="form-row">

                    <div className="form-group">

                      <label>
                        Required Education
                      </label>

                      <input
                        type="text"
                        name="requiredEducation"
                        value={formData.requiredEducation}
                        onChange={handleChange}
                        placeholder="Example: B.E. Computer Engineering"
                      />

                    </div>


                    <div className="form-group">

                      <label>
                        Required Experience
                      </label>

                      <input
                        type="text"
                        name="requiredExperience"
                        value={formData.requiredExperience}
                        onChange={handleChange}
                        placeholder="Example: 2 years"
                      />

                    </div>

                  </div>


                  <div className="form-group">

                    <label>
                      Required Skills
                    </label>

                    <input
                      type="text"
                      name="requiredSkills"
                      value={formData.requiredSkills}
                      onChange={handleChange}
                      placeholder="Java, Spring Boot, MySQL"
                    />

                  </div>


                  <div className="form-group">

                    <label>
                      Required Keywords
                    </label>

                    <input
                      type="text"
                      name="requiredKeywords"
                      value={formData.requiredKeywords}
                      onChange={handleChange}
                      placeholder="REST API, Microservices, Git"
                    />

                  </div>


                  <div className="modal-actions">

                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => setShowModal(false)}
                    >
                      Cancel
                    </button>


                    <button
                      type="submit"
                      className="primary-btn"
                    >
                      Create Job
                    </button>

                  </div>

                </form>

              </div>

            </div>

          )}


          {/* ================= JOB DETAILS MODAL ================= */}

          {selectedJob && !showMatchModal && (

            <div className="modal-overlay">

              <div className="job-modal details-modal">

                <div className="modal-header">

                  <div>

                    <p className="welcome-text">
                      JOB DETAILS 💼
                    </p>

                    <h2>
                      {selectedJob.title}
                    </h2>

                  </div>


                  <button
                    type="button"
                    className="close-btn"
                    onClick={() => setSelectedJob(null)}
                  >
                    ×
                  </button>

                </div>


                <div className="job-details-content">

                  <div className="detail-section">

                    <h3>
                      📄 Job Description
                    </h3>

                    <p>
                      {selectedJob.description}
                    </p>

                  </div>


                  <div className="details-grid">

                    <div className="detail-box">

                      <span>
                        🎓 Required Education
                      </span>

                      <strong>
                        {selectedJob.requiredEducation ||
                          "Not specified"}
                      </strong>

                    </div>


                    <div className="detail-box">

                      <span>
                        💼 Required Experience
                      </span>

                      <strong>
                        {selectedJob.requiredExperience ||
                          "Not specified"}
                      </strong>

                    </div>

                  </div>


                  <div className="detail-section">

                    <h3>
                      🛠️ Required Skills
                    </h3>

                    <div className="job-skills">

                      {selectedJob.requiredSkills
                        ?.split(",")
                        .filter((skill) => skill.trim())
                        .map((skill, index) => (

                          <span key={index}>
                            {skill.trim()}
                          </span>

                        ))}

                    </div>

                  </div>


                  <div className="detail-section">

                    <h3>
                      🔑 Required Keywords
                    </h3>

                    <div className="job-skills">

                      {selectedJob.requiredKeywords
                        ?.split(",")
                        .filter((keyword) => keyword.trim())
                        .map((keyword, index) => (

                          <span key={index}>
                            {keyword.trim()}
                          </span>

                        ))}

                    </div>

                  </div>

                </div>


                <div className="modal-actions">

                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => setSelectedJob(null)}
                  >
                    Close
                  </button>


                  <button
                    type="button"
                    className="primary-btn"
                    onClick={openMatchModal}
                  >
                    🎯 Match Candidates
                  </button>

                </div>

              </div>

            </div>

          )}


          {/* ================= MATCH CANDIDATES MODAL ================= */}

          {showMatchModal && selectedJob && (

            <div className="modal-overlay match-overlay">

              <div className="job-modal match-modal">


                {/* ================= HEADER ================= */}

                <div className="modal-header">

                  <div>

                    <p className="welcome-text">
                      RESUME MATCHING 🎯
                    </p>

                    <h2>
                      Match Candidates
                    </h2>

                    <p>
                      Find the best matching resumes for{" "}
                      <strong>
                        {selectedJob.title}
                      </strong>
                    </p>

                  </div>


                  <button
                    type="button"
                    className="close-btn"
                    onClick={handleCloseMatchModal}
                  >
                    ×
                  </button>

                </div>


                {/* ================= SCROLLABLE CONTENT ================= */}

                <div className="match-modal-content">


                  {/* ================= CANDIDATE LIST ================= */}

                  {!matchResult && (

                    <div className="match-candidate-list">

                      <h3>
                        Available Candidates
                      </h3>


                      {loadingCandidates ? (

                        <div className="empty-state">
                          <p>
                            Loading candidates...
                          </p>
                        </div>

                      ) : candidates.length === 0 ? (

                        <div className="empty-state">
                          <p>
                            No candidates found.
                          </p>
                        </div>

                      ) : (

                        candidates.map((candidate) => (

                          <div
                            className="candidate-match-card"
                            key={candidate.id}
                          >

                            {/* Candidate Information */}

                            <div className="candidate-match-header">

                              <div>

                                <h4>
                                  {candidate.name ||
                                    candidate.fullName ||
                                    "Candidate"}
                                </h4>

                                {candidate.email && (

                                  <p>
                                    {candidate.email}
                                  </p>

                                )}

                              </div>

                            </div>


                            {/* Resumes */}

                            {candidate.resumes &&
                            candidate.resumes.length > 0 ? (

                              <div className="candidate-resumes">

                                <p className="resume-section-label">
                                  Available Resumes
                                </p>


                                {candidate.resumes.map(
                                  (resume) => (

                                   <button
                                    type="button"
                                    key={resume.id}
                                    className={
                                      selectedResume?.id === resume.id
                                        ? "resume-select-card selected-resume"
                                        : "resume-select-card"
                                    }
                                    onClick={() => {
                                      setSelectedResume(resume);
                                      setSelectedCandidate(candidate);
                                    }}
                                  >
                                    <span className="resume-file-icon">
                                      📄
                                    </span>

                                    <span className="resume-file-info">
                                      <strong>
                                        {resume.originalFileName ||
                                          resume.fileName ||
                                          "Resume"}
                                      </strong>

                                      <small>
                                        Resume ID: {resume.id}
                                      </small>
                                    </span>

                                    {selectedResume?.id === resume.id && (
                                      <span className="selected-check">
                                        ✓ Selected
                                      </span>
                                    )}
                                  </button>

                                  )
                                )}

                              </div>

                            ) : (

                              <p className="no-resume-text">
                                No resumes available for this
                                candidate.
                              </p>

                            )}

                          </div>

                        ))

                      )}

                    </div>

                  )}


                  {/* ================= MATCH RESULT ================= */}

                  {matchResult && (

                    <div className="match-result">


                      <div className="match-result-header">

                        <p className="match-result-label">
                          MATCH ANALYSIS
                        </p>

                        <h3>
                          Resume Match Analysis
                        </h3>

                        {selectedResume && (

                          <p>
                            📄{" "}
                            {selectedResume.originalFileName ||
                              selectedResume.fileName ||
                              "Selected Resume"}
                          </p>

                        )}

                      </div>


                      {/* ================= SCORE CARD ================= */}

                      <div className="match-score-card">

                        <div className="score-circle">
                          {matchResult.matchPercentage ??
                            matchResult.score ??
                            0}
                          %
                        </div>


                        <div className="score-info">

                          <h4>
                            Overall Match Score
                          </h4>

                          <p>
                            Resume compatibility with the
                            selected job requirements.
                          </p>

                        </div>

                      </div>


                      {/* ================= ANALYSIS ================= */}

                      <div className="match-analysis-grid">


                        {/* MATCHED SKILLS */}

                        <div className="analysis-card">

                          <h4>
                            ✅ Matched Skills
                          </h4>

                          {matchResult.matchedSkills &&
                          matchResult.matchedSkills.length > 0 ? (

                            <div className="job-skills">

                              {matchResult.matchedSkills.map(
                                (skill, index) => (

                                  <span key={index}>
                                    {skill}
                                  </span>

                                )
                              )}

                            </div>

                          ) : (

                            <p>
                              No matched skills found.
                            </p>

                          )}

                        </div>


                        {/* MISSING SKILLS */}

                        <div className="analysis-card">

                          <h4>
                            ❌ Missing Skills
                          </h4>

                          {matchResult.missingSkills &&
                          matchResult.missingSkills.length > 0 ? (

                            <div className="job-skills">

                              {matchResult.missingSkills.map(
                                (skill, index) => (

                                  <span key={index}>
                                    {skill}
                                  </span>

                                )
                              )}

                            </div>

                          ) : (

                            <p>
                              No important skills missing.
                            </p>

                          )}

                        </div>


                        {/* MATCHED KEYWORDS */}

                        <div className="analysis-card">

                          <h4>
                            🔑 Matched Keywords
                          </h4>

                          {matchResult.matchedKeywords &&
                          matchResult.matchedKeywords.length >
                            0 ? (

                            <div className="job-skills">

                              {matchResult.matchedKeywords.map(
                                (keyword, index) => (

                                  <span key={index}>
                                    {keyword}
                                  </span>

                                )
                              )}

                            </div>

                          ) : (

                            <p>
                              No matched keywords found.
                            </p>

                          )}

                        </div>


                        {/* MISSING KEYWORDS */}

                        <div className="analysis-card">

                          <h4>
                            ⚠️ Missing Keywords
                          </h4>

                          {matchResult.missingKeywords &&
                          matchResult.missingKeywords.length >
                            0 ? (

                            <div className="job-skills">

                              {matchResult.missingKeywords.map(
                                (keyword, index) => (

                                  <span key={index}>
                                    {keyword}
                                  </span>

                                )
                              )}

                            </div>

                          ) : (

                            <p>
                              No important keywords missing.
                            </p>

                          )}

                        </div>

                      </div>

                    </div>

                  )}

                </div>


                {/* ================= FIXED FOOTER ================= */}

                <div className="match-modal-footer">


                  <div className="footer-selected-resume">

                    <span className="footer-label">
                      SELECTED RESUME
                    </span>


                    {selectedResume ? (

                    <div>
                      <strong>
                        📄{" "}
                        {selectedResume.originalFileName ||
                          selectedResume.fileName ||
                          "Selected Resume"}
                      </strong>

                      {selectedCandidate && (
                        <p
                          style={{
                            margin: "4px 0 0",
                            fontSize: "12px",
                            color: "#64748b",
                          }}
                        >
                          Candidate:{" "}
                          {selectedCandidate.fullName ||
                            selectedCandidate.name ||
                            "Candidate"}
                        </p>
                      )}
                    </div>

                  ) : (

                      <span className="no-selection">
                        No resume selected
                      </span>

                    )}

                  </div>


                  <div className="match-action-buttons">


                    {matchResult ? (

                      <button
                        type="button"
                        className="primary-btn"
                        onClick={() => setMatchResult(null)}
                      >
                        ← Select Another Resume
                      </button>

                    ) : (

                      <>

                        <button
                          type="button"
                          className="secondary-btn"
                          onClick={handleCloseMatchModal}
                        >
                          Cancel
                        </button>


                        <button
                          type="button"
                          className="primary-btn"
                          disabled={
                            !selectedResume || matching
                          }
                          onClick={handleCalculateMatch}
                        >

                          {matching
                            ? "Calculating..."
                            : "🎯 Calculate Match"}

                        </button>

                      </>

                    )}

                  </div>

                </div>

              </div>

            </div>

          )}

        </div>

      </div>

    </div>
  );
}

export default Jobs;