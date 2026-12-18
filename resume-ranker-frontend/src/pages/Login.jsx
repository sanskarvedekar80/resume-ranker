
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("RECRUITER");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8080/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            email,
            password,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Invalid email or password.");
      }

      const data = await response.json();

      if (data.role !== role) {
        throw new Error(
          `This account is not registered as a ${role.toLowerCase()}. Please select the correct login option.`
        );
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("name", data.name);
      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role);

      if (data.role === "RECRUITER") {
        navigate("/dashboard");
      } else if (data.role === "CANDIDATE") {
        navigate("/candidate-dashboard");
      }

    } catch (error) {
      console.error("Login error:", error);
      setError(error.message || "Login failed.");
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
          Welcome back! Sign in to continue.
        </p>

        <div className="login-role-selector">
          <button
            type="button"
            className={role === "RECRUITER" ? "selected" : ""}
           onClick={() => {
            setRole("RECRUITER");
            setEmail("");
            setPassword("");
            setError("");
          }}
          >
            Recruiter
          </button>

          <button
            type="button"
            className={role === "CANDIDATE" ? "selected" : ""}
            onClick={() => {
            setRole("CANDIDATE");
            setEmail("");
            setPassword("");
            setError("");
          }}
          >
            Candidate
          </button>
        </div>

        <h2>
          {role === "RECRUITER" ? "Recruiter Login" : "Candidate Login"}
        </h2>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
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
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
          >
            {loading
              ? "Signing in..."
              : `Login as ${role === "RECRUITER" ? "Recruiter" : "Candidate"}`}
          </button>
        </form>

        <p className="auth-switch">
        Don't have an account?{" "}
        <span onClick={() => navigate("/register")}>
          Register as Recruiter
        </span>
      </p>

      <p className="auth-switch">
        Looking for a candidate account?{" "}
        <span onClick={() => navigate("/candidate-register")}>
          Register as Candidate
        </span>
      </p>

      </div>
    </div>
  );
}

export default Login;
