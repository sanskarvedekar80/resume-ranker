
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./CandidateLayout.css";

function CandidateLayout() {
  const navigate = useNavigate();
  const candidateName = localStorage.getItem("name") || "Candidate";

  const menuItems = [
  { label: "Dashboard", path: "/candidate-dashboard", icon: "⌂" },
  { label: "Find Jobs", path: "/candidate-dashboard/jobs", icon: "⌕" },
  { label: "My Applications", path: "/candidate-dashboard/applications", icon: "▤" },
  { label: "My Resume", path: "/candidate-dashboard/resume", icon: "▧" },
  { label: "Recommendations", path: "/candidate-dashboard/recommendations", icon: "✧" },
  { label: "Notifications", path: "/candidate-dashboard/notifications", icon: "♧" },
  { label: "Profile", path: "/candidate-dashboard/profile", icon: "○" },
  { label: "Help", path: "/candidate-dashboard/help", icon: "?" },
];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    localStorage.removeItem("email");
    localStorage.removeItem("role");
    navigate("/candidate-login");
  };

  return (
    <div className="candidate-layout">
      <aside className="candidate-sidebar">
        <div className="candidate-brand">
          <div className="candidate-brand-icon">R</div>
          <span>Resume Ranker</span>
        </div>

        <div className="candidate-menu-label">CANDIDATE MENU</div>

        <nav className="candidate-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/candidate-dashboard"}
              className={({ isActive }) =>
                `candidate-nav-link ${isActive ? "active" : ""}`
              }
            >
              <span className="candidate-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="candidate-sidebar-bottom">
          <div className="candidate-user">
            <div className="candidate-avatar">
              {candidateName.charAt(0).toUpperCase()}
            </div>
            <div className="candidate-user-info">
              <strong>{candidateName}</strong>
              <span>Candidate</span>
            </div>
          </div>

          <button className="candidate-logout" onClick={handleLogout}>
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      <main className="candidate-main">
        <header className="candidate-topbar">
          <div>
            <span className="candidate-topbar-label">CANDIDATE PORTAL</span>
            <h2>Welcome, {candidateName}</h2>
          </div>
          <div className="candidate-topbar-avatar">
            {candidateName.charAt(0).toUpperCase()}
          </div>
        </header>

        <section className="candidate-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default CandidateLayout;
