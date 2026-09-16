import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <div className="logo-icon">R</div>

        <div>
          <h2>ResumeRanker</h2>
          <span>Recruitment Platform</span>
        </div>
      </div>

      <nav className="sidebar-nav">

        <NavLink to="/dashboard">
            <span>🏠</span>
            Dashboard
        </NavLink>

        <NavLink to="/candidates">
            <span>👥</span>
            Candidates
        </NavLink>

        <NavLink to="/jobs">
            <span>💼</span>
            Jobs
        </NavLink>

        <NavLink to="/rankings">
            <span>🏆</span>
            Rankings
        </NavLink>

        <NavLink to="/analytics">
            <span>📊</span>
            Analytics
        </NavLink>

        <NavLink to="/shortlisted">
            <span>⭐</span>
            Shortlisted
        </NavLink>

        </nav>

      <div className="sidebar-bottom">

       <NavLink
        to="/help"
        className="sidebar-help"
      >
        <span>💡</span>

        <div>
          <strong>Need help?</strong>

          <p>
            Manage your recruitment easily.
          </p>
        </div>
      </NavLink>

      </div>

    </aside>
  );
}

export default Sidebar;