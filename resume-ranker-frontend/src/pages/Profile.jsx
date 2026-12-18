import { useEffect, useState } from "react";
import { apiFetch } from "../api";

function Profile() {

  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {

    const email = localStorage.getItem("email");

    if (!email) {
      setError("User email not found. Please login again.");
      return;
    }

    const loadProfile = async () => {

      try {

        const response = await apiFetch(
          `/api/auth/profile?email=${encodeURIComponent(email)}`
        );

        if (!response.ok) {
          throw new Error("Failed to load profile");
        }

        const data = await response.json();

        setProfile(data);

      } catch (error) {

        console.error(error);
        setError("Unable to load profile.");

      }

    };

    loadProfile();

  }, []);

  if (error) {
    return (
      <div className="page-container">
        <h2>Profile</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="page-container">
        <h2>Profile</h2>
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="page-container">

      <h2>My Profile</h2>

      <div className="profile-card">

        <div className="profile-avatar">
          {profile.name?.charAt(0).toUpperCase()}
        </div>

        <div className="profile-details">

          <h3>{profile.name}</h3>

          <p>
            <strong>Email:</strong> {profile.email}
          </p>

          <p>
            <strong>Role:</strong> {profile.role}
          </p>

        </div>

      </div>

    </div>
  );
}

export default Profile;