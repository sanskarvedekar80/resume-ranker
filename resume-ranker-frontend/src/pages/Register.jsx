import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Register() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("RECRUITER");

  const navigate = useNavigate();

  const handleRegister = async (e) => {

    e.preventDefault();

    try {

      const response = await fetch(
        "http://localhost:8080/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            name: name,
            email: email,
            password: password,
            role: role,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Registration failed");
      }

      alert("Registration successful! Please login.");

      navigate("/login");

    } catch (error) {

      console.error("Registration error:", error);

      alert(
        "Registration failed. Please check your details."
      );
    }
  };

  return (

    <div className="auth-page">

      <div className="auth-card">

        <h1>Resume Ranker</h1>

        <h2>Create Account</h2>

        <form onSubmit={handleRegister}>

          <label>Name</label>

          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            required
          />


          <label>Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
          />


          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
          />


          <label>Role</label>

          <select
            value={role}
            onChange={(e) =>
              setRole(e.target.value)
            }
          >
            <option value="RECRUITER">
              Recruiter
            </option>

            <option value="ADMIN">
              Admin
            </option>

          </select>


          <button
            type="submit"
            className="primary-btn"
          >
            Register
          </button>

        </form>


        <p>

          Already have an account?{" "}

          <span
            onClick={() => navigate("/login")}
            style={{
              cursor: "pointer",
              color: "#4f46e5",
              fontWeight: "600"
            }}
          >
            Login
          </span>

        </p>

      </div>

    </div>
  );
}

export default Register;