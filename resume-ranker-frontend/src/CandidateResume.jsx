
import { useEffect, useState } from "react";

function CandidateResume() {
  const [candidateId, setCandidateId] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");
  const email = localStorage.getItem("email");

  const [parsedResume, setParsedResume] = useState(null);
  const [showParsed, setShowParsed] = useState(false);
  const [parsedLoading, setParsedLoading] = useState(false);

  useEffect(() => {
    const fetchCandidate = async () => {
      try {
        const response = await fetch(
          `http://localhost:8080/api/candidates/dashboard?email=${encodeURIComponent(email)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load candidate details.");
        }

        const data = await response.json();
        setCandidateId(data.candidateId);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    if (token && email) {
      fetchCandidate();
    } else {
      setError("Please login again.");
      setLoading(false);
    }
  }, []);

  const fetchResumes = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/resumes/candidate/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load resumes.");
      }

      const data = await response.json();
      setResumes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (candidateId) {
      fetchResumes(candidateId);
    }
  }, [candidateId]);

  // Upload resume
  const handleUpload = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      setError("Please select a PDF or DOCX file.");
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Only PDF and DOCX files are allowed.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `http://localhost:8080/api/resumes/upload?candidateId=${candidateId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Resume upload failed.");
      }

      setMessage("Resume uploaded successfully!");
      setSelectedFile(null);
      e.target.reset();

      await fetchResumes(candidateId);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // Preview resume
  const handlePreview = async (resumeId) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/resumes/${resumeId}/view`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to preview resume.");
      }

      const blob = await response.blob();
      const fileURL = URL.createObjectURL(blob);
      window.open(fileURL, "_blank");

      setTimeout(() => URL.revokeObjectURL(fileURL), 60000);
    } catch (err) {
      setError(err.message);
    }
  };

  // Download resume
  const handleDownload = async (resumeId, fileName) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/resumes/${resumeId}/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to download resume.");
      }

      const blob = await response.blob();
      const fileURL = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = fileURL;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(fileURL);
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete resume
  const handleDelete = async (resumeId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this resume?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://localhost:8080/api/resumes/${resumeId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Unable to delete resume.");
      }

      setMessage("Resume deleted successfully!");
      setError("");

      await fetchResumes(candidateId);
    } catch (err) {
      setError(err.message);
    }
  };

  // Fetch extracted resume details
  const handleViewParsed = async (resumeId) => {
    try {
      setParsedLoading(true);
      setError("");
      setParsedResume(null);
      setShowParsed(true);

      const response = await fetch(
        `http://localhost:8080/api/resumes/${resumeId}/parsed`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to fetch parsed resume details.");
      }

      const data = await response.json();
      setParsedResume(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setParsedLoading(false);
    }
  };

  const formatFileSize = (size) => {
    if (!size) return "0 KB";
    return `${(size / 1024).toFixed(2)} KB`;
  };

  return (
    <div className="candidate-dashboard">

      {/* Dashboard Heading */}
      <div className="candidate-dashboard-heading">
        <div>
          <h1>My Resume</h1>
          <p>Upload and manage your professional resume.</p>
        </div>
      </div>

      {/* Welcome Card */}
      <div className="candidate-welcome-card">
        <div className="candidate-welcome-content">
          <span className="candidate-welcome-label">
            YOUR PROFESSIONAL PROFILE
          </span>

          <h2>Make your first impression count!</h2>

          <p>
            Keep your resume updated to improve your chances
            of finding the right opportunity.
          </p>
        </div>
      </div>

      {/* Upload Resume */}
      <div className="resume-upload-card">
        <div className="resume-upload-heading">
          <div className="resume-upload-icon">📤</div>
          <div>
            <h2>Upload Resume</h2>
            <p>
              Upload your latest resume to improve your job recommendations.
            </p>
          </div>
        </div>

        <form onSubmit={handleUpload}>
          <div className="resume-upload-area">
            <span className="upload-cloud-icon">☁️</span>
            <h3>Select Your Resume</h3>
            <p>Supported formats: PDF and DOCX</p>

            <input
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => {
                setSelectedFile(e.target.files[0] || null);
                setError("");
                setMessage("");
              }}
            />

            {selectedFile && (
              <p className="selected-resume-name">
                Selected: {selectedFile.name}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="resume-upload-button"
            disabled={uploading || !candidateId || !selectedFile}
          >
            {uploading ? "Uploading..." : "Upload Resume"}
          </button>

          {message && (
            <p className="resume-success-message">{message}</p>
          )}

          {error && (
            <p className="resume-error-message">{error}</p>
          )}
        </form>
      </div>

      {/* Error and Success Messages */}
      {error && (
        <p style={{ color: "red", marginTop: "15px" }}>{error}</p>
      )}

      {/* Resume History Heading */}
      <div className="candidate-section-heading">
        <div>
          <h2 className="candidate-section-title">Resume History</h2>
          <p>All resumes uploaded to your account.</p>
        </div>
      </div>

      {/* Resume History Cards */}
      {loading ? (
        <p>Loading resumes...</p>
      ) : resumes.length === 0 ? (
        <div className="candidate-stat-card">
          <h3>No resumes uploaded yet</h3>
          <p>Upload your first resume to get started.</p>
        </div>
      ) : (
        <div className="resume-history-grid">
          {resumes.map((resume) => (
            <div className="resume-history-card" key={resume.id}>

              <div className="resume-card-header">
                <div className="resume-file-icon">📄</div>

                <div className="resume-file-info">
                  <h3>{resume.originalFileName}</h3>
                  <span className="resume-status">{resume.status}</span>
                </div>
              </div>

              <div className="resume-card-details">
                <div>
                  <span>Version</span>
                  <strong>{resume.version}</strong>
                </div>

                <div>
                  <span>File Size</span>
                  <strong>{formatFileSize(resume.fileSize)}</strong>
                </div>

                <div className="resume-upload-date">
                  <span>Uploaded On</span>
                  <strong>
                    {resume.uploadedAt
                      ? new Date(resume.uploadedAt).toLocaleString()
                      : "N/A"}
                  </strong>
                </div>
              </div>

              <div className="resume-card-actions">
                <button
                  className="resume-btn preview-btn"
                  type="button"
                  onClick={() => handlePreview(resume.id)}
                >
                  Preview
                </button>

                <button
                  className="resume-btn download-btn"
                  type="button"
                  onClick={() =>
                    handleDownload(resume.id, resume.originalFileName)
                  }
                >
                  Download
                </button>

                <button
                  className="resume-btn delete-btn"
                  type="button"
                  onClick={() => handleDelete(resume.id)}
                >
                  Delete
                </button>

                <button
                  className="resume-btn extracted-btn"
                  type="button"
                  onClick={() => handleViewParsed(resume.id)}
                >
                  View Extracted Details
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Extracted Resume Details - Below Resume History */}
      {showParsed && (
        <div className="parsed-resume-card">
          <div className="parsed-resume-header">
            <h2>Extracted Resume Details</h2>

            <button
              type="button"
              className="parsed-resume-close"
              onClick={() => {
                setShowParsed(false);
                setParsedResume(null);
              }}
            >
              Close
            </button>
          </div>

          {parsedLoading ? (
            <p>Extracting resume details...</p>
          ) : parsedResume ? (
            <>
              <div className="parsed-resume-section">
                <h3>Personal Information</h3>
                <p><strong>Name:</strong> {parsedResume.name || "Not found"}</p>
                <p><strong>Email:</strong> {parsedResume.email || "Not found"}</p>
                <p><strong>Phone:</strong> {parsedResume.phone || "Not found"}</p>
              </div>

              <div className="parsed-resume-section">
                <h3>Skills</h3>
                <div className="parsed-resume-tags">
                  {parsedResume.skills?.length ? (
                    parsedResume.skills.map((skill, index) => (
                      <span className="parsed-resume-tag" key={index}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="parsed-resume-empty">No skills extracted.</p>
                  )}
                </div>
              </div>

              <div className="parsed-resume-section">
                <h3>Education</h3>
                <p>{parsedResume.education || "Not found"}</p>
              </div>

              <div className="parsed-resume-section">
                <h3>Experience</h3>
                <p>{parsedResume.experience || "Not found"}</p>
              </div>

              <div className="parsed-resume-section">
                <h3>Certifications</h3>
                <div className="parsed-resume-tags">
                  {parsedResume.certifications?.length ? (
                    parsedResume.certifications.map((cert, index) => (
                      <span className="parsed-resume-tag" key={index}>
                        {cert}
                      </span>
                    ))
                  ) : (
                    <p className="parsed-resume-empty">
                      No certifications extracted.
                    </p>
                  )}
                </div>
              </div>

              <div className="parsed-resume-section">
                <h3>Keywords</h3>
                <div className="parsed-resume-tags">
                  {parsedResume.keywords?.length ? (
                    parsedResume.keywords.map((keyword, index) => (
                      <span className="parsed-resume-tag" key={index}>
                        {keyword}
                      </span>
                    ))
                  ) : (
                    <p className="parsed-resume-empty">No keywords extracted.</p>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </div>
      )}

    </div>
  );
}

export default CandidateResume;
