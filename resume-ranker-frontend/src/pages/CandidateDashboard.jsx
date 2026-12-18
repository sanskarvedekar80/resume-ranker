
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api";

function CandidateDashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const email = localStorage.getItem("email");
        const token = localStorage.getItem("token");

        if (!email || !token) {
          navigate("/login");
          return;
        }

        const response = await apiFetch(
          `/api/candidates/dashboard?email=${encodeURIComponent(email)}`
        );

        if (!response.ok) {
          throw new Error(
            `Failed to load dashboard (${response.status})`
          );
        }

        const data = await response.json();
        setDashboardData(data);

      } catch (err) {
        setError(err.message || "Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  const quickLinks = [
    {
      icon: "⌕",
      title: "Find Jobs",
      description: "Explore job opportunities that match your skills and interests.",
      path: "/candidate-dashboard/jobs",
    },
    {
      icon: "▤",
      title: "My Applications",
      description: "View your applications and track their progress.",
      path: "/candidate-dashboard/applications",
    },
    {
      icon: "▧",
      title: "My Resume",
      description: "Upload, preview and manage your professional resume.",
      path: "/candidate-dashboard/resume",
    },
    {
      icon: "✧",
      title: "Recommendations",
      description: "Discover job opportunities suited to your profile.",
      path: "/candidate-dashboard/recommendations",
    },
  ];

  const getResumeStatus = (status) => {
    if (!status || status === "NOT_UPLOADED") {
      return "Not Uploaded";
    }

    return status.replaceAll("_", " ");
  };

  const stats = [
    {
      icon: "⌕",
      title: "Available Jobs",
      value: dashboardData?.availableJobs ?? "—",
    },
    {
      icon: "▤",
      title: "Applications",
      value: dashboardData?.totalApplications ?? "—",
    },
    {
      icon: "✓",
      title: "Shortlisted",
      value: dashboardData?.shortlistedApplications ?? "—",
    },
    {
      icon: "▧",
      title: "Resume Status",
      value: dashboardData
        ? getResumeStatus(dashboardData.resumeStatus)
        : "—",
    },
  ];

  return (
    <div className="candidate-dashboard">

      <div className="candidate-dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome{dashboardData?.candidateName
              ? `, ${dashboardData.candidateName}`
              : ""}! Manage your job search and keep track of your career journey.
          </p>
        </div>
      </div>

      <div className="candidate-welcome-card">
        <div className="candidate-welcome-content">
          <span className="candidate-welcome-label">
            YOUR CAREER JOURNEY
          </span>

          <h2>Your next opportunity starts here!</h2>

          <p>
            Discover opportunities, showcase your skills, and take the next
            step toward your dream career.
          </p>

          <button
            className="candidate-explore-btn"
            onClick={() => navigate("/candidate-dashboard/jobs")}
          >
            Explore Jobs <span>→</span>
          </button>
        </div>

        <div className="candidate-welcome-decoration">✧</div>
      </div>

      <h2 className="candidate-section-title">Your Overview</h2>

      {loading && <p>Loading dashboard statistics...</p>}

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className="candidate-stats-grid">
        {stats.map((stat) => (
          <div className="candidate-stat-card" key={stat.title}>
            <div className="candidate-stat-icon">{stat.icon}</div>
            <div>
              <p>{stat.title}</p>
              <h3>{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="candidate-section-heading">
        <div>
          <h2 className="candidate-section-title">Quick Access</h2>
          <p>Everything you need for your job search, in one place.</p>
        </div>
      </div>

      <div className="candidate-quick-grid">
        {quickLinks.map((item) => (
          <button
            type="button"
            className="candidate-quick-card"
            key={item.title}
            onClick={() => navigate(item.path)}
          >
            <span className="candidate-quick-icon">{item.icon}</span>

            <h3>{item.title}</h3>

            <p>{item.description}</p>

            <span className="candidate-quick-action">
              Open section <span>→</span>
            </span>
          </button>
        ))}
      </div>

    </div>
  );
}

export default CandidateDashboard;
