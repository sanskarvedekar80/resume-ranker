import { useState } from "react";
import { useNavigate } from "react-router-dom";

function CandidateLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const form = new URLSearchParams();

      form.append("email", formData.email);
      form.append("password", formData.password);

      const response = await fetch(
        "http://localhost:8080/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: form,
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Invalid email or password");
      }

      const data = await response.json();

      // Make sure only candidates can enter this platform
      if (data.role !== "CANDIDATE") {
        throw new Error(
          "This login is only for candidate accounts."
        );
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("name", data.name);
      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role);

      navigate("/candidate-dashboard");

    } catch (error) {
      console.error(error);
      setError(error.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">R</div>

        <h1>Candidate Login</h1>

        <p className="auth-subtitle">
          Sign in to find jobs and manage your applications.
        </p>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Email</label>

          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Password</label>

          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Signing In..." : "Candidate Login"}
          </button>

        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <span
            onClick={() => navigate("/candidate-register")}
          >
            Create Candidate Account
          </span>
        </p>

        <p className="auth-switch">
          Are you a recruiter?{" "}
          <span onClick={() => navigate("/login")}>
            Recruiter Login
          </span>
        </p>

      </div>
    </div>
  );
}

export default CandidateLogin;