import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import { apiFetch } from "../api";

function Analytics() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [rankings, setRankings] = useState([]);
  const [shortlisted, setShortlisted] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

const loadAnalytics = async () => {

  try {

    setLoading(true);

    const jobsResponse = await apiFetch(
          "/api/jobs"
        );

        if (!jobsResponse.ok) {
          throw new Error("Failed to load jobs");
        }

        const jobsData = await jobsResponse.json();

    setJobs(jobsData);

    if (jobsData.length > 0) {

      const firstJobId = jobsData[0].id;

      setSelectedJobId(firstJobId);

      await loadJobAnalytics(firstJobId);

    } else {

      setRankings([]);
      setShortlisted([]);

    }

  } catch (error) {

    console.error(
      "Analytics error:",
      error
    );

  } finally {

    setLoading(false);

  }

};

const loadJobAnalytics = async (jobId) => {

  if (!jobId) return;

  try {

    setLoading(true);

    const rankingResponse = await apiFetch(
          `/api/ranking/${jobId}`
        );

        const shortlistResponse = await apiFetch(
          `/api/shortlist/${jobId}`
        );

    const rankingData = rankingResponse.ok
      ? await rankingResponse.json()
      : [];

    const shortlistData = shortlistResponse.ok
      ? await shortlistResponse.json()
      : [];

    setRankings(rankingData);

    setShortlisted(shortlistData);

  } catch (error) {

    console.error(
      "Job analytics error:",
      error
    );

    setRankings([]);

    setShortlisted([]);

  } finally {

    setLoading(false);

  }

};
const handleJobChange = (event) => {

  const jobId = event.target.value;

  setSelectedJobId(jobId);

  loadJobAnalytics(jobId);

};


  // Average match score
  const averageMatch =
    rankings.length > 0
      ? (
          rankings.reduce(
            (total, item) =>
              total + (item.overallScore || 0),
            0
          ) / rankings.length
        ).toFixed(1)
      : "0.0";

  // Best score
  const bestMatch =
    rankings.length > 0
      ? Math.max(
          ...rankings.map(
            (item) => item.overallScore || 0
          )
        )
      : 0;

  // Top 5 candidates
  const topCandidates = [...rankings]
    .sort(
      (a, b) =>
        (b.overallScore || 0) -
        (a.overallScore || 0)
    )
    .slice(0, 5);

  // Get performance label
  const getPerformanceLabel = (score) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Strong Match";
    if (score >= 40) return "Moderate";
    return "Needs Improvement";
  };

  return (
    <div className="dashboard-layout">

      <Sidebar />

      <div className="dashboard-main">

        <Navbar />

        <div className="dashboard-content">

          {/* Page Header */}

          <div className="dashboard-header">

            <div>

              <p className="welcome-text">
                Recruitment Performance
              </p>

              <h1>Analytics</h1>

              <p className="dashboard-subtitle">
                Monitor recruitment activity, candidate matching,
                and shortlist performance.
              </p>

            </div>

          </div>

          <div className="dashboard-panel">

              <div className="shortlist-controls">

                <div className="control-group">

                  <label>
                    Select Job
                  </label>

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

              </div>

            </div>


          {/* Statistics */}

          <div className="stats-grid">

            <StatCard
              title="Total Jobs"
              value={loading ? "..." : jobs.length}
              description="Active job opportunities"
            />

            <StatCard
              title="Candidates Ranked"
              value={loading ? "..." : rankings.length}
              description="Total candidate matches"
            />

            <StatCard
              title="Shortlisted"
              value={loading ? "..." : shortlisted.length}
              description="Candidates selected"
            />

            <StatCard
              title="Average Match"
              value={
                loading
                  ? "..."
                  : `${averageMatch}%`
              }
              description="Overall matching performance"
            />

          </div>


          {/* Performance Overview */}

          <div className="analytics-overview-grid">

            <div className="dashboard-panel analytics-summary-card">

              <div className="analytics-summary-header">

                <div>

                  <p className="section-label">
                    PERFORMANCE OVERVIEW
                  </p>

                  <h2>Matching Insights</h2>

                  <p>
                    Overview of candidate matching performance.
                  </p>

                </div>

              </div>


              <div className="analytics-metrics">

                <div className="analytics-metric">

                  <span>
                    Best Match Score
                  </span>

                  <strong>
                    {loading
                      ? "..."
                      : `${bestMatch}%`}
                  </strong>

                </div>


                <div className="analytics-metric">

                  <span>
                    Average Match
                  </span>

                  <strong>
                    {loading
                      ? "..."
                      : `${averageMatch}%`}
                  </strong>

                </div>


                <div className="analytics-metric">

                  <span>
                    Shortlisted Candidates
                  </span>

                  <strong>
                    {loading
                      ? "..."
                      : shortlisted.length}
                  </strong>

                </div>

              </div>

            </div>


            {/* Recruitment Summary */}

            <div className="dashboard-panel analytics-summary-card">

              <div>

                <p className="section-label">
                  RECRUITMENT SUMMARY
                </p>

                <h2>Quick Overview</h2>

              </div>


              <div className="recruitment-summary-list">

                <div>

                  <span>Total Jobs</span>

                  <strong>
                    {loading
                      ? "..."
                      : jobs.length}
                  </strong>

                </div>


                <div>

                  <span>Ranking Records</span>

                  <strong>
                    {loading
                      ? "..."
                      : rankings.length}
                  </strong>

                </div>


                <div>

                  <span>Shortlisted</span>

                  <strong>
                    {loading
                      ? "..."
                      : shortlisted.length}
                  </strong>

                </div>

              </div>

            </div>

          </div>


          {/* Top Candidates */}

          <div className="dashboard-panel">

            <div className="page-panel-header">

              <div>

                <p className="section-label">
                  TOP PERFORMERS
                </p>

                <h2>Top Candidates</h2>

                <p>
                  Candidates with the highest overall match scores.
                </p>

              </div>

              {!loading && topCandidates.length > 0 && (

                <div className="top-candidates-count">

                  Top {topCandidates.length}

                </div>

              )}

            </div>


            {loading ? (

              <div className="empty-state">

                <p>
                  Loading analytics...
                </p>

              </div>

            ) : topCandidates.length === 0 ? (

              <div className="empty-state">

                <p>
                  No ranking data available yet.
                </p>

              </div>

            ) : (

              <div className="analytics-list">

                {topCandidates.map(
                  (candidate, index) => (

                    <div
                      className="analytics-candidate"
                      key={`${candidate.resumeId}-${index}`}
                    >

                      {/* Rank */}

                      <div
                        className={`analytics-rank rank-${
                          index + 1
                        }`}
                      >

                        #{index + 1}

                      </div>


                      {/* Candidate Avatar */}

                      <div className="candidate-avatar">

                        {candidate.candidateName
                          ? candidate.candidateName
                              .charAt(0)
                              .toUpperCase()
                          : "C"}

                      </div>


                      {/* Candidate Information */}

                      <div className="analytics-candidate-info">

                        <strong>

                          {candidate.candidateName ||
                            "Unknown Candidate"}

                        </strong>

                        <span>

                          Resume ID: #
                          {candidate.resumeId}

                        </span>

                      </div>


                      {/* Performance */}

                      <div className="analytics-performance">

                        <span>
                          Performance
                        </span>

                        <p>

                          {getPerformanceLabel(
                            candidate.overallScore || 0
                          )}

                        </p>

                      </div>


                      {/* Score */}

                      <div className="analytics-score">

                        <span>
                          Match Score
                        </span>

                        <strong>

                          {candidate.overallScore || 0}%

                        </strong>

                      </div>

                    </div>

                  )
                )}

              </div>

            )}

          </div>

        </div>

      </div>

    </div>
  );
}

export default Analytics;