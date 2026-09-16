import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { apiFetch } from "../api";

function Rankings() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [minScore, setMinScore] = useState("");
  const [error, setError] = useState("");

  const [shortlistingId, setShortlistingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
  try {

    setError("");

    const response = await apiFetch("/api/jobs");

    if (!response.ok) {
      throw new Error("Failed to load jobs");
    }

    const data = await response.json();

    setJobs(data);

    if (data.length > 0) {

      const firstJobId = data[0].id;

      setSelectedJobId(firstJobId);

      loadRankings(firstJobId, "");

    }

  } catch (error) {

    console.error("Error loading jobs:", error);

    setError(
      "Unable to load jobs. Please check whether the backend is running."
    );

  }
};
const loadRankings = async (
  jobId,
  score = minScore
) => {

  if (!jobId) return;

  try {

    setLoading(true);
    setError("");

    let endpoint =
      `/api/ranking/${jobId}`;

    if (score !== "") {

      endpoint =
        `/api/ranking/${jobId}/filter?minScore=${score}`;

    }

    const response =
      await apiFetch(endpoint);

    if (!response.ok) {

      throw new Error(
        "Failed to load rankings"
      );

    }

    const data =
      await response.json();

    setRankings(data);

  } catch (error) {

    console.error(
      "Error loading rankings:",
      error
    );

    setError(
      "Unable to load ranking data. Please try again."
    );

    setRankings([]);

  } finally {

    setLoading(false);

  }

};

  const handleJobChange = (event) => {
    const jobId = event.target.value;

    setSelectedJobId(jobId);
    setMinScore("");

    loadRankings(jobId, "");
  };

  const applyFilter = () => {
    loadRankings(
      selectedJobId,
      minScore
    );
  };

 const shortlistCandidate = async (resumeId) => {

  if (!selectedJobId || !resumeId) return;

  try {

    setShortlistingId(resumeId);
    setError("");
    setSuccessMessage("");

    const response = await apiFetch(
      `/api/shortlist?jobId=${selectedJobId}&resumeId=${resumeId}`,
      {
        method: "POST",
      }
    );

    if (!response.ok) {

      throw new Error(
        "Failed to shortlist candidate"
      );

    }

    console.log(
      "Shortlist successful!"
    );

    setSuccessMessage(
      "Candidate shortlisted successfully! ⭐"
    );

    setTimeout(() => {

      setSuccessMessage("");

    }, 3000);

  } catch (error) {

    console.error(
      "Error shortlisting candidate:",
      error
    );

    setError(
      "Unable to shortlist candidate. Please try again."
    );

  } finally {

    setShortlistingId(null);

  }

};
  return (
    <div className="dashboard-layout">

      <Sidebar />

      <div className="dashboard-main">

        <Navbar />

        <div className="dashboard-content">

          {/* SUCCESS NOTIFICATION */}

          {successMessage && (
            <div
              style={{
                position: "fixed",
                top: "90px",
                right: "30px",
                zIndex: 9999,
                padding: "16px 24px",
                background: "#dcfce7",
                color: "#166534",
                border: "1px solid #86efac",
                borderRadius: "10px",
                fontWeight: "600",
                boxShadow:
                  "0 10px 30px rgba(0,0,0,0.15)",
              }}
            >
              {successMessage}
            </div>
          )}

          {/* PAGE HEADER */}

          <div className="dashboard-header">

            <div>

              <p className="welcome-text">
                Candidate Matching 🎯
              </p>

              <h1>Rankings</h1>

              <p className="dashboard-subtitle">
                Compare candidates based on their resume match scores.
              </p>

            </div>

          </div>


          {/* JOB SELECTION */}

          <div className="dashboard-panel">

            <div className="ranking-controls">

              <div className="control-group">

                <label>Select Job</label>

                <select
                  value={selectedJobId}
                  onChange={handleJobChange}
                  disabled={jobs.length === 0}
                >

                  {jobs.length === 0 ? (

                    <option value="">
                      No jobs available
                    </option>

                  ) : (

                    jobs.map((job) => (

                      <option
                        key={job.id}
                        value={job.id}
                      >
                        {job.title}
                      </option>

                    ))

                  )}

                </select>

              </div>


              {/* MINIMUM SCORE */}

              <div className="control-group">

                <label>Minimum Score</label>

                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Example: 70"
                  value={minScore}
                  onChange={(e) =>
                    setMinScore(e.target.value)
                  }
                />

              </div>


              <button
                className="primary-btn filter-btn"
                onClick={applyFilter}
                disabled={!selectedJobId}
              >
                Apply Filter
              </button>

            </div>

          </div>


          {/* ERROR MESSAGE */}

          {error && (

            <div className="dashboard-panel">

              <div className="empty-state">
                {error}
              </div>

            </div>

          )}


          {/* RANKINGS */}

          {!error && (

            <div className="dashboard-panel">

              <div className="page-panel-header">

                <div>

                  <h2>
                    Candidate Rankings
                  </h2>

                  <p>
                    Candidates ranked by overall resume match score.
                  </p>

                </div>


                {rankings.length > 0 && (

                  <span className="ranking-count">
                    {rankings.length} Candidates
                  </span>

                )}

              </div>


              {loading ? (

                <div className="empty-state">
                  Loading candidate rankings...
                </div>

              ) : rankings.length === 0 ? (

                <div className="empty-state">

                  {jobs.length === 0
                    ? "Create a job first to view rankings."
                    : "No ranking data available for this job."
                  }

                </div>

              ) : (

                <div className="ranking-list">

                  {rankings.map(
                    (ranking, index) => (

                      <div
                        className="ranking-card"
                        key={
                          ranking.resumeId ||
                          `${ranking.candidateId}-${index}`
                        }
                      >

                        {/* RANK */}

                        <div className="ranking-position">

                          #{index + 1}

                        </div>


                        {/* CANDIDATE */}

                        <div className="ranking-candidate">

                          <div className="candidate-avatar">

                            {ranking.candidateName
                              ? ranking.candidateName
                                  .charAt(0)
                                  .toUpperCase()
                              : "C"}

                          </div>


                          <div>

                            <h3>

                              {ranking.candidateName ||
                                "Unknown Candidate"}

                            </h3>


                            <p>

                              Resume ID:{" "}
                              {ranking.resumeId || "N/A"}

                            </p>

                          </div>

                        </div>


                        {/* SCORE BREAKDOWN */}

                        <div className="score-breakdown">

                          <div>

                            <span>Skills</span>

                            <strong>
                              {ranking.skillScore ?? 0}%
                            </strong>

                          </div>


                          <div>

                            <span>Experience</span>

                            <strong>
                              {ranking.experienceScore ?? 0}%
                            </strong>

                          </div>


                          <div>

                            <span>Education</span>

                            <strong>
                              {ranking.educationScore ?? 0}%
                            </strong>

                          </div>

                        </div>


                        {/* OVERALL SCORE */}

                        <div className="overall-score">

                          <span>
                            Overall Match
                          </span>

                          <strong>
                            {ranking.overallScore ?? 0}%
                          </strong>

                          <button
                            className="shortlist-btn"
                            onClick={() =>
                              shortlistCandidate(
                                ranking.resumeId
                              )
                            }
                            disabled={
                              shortlistingId ===
                              ranking.resumeId
                            }
                          >

                            {shortlistingId ===
                            ranking.resumeId
                              ? "Shortlisting..."
                              : "⭐ Shortlist"}

                          </button>

                        </div>

                      </div>

                    )
                  )}

                </div>

              )}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}

export default Rankings;