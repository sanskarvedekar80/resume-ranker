import { useState } from "react";
import { useNavigate } from "react-router-dom";

function CandidateRegister() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8080/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            name,
            email,
            password,
            role: "CANDIDATE",
          }),
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Registration failed.");
      }

      alert("Candidate account created successfully!");
      navigate("/login");
    } catch (error) {
      console.error("Candidate registration error:", error);
      setError(error.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">R</div>

        <h1>Resume Ranker</h1>

        <p className="auth-subtitle">
          Create your account and start finding your next opportunity.
        </p>

        <h2>Candidate Registration</h2>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <span onClick={() => navigate("/login")}>Login</span>
        </p>

        <p className="auth-switch">
          Hiring candidates?{" "}
          <span onClick={() => navigate("/register")}>
            Recruiter Registration
          </span>
        </p>
      </div>
    </div>
  );
}

export default CandidateRegister;