import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import { apiFetch } from "../api";


function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [rankings, setRankings] = useState([]);
  const [shortlisted, setShortlisted] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {

      const candidatesResponse = await apiFetch("/api/candidates");

          if (!candidatesResponse.ok) {
            throw new Error("Failed to load candidates");
          }

          const candidatesData = await candidatesResponse.json();

          setCandidates(candidatesData);
      // Get all jobs
      const jobsResponse = await apiFetch("/api/jobs");
      if (!jobsResponse.ok) {
        throw new Error("Failed to load jobs");
}
      const jobsData = await jobsResponse.json();

      setJobs(jobsData);

      // If no jobs exist, stop here
      if (!jobsData || jobsData.length === 0) {
        setLoading(false);
        return;
      }

      const allRankings = [];
      const allShortlisted = [];

      // Load ranking and shortlist data for every job
      for (const job of jobsData) {
        try {
          const rankingResponse = await apiFetch(`/api/ranking/${job.id}`);

          if (rankingResponse.ok) {
            const rankingData = await rankingResponse.json();

            allRankings.push(...rankingData);
          }

          const shortlistResponse = await apiFetch(`/api/shortlist/${job.id}`);

          if (shortlistResponse.ok) {
            const shortlistData = await shortlistResponse.json();

            allShortlisted.push(...shortlistData);
          }
        } catch (error) {
          console.error("Error loading job data:", error);
        }
      }

      setRankings(allRankings);
      setShortlisted(allShortlisted);

    } catch (error) {
      console.error("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate average match score
  const averageMatch =
    rankings.length > 0
      ? (
          rankings.reduce(
            (total, ranking) => total + ranking.overallScore,
            0
          ) / rankings.length
        ).toFixed(0)
      : 0;

  return (
    <div className="dashboard-layout">

      <Sidebar />

      <div className="dashboard-main">

        <Navbar />

        <div className="dashboard-content">

          <div className="dashboard-header">

            <div>
              <p className="welcome-text">
                Welcome back 👋
              </p>

              <h1>Recruiter Dashboard</h1>

              <p className="dashboard-subtitle">
                Manage candidates, jobs, and resume rankings from one place.
              </p>
            </div>


          </div>

          {/* Statistics */}

          <div className="stats-grid">

            <StatCard
              title="Total Candidates"
              value={loading ? "..." : candidates.length}
              description="Total registered candidates"
            />

            <StatCard
              title="Active Jobs"
              value={loading ? "..." : jobs.length}
              description="Currently open positions"
            />

            <StatCard
              title="Shortlisted"
              value={loading ? "..." : shortlisted.length}
              description="Top matched candidates"
            />

            <StatCard
              title="Average Match"
              value={loading ? "..." : `${averageMatch}%`}
              description="Across all candidates"
            />

          </div>

          <div className="dashboard-grid">

            {/* Recent Candidates */}

            <div className="dashboard-panel">

              <h2>Recent Candidates</h2>

              {loading ? (

                <div className="empty-state">
                  <p>Loading candidates...</p>
                </div>

             ) : candidates.length === 0 ? (

                <div className="empty-state">
                  <p>No candidates available yet.</p>
                </div>

              ) : (

                <div className="candidate-list">

                  {candidates.slice(0, 5).map(
                    (candidate) => (

                    <div
                      className="candidate-item"
                      key={candidate.id}
                      onClick={() => navigate(`/candidates/${candidate.id}`)}
                      style={{ cursor: "pointer" }}
                    >

                            <div className="candidate-avatar">
                              {candidate.fullName
                                ? candidate.fullName
                                    .charAt(0)
                                    .toUpperCase()
                                : candidate.email
                                    ?.charAt(0)
                                    .toUpperCase() || "C"}
                            </div>

                            <div className="candidate-details">

                              <strong>
                                {candidate.fullName ||
                                  candidate.email
                                    ?.split("@")[0] ||
                                  "Unknown Candidate"}
                              </strong>

                              <span>
                                {candidate.email || "No email available"}
                              </span>

                            </div>

                          </div>

                    )
                  )}

                </div>

              )}

            </div>

            {/* Quick Actions */}

            <div className="dashboard-panel">

              <h2>Quick Actions</h2>

              <div className="quick-actions">

                  <button
                    onClick={() => navigate("/candidates")}
                  >
                    📄 View Candidates
                  </button>

                  <button
                    onClick={() => navigate("/jobs")}
                  >
                    💼 Manage Jobs
                  </button>

                  <button
                    onClick={() => navigate("/rankings")}
                  >
                    🎯 Rank Candidates
                  </button>

                  <button
                    onClick={() => navigate("/shortlisted")}
                  >
                    ⭐ Shortlisted Candidates
                  </button>

                </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;