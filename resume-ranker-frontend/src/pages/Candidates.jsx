import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { apiFetch } from "../api";

const emptyCandidateForm = {
  fullName: "",
  email: "",
  phone: "",
  location: "",
};

function Candidates() {
  // ==============================
  // STATES
  // ==============================

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const [candidateResumes, setCandidateResumes] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Parsed Resume States

  const [showParsedResumeModal, setShowParsedResumeModal] =
    useState(false);

  const [parsedResume, setParsedResume] = useState(null);

  const [loadingParsedResume, setLoadingParsedResume] =
    useState(false);

  // Undo Delete States

  const [pendingDeletedResume, setPendingDeletedResume] =
    useState(null);

  const [undoTimeLeft, setUndoTimeLeft] = useState(0);

  // Add Candidate

  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    ...emptyCandidateForm,
  });

  // Edit Candidate

  const [showEditModal, setShowEditModal] = useState(false);

  const [editFormData, setEditFormData] = useState({
    ...emptyCandidateForm,
  });

  // ==============================
  // LOAD ALL CANDIDATES
  // ==============================

  const loadCandidates = async () => {
    try {
      setLoading(true);

      const response = await apiFetch("/api/candidates");

      if (!response.ok) {
        throw new Error("Failed to load candidates");
      }

      const data = await response.json();

      setCandidates(data);
    } catch (error) {
      console.error("Error loading candidates:", error);

      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // LOAD PARSED RESUME
  // ==============================

  const viewParsedResume = async (resumeId) => {
    try {
      setLoadingParsedResume(true);
      setParsedResume(null);
      setShowParsedResumeModal(true);

      const response = await apiFetch(
        `/api/resumes/${resumeId}/parsed`
      );

      if (!response.ok) {
        const errorMessage = await response.text();

        throw new Error(
          errorMessage || "Failed to load parsed resume"
        );
      }

      const data = await response.json();

      setParsedResume(data);
    } catch (error) {
      console.error(
        "Error loading parsed resume:",
        error
      );

      alert(
        error.message ||
          "Unable to load parsed resume details."
      );

      setShowParsedResumeModal(false);
    } finally {
      setLoadingParsedResume(false);
    }
  };

  // ==============================
  // LOAD CANDIDATE RESUMES
  // ==============================

  const loadCandidateResumes = async (candidateId) => {
    try {
      setLoadingResumes(true);
      setCandidateResumes([]);

      const response = await apiFetch(
        `/api/resumes/candidate/${candidateId}`
      );

      if (!response.ok) {
        throw new Error("Failed to load candidate resumes");
      }

      const data = await response.json();

      setCandidateResumes(data);
    } catch (error) {
      console.error("Error loading resumes:", error);

      setCandidateResumes([]);
    } finally {
      setLoadingResumes(false);
    }
  };

  // ==============================
  // OPEN CANDIDATE PROFILE
  // ==============================

  const openCandidate = async (candidate) => {
    setSelectedCandidate(candidate);
    setSelectedFile(null);

    await loadCandidateResumes(candidate.id);
  };

  // ==============================
  // CLOSE CANDIDATE PROFILE
  // ==============================

  const closeCandidate = () => {
    setSelectedCandidate(null);
    setSelectedFile(null);
    setCandidateResumes([]);
    setShowEditModal(false);
  };

  // ==============================
  // ADD FORM CHANGE
  // ==============================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // ==============================
  // ADD CANDIDATE
  // ==============================

  const handleAddCandidate = async (event) => {
    event.preventDefault();

    try {
      const response = await apiFetch(
        "/api/candidates",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create candidate");
      }

      setShowAddModal(false);
      setFormData(emptyCandidateForm);

      await loadCandidates();

      alert("Candidate added successfully!");
    } catch (error) {
      console.error(
        "Error creating candidate:",
        error
      );

      alert("Failed to add candidate.");
    }
  };

  // ==============================
  // OPEN EDIT MODAL
  // ==============================

  const openEditCandidate = () => {
    if (!selectedCandidate) {
      return;
    }

    setEditFormData({
      fullName:
        selectedCandidate.fullName || "",

      email:
        selectedCandidate.email || "",

      phone:
        selectedCandidate.phone || "",

      location:
        selectedCandidate.location || "",
    });

    setShowEditModal(true);
  };

  // ==============================
  // EDIT FORM CHANGE
  // ==============================

  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // ==============================
  // UPDATE CANDIDATE
  // ==============================

  const handleUpdateCandidate = async (event) => {
    event.preventDefault();

    if (!selectedCandidate) {
      return;
    }

    try {
      const response = await apiFetch(
        `/api/candidates/${selectedCandidate.id}`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(editFormData),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to update candidate"
        );
      }

      const updatedCandidate =
        await response.json();

      setSelectedCandidate(updatedCandidate);

      setCandidates((previousCandidates) =>
        previousCandidates.map((candidate) =>
          candidate.id === updatedCandidate.id
            ? updatedCandidate
            : candidate
        )
      );

      setShowEditModal(false);

      alert("Candidate updated successfully!");
    } catch (error) {
      console.error(
        "Error updating candidate:",
        error
      );

      alert("Failed to update candidate.");
    }
  };

  // ==============================
  // DELETE CANDIDATE
  // ==============================

  const handleDeleteCandidate = async () => {
    if (!selectedCandidate) {
      return;
    }

    const candidateName =
      selectedCandidate.fullName ||
      "this candidate";

    const confirmed = window.confirm(
      `Are you sure you want to delete ${candidateName}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await apiFetch(
        `/api/candidates/${selectedCandidate.id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to delete candidate"
        );
      }

      setCandidates((previousCandidates) =>
        previousCandidates.filter(
          (candidate) =>
            candidate.id !== selectedCandidate.id
        )
      );

      closeCandidate();

      alert("Candidate deleted successfully!");
    } catch (error) {
      console.error(
        "Error deleting candidate:",
        error
      );

      alert("Failed to delete candidate.");
    }
  };

  // ==============================
  // UPLOAD RESUME
  // ==============================

  const uploadResume = async () => {
    if (!selectedFile) {
      alert("Please select a resume file.");
      return;
    }

    if (!selectedCandidate) {
      alert("No candidate selected.");
      return;
    }

    try {
      setUploading(true);

      const uploadFormData =
        new FormData();

      uploadFormData.append(
        "candidateId",
        selectedCandidate.id
      );

      uploadFormData.append(
        "file",
        selectedFile
      );

      const response = await apiFetch(
        "/api/resumes/upload",
        {
          method: "POST",
          body: uploadFormData,
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to upload resume"
        );
      }

      setSelectedFile(null);

      await loadCandidateResumes(
        selectedCandidate.id
      );

      alert("Resume uploaded successfully!");
    } catch (error) {
      console.error(
        "Error uploading resume:",
        error
      );

      alert("Failed to upload resume.");
    } finally {
      setUploading(false);
    }
  };

  // ==============================
  // PREVIEW SELECTED FILE
  // ==============================

  const previewSelectedFile = () => {
    if (!selectedFile) {
      return;
    }

    const fileURL =
      URL.createObjectURL(selectedFile);

    window.open(
      fileURL,
      "_blank"
    );

    setTimeout(() => {
      URL.revokeObjectURL(fileURL);
    }, 5000);
  };

  // ==============================
  // VIEW UPLOADED RESUME
  // ==============================

  const viewResume = async (resumeId) => {
    try {
      const response = await apiFetch(
        `/api/resumes/${resumeId}/view`
      );

      if (!response.ok) {
        throw new Error(
          "Failed to open resume"
        );
      }

      const blob =
        await response.blob();

      const fileURL =
        window.URL.createObjectURL(blob);

      window.open(
        fileURL,
        "_blank"
      );

      setTimeout(() => {
        window.URL.revokeObjectURL(
          fileURL
        );
      }, 5000);
    } catch (error) {
      console.error(
        "Error viewing resume:",
        error
      );

      alert(
        "Unable to open resume."
      );
    }
  };

  // ==============================
  // DOWNLOAD RESUME
  // ==============================

  const downloadResume = async (
    resumeId,
    fileName
  ) => {
    try {
      const response = await apiFetch(
        `/api/resumes/${resumeId}/download`
      );

      if (!response.ok) {
        throw new Error(
          "Failed to download resume"
        );
      }

      const blob =
        await response.blob();

      const fileURL =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = fileURL;

      link.download =
        fileName || "resume.pdf";

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      window.URL.revokeObjectURL(
        fileURL
      );
    } catch (error) {
      console.error(
        "Error downloading resume:",
        error
      );

      alert(
        "Unable to download resume."
      );
    }
  };

  // ==============================
  // DELETE RESUME WITH UNDO
  // ==============================

  const handleDeleteResume = (resume) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resume.originalFileName}"?`
    );

    if (!confirmed) {
      return;
    }

    setCandidateResumes(
      (previousResumes) =>
        previousResumes.filter(
          (item) =>
            item.id !== resume.id
        )
    );

    setPendingDeletedResume(resume);

    setUndoTimeLeft(120);
  };

  // ==============================
  // PERMANENT DELETE RESUME
  // ==============================

  const permanentlyDeleteResume =
    async (resume) => {
      try {
        const response = await apiFetch(
          `/api/resumes/${resume.id}`,
          {
            method: "DELETE",
          }
        );

        if (!response.ok) {
          throw new Error(
            "Failed to permanently delete resume"
          );
        }

        setPendingDeletedResume(null);
        setUndoTimeLeft(0);
      } catch (error) {
        console.error(
          "Error permanently deleting resume:",
          error
        );

        alert(
          "Failed to permanently delete resume."
        );

        setCandidateResumes(
          (previousResumes) => [
            ...previousResumes,
            resume,
          ]
        );

        setPendingDeletedResume(null);
        setUndoTimeLeft(0);
      }
    };

  // ==============================
  // UNDO DELETE RESUME
  // ==============================

  const handleUndoDeleteResume = () => {
    if (!pendingDeletedResume) {
      return;
    }

    setCandidateResumes(
      (previousResumes) => [
        pendingDeletedResume,
        ...previousResumes,
      ]
    );

    setPendingDeletedResume(null);

    setUndoTimeLeft(0);
  };

  // ==============================
  // UNDO DELETE TIMER
  // ==============================

  useEffect(() => {
    if (
      !pendingDeletedResume ||
      undoTimeLeft <= 0
    ) {
      return;
    }

    const timer = setInterval(() => {
      setUndoTimeLeft(
        (previousTime) => {
          if (previousTime <= 1) {
            return 0;
          }

          return previousTime - 1;
        }
      );
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [
    pendingDeletedResume,
    undoTimeLeft,
  ]);

  // ==============================
  // CHECK UNDO TIME EXPIRY
  // ==============================

  useEffect(() => {
    if (
      pendingDeletedResume &&
      undoTimeLeft === 0
    ) {
      permanentlyDeleteResume(
        pendingDeletedResume
      );
    }
  }, [
    undoTimeLeft,
    pendingDeletedResume,
  ]);

  // ==============================
  // LOAD DATA
  // ==============================

  useEffect(() => {
    loadCandidates();
  }, []);

  // ==============================
  // UI
  // ==============================

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">

          {/* HEADER */}

          <div className="dashboard-header">
            <div>
              <p className="welcome-text">
                Candidate Management 👥
              </p>

              <h1>Candidates</h1>

              <p className="dashboard-subtitle">
                View and manage all candidates
                and their resumes.
              </p>
            </div>

            <button
              className="primary-btn"
              type="button"
              onClick={() =>
                setShowAddModal(true)
              }
            >
              + Add Candidate
            </button>
          </div>

          {/* CANDIDATE TABLE */}

          <div className="dashboard-panel">

            <div className="page-panel-header">
              <div>
                <h2>All Candidates</h2>

                <p>
                  {candidates.length} candidate
                  {candidates.length !== 1
                    ? "s"
                    : ""}{" "}
                  available
                </p>
              </div>
            </div>

            {loading ? (
              <div className="empty-state">
                <p>
                  Loading candidates...
                </p>
              </div>
            ) : candidates.length === 0 ? (
              <div className="empty-state">
                <p>
                  No candidates available yet.
                </p>
              </div>
            ) : (
              <div className="candidates-table-wrapper">

                <table className="candidates-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {candidates.map(
                      (candidate) => (
                        <tr
                          key={candidate.id}
                        >
                          <td>
                            <div className="candidate-cell">

                              <div className="candidate-avatar">
                                {candidate.fullName
                                  ? candidate.fullName
                                      .charAt(0)
                                      .toUpperCase()
                                  : candidate.email
                                      ?.charAt(0)
                                      .toUpperCase() ||
                                    "C"}
                              </div>

                              <div>
                                <strong>
                                  {candidate.fullName ||
                                    candidate.email
                                      ?.split("@")[0] ||
                                    "Unknown Candidate"}
                                </strong>

                                <p>
                                  Candidate ID:{" "}
                                  {candidate.id}
                                </p>
                              </div>

                            </div>
                          </td>

                          <td>
                            {candidate.email || "-"}
                          </td>

                          <td>
                            {candidate.phone || "-"}
                          </td>

                          <td>
                            <button
                              className="action-btn"
                              type="button"
                              onClick={() =>
                                openCandidate(
                                  candidate
                                )
                              }
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>

              </div>
            )}
          </div>

          {/* ADD CANDIDATE MODAL */}

          {showAddModal && (
            <div className="modal-overlay">

              <div className="job-modal">

                <div className="modal-header">
                  <div>
                    <h2>
                      Add New Candidate
                    </h2>

                    <p>
                      Create a new candidate
                      profile.
                    </p>
                  </div>

                  <button
                    className="close-btn"
                    type="button"
                    onClick={() =>
                      setShowAddModal(false)
                    }
                  >
                    ×
                  </button>
                </div>

                <form
                  onSubmit={
                    handleAddCandidate
                  }
                >

                  <div className="form-group">
                    <label>
                      Full Name
                    </label>

                    <input
                      type="text"
                      name="fullName"
                      value={
                        formData.fullName
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Example: Rahul Sharma"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      Email
                    </label>

                    <input
                      type="email"
                      name="email"
                      value={
                        formData.email
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Example: rahul@example.com"
                      required
                    />
                  </div>

                  <div className="form-row">

                    <div className="form-group">
                      <label>
                        Phone
                      </label>

                      <input
                        type="text"
                        name="phone"
                        value={
                          formData.phone
                        }
                        onChange={
                          handleChange
                        }
                        placeholder="Example: 9876543210"
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        Location
                      </label>

                      <input
                        type="text"
                        name="location"
                        value={
                          formData.location
                        }
                        onChange={
                          handleChange
                        }
                        placeholder="Example: Nagpur"
                      />
                    </div>

                  </div>

                  <div className="modal-actions">

                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() =>
                        setShowAddModal(false)
                      }
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="primary-btn"
                    >
                      Add Candidate
                    </button>

                  </div>

                </form>

              </div>

            </div>
          )}

          {/* CANDIDATE PROFILE */}

          {selectedCandidate && (
            <div className="modal-overlay">

              <div className="candidate-profile-modal">

                <div className="candidate-profile-header">

                  <div className="candidate-profile-title">

                    <div className="profile-avatar">
                      {selectedCandidate.fullName
                        ? selectedCandidate.fullName
                            .charAt(0)
                            .toUpperCase()
                        : selectedCandidate.email
                            ?.charAt(0)
                            .toUpperCase() ||
                          "C"}
                    </div>

                    <div>
                      <h2>
                        {selectedCandidate.fullName ||
                          selectedCandidate.email
                            ?.split("@")[0] ||
                          "Candidate"}
                      </h2>

                      <p>
                        Candidate Profile • ID #
                        {selectedCandidate.id}
                      </p>
                    </div>

                  </div>

                  <div className="profile-header-actions">

                    <button
                      className="edit-candidate-btn"
                      type="button"
                      onClick={
                        openEditCandidate
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="delete-candidate-btn"
                      type="button"
                      onClick={
                        handleDeleteCandidate
                      }
                    >
                      Delete
                    </button>

                    <button
                      className="profile-close-btn"
                      type="button"
                      onClick={
                        closeCandidate
                      }
                    >
                      ×
                    </button>

                  </div>

                </div>

                <div className="candidate-profile-body">

                  {/* PERSONAL INFORMATION */}

                  <div className="profile-section">

                    <div className="profile-section-header">
                      <div>
                        <span className="profile-section-label">
                          PERSONAL INFORMATION
                        </span>

                        <h3>
                          Contact Information
                        </h3>

                        <p>
                          Candidate contact and
                          location details
                        </p>
                      </div>
                    </div>

                    <div className="profile-contact-grid">

                      <div className="profile-info-card">

                        <div className="profile-info-icon">
                          ✉
                        </div>

                        <div>
                          <span>
                            Email Address
                          </span>

                          <strong>
                            {selectedCandidate.email ||
                              "Not available"}
                          </strong>
                        </div>

                      </div>

                      <div className="profile-info-card">

                        <div className="profile-info-icon">
                          ☎
                        </div>

                        <div>
                          <span>
                            Phone Number
                          </span>

                          <strong>
                            {selectedCandidate.phone ||
                              "Not available"}
                          </strong>
                        </div>

                      </div>

                    </div>

                    <div className="profile-location-card">

                      <div className="profile-info-icon">
                        📍
                      </div>

                      <div>
                        <span>
                          Location
                        </span>

                        <strong>
                          {selectedCandidate.location ||
                            "Not available"}
                        </strong>
                      </div>

                    </div>

                  </div>

                  {/* RESUME SECTION */}

                  <div className="profile-section resume-section">

                    <div className="profile-section-header">

                      <div>
                        <span className="profile-section-label">
                          DOCUMENTS
                        </span>

                        <h3>
                          Uploaded Resumes
                        </h3>

                        <p>
                          Upload, preview and
                          download candidate
                          resumes.
                        </p>
                      </div>

                      <div className="resume-count">
                        {candidateResumes.length}
                      </div>

                    </div>

                    {pendingDeletedResume && (
                      <div className="undo-delete-box">

                        <div>
                          <strong>
                            Resume deleted
                          </strong>

                          <span>
                            Undo available for{" "}
                            {Math.floor(
                              undoTimeLeft / 60
                            )}
                            :
                            {String(
                              undoTimeLeft % 60
                            ).padStart(2, "0")}
                          </span>
                        </div>

                        <button
                          type="button"
                          className="undo-delete-btn"
                          onClick={
                            handleUndoDeleteResume
                          }
                        >
                          ↩ Undo
                        </button>

                      </div>
                    )}

                    {/* UPLOAD */}

                    <div className="modern-upload-box">

                      <div className="upload-box-left">

                        <div className="upload-icon">
                          📄
                        </div>

                        <div>
                          <strong>
                            Upload New Resume
                          </strong>

                          <span>
                            PDF, DOC or DOCX files
                            supported
                          </span>
                        </div>

                      </div>

                      <div className="upload-box-actions">

                        <input
                          type="file"
                          id="resume-file"
                          accept=".pdf,.doc,.docx"
                          onChange={(event) =>
                            setSelectedFile(
                              event.target.files[0]
                            )
                          }
                          hidden
                        />

                        <label
                          htmlFor="resume-file"
                          className="file-select-btn"
                        >
                          Choose File
                        </label>

                        <button
                          type="button"
                          className="primary-btn"
                          onClick={uploadResume}
                          disabled={
                            !selectedFile ||
                            uploading
                          }
                        >
                          {uploading
                            ? "Uploading..."
                            : "Upload"}
                        </button>

                      </div>

                    </div>

                    {/* SELECTED FILE */}

                    {selectedFile && (
                      <div className="selected-file-preview">

                        <span>
                          📄
                        </span>

                        <strong>
                          {selectedFile.name}
                        </strong>

                        <button
                          type="button"
                          className="resume-view-btn"
                          onClick={
                            previewSelectedFile
                          }
                        >
                          Preview
                        </button>

                      </div>
                    )}

                    {/* RESUME LIST */}

                    <div className="resume-list">

                      {loadingResumes ? (
                        <div className="profile-empty-state">
                          Loading resumes...
                        </div>
                      ) : candidateResumes.length ===
                        0 ? (
                        <div className="profile-empty-state">
                          No resumes uploaded yet.
                        </div>
                      ) : (
                        candidateResumes.map(
                          (resume) => (
                            <div
                              className="modern-resume-card"
                              key={resume.id}
                            >

                              <div className="resume-file-info">

                                <div className="resume-file-icon">
                                  📄
                                </div>

                                <div>
                                  <strong>
                                    {
                                      resume.originalFileName
                                    }
                                  </strong>

                                  <span>
                                    Resume ID #
                                    {resume.id}
                                  </span>
                                </div>

                              </div>

                              <div className="resume-actions">

                                <button
                                  type="button"
                                  className="resume-view-btn"
                                  onClick={() =>
                                    viewResume(
                                      resume.id
                                    )
                                  }
                                >
                                  View
                                </button>

                                <button
                                  type="button"
                                  className="resume-details-btn"
                                  onClick={() =>
                                    viewParsedResume(
                                      resume.id
                                    )
                                  }
                                >
                                  Details
                                </button>

                                <button
                                  type="button"
                                  className="resume-download-btn"
                                  onClick={() =>
                                    downloadResume(
                                      resume.id,
                                      resume.originalFileName
                                    )
                                  }
                                >
                                  Download
                                </button>

                                <button
                                  type="button"
                                  className="resume-delete-btn"
                                  onClick={() =>
                                    handleDeleteResume(
                                      resume
                                    )
                                  }
                                >
                                  Delete
                                </button>

                              </div>

                            </div>
                          )
                        )
                      )}

                    </div>

                  </div>

                </div>

              </div>

            </div>
          )}

          {/* EDIT MODAL */}

          {showEditModal &&
            selectedCandidate && (
              <div className="modal-overlay edit-modal-overlay">

                <div className="job-modal">

                  <div className="modal-header">

                    <div>
                      <h2>
                        Edit Candidate
                      </h2>

                      <p>
                        Update candidate
                        information.
                      </p>
                    </div>

                    <button
                      className="close-btn"
                      type="button"
                      onClick={() =>
                        setShowEditModal(false)
                      }
                    >
                      ×
                    </button>

                  </div>

                  <form
                    onSubmit={
                      handleUpdateCandidate
                    }
                  >

                    <div className="form-group">

                      <label>
                        Full Name
                      </label>

                      <input
                        type="text"
                        name="fullName"
                        value={
                          editFormData.fullName
                        }
                        onChange={
                          handleEditChange
                        }
                        required
                      />

                    </div>

                    <div className="form-group">

                      <label>
                        Email
                      </label>

                      <input
                        type="email"
                        name="email"
                        value={
                          editFormData.email
                        }
                        onChange={
                          handleEditChange
                        }
                        required
                      />

                    </div>

                    <div className="form-row">

                      <div className="form-group">

                        <label>
                          Phone
                        </label>

                        <input
                          type="text"
                          name="phone"
                          value={
                            editFormData.phone
                          }
                          onChange={
                            handleEditChange
                          }
                        />

                      </div>

                      <div className="form-group">

                        <label>
                          Location
                        </label>

                        <input
                          type="text"
                          name="location"
                          value={
                            editFormData.location
                          }
                          onChange={
                            handleEditChange
                          }
                        />

                      </div>

                    </div>

                    <div className="modal-actions">

                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() =>
                          setShowEditModal(false)
                        }
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="primary-btn"
                      >
                        Save Changes
                      </button>

                    </div>

                  </form>

                </div>

              </div>
            )}

          {/* PARSED RESUME MODAL */}

          {showParsedResumeModal &&
            parsedResume && (
              <div className="modal-overlay">

                <div className="parsed-resume-modal">

                  <div className="parsed-resume-header">

                    <div>

                      <span className="parsed-resume-label">
                        AI EXTRACTED INFORMATION
                      </span>

                      <h2>
                        Parsed Resume Details
                      </h2>

                      <p>
                        Information extracted
                        from the resume.
                      </p>

                    </div>

                    <button
                      className="close-btn"
                      type="button"
                      onClick={() => {
                        setShowParsedResumeModal(
                          false
                        );

                        setParsedResume(null);
                      }}
                    >
                      ×
                    </button>

                  </div>

                  <div className="parsed-resume-body">

                    {/* BASIC INFORMATION */}

                    <div className="parsed-section">

                      <div className="parsed-section-title">

                        <span className="parsed-section-icon">
                          👤
                        </span>

                        <h3>
                          Basic Information
                        </h3>

                      </div>

                      <div className="parsed-info-grid">

                        <div className="parsed-info-card">

                          <span>
                            Name
                          </span>

                          <strong>
                            {parsedResume.name ||
                              "Not available"}
                          </strong>

                        </div>

                        <div className="parsed-info-card">

                          <span>
                            Email
                          </span>

                          <strong>
                            {parsedResume.email ||
                              "Not available"}
                          </strong>

                        </div>

                        <div className="parsed-info-card">

                          <span>
                            Phone
                          </span>

                          <strong>
                            {parsedResume.phone ||
                              "Not available"}
                          </strong>

                        </div>

                      </div>

                    </div>

                    {/* SKILLS */}

                    <div className="parsed-section">

                      <div className="parsed-section-title">

                        <span className="parsed-section-icon">
                          ⚡
                        </span>

                        <h3>
                          Skills
                        </h3>

                      </div>

                      <div className="parsed-tags">

                        {parsedResume.skills &&
                        parsedResume.skills.length >
                          0 ? (
                          parsedResume.skills.map(
                            (skill, index) => (
                              <span
                                key={index}
                                className="parsed-tag skill-tag"
                              >
                                {skill}
                              </span>
                            )
                          )
                        ) : (
                          <p className="parsed-empty-text">
                            No skills detected
                          </p>
                        )}

                      </div>

                    </div>

                    {/* EDUCATION */}

                    <div className="parsed-section">

                      <div className="parsed-section-title">

                        <span className="parsed-section-icon">
                          🎓
                        </span>

                        <h3>
                          Education
                        </h3>

                      </div>

                      <div className="parsed-text-card">
                        {parsedResume.education ||
                          "No education information detected"}
                      </div>

                    </div>

                    {/* EXPERIENCE */}

                    <div className="parsed-section">

                      <div className="parsed-section-title">

                        <span className="parsed-section-icon">
                          💼
                        </span>

                        <h3>
                          Experience
                        </h3>

                      </div>

                      <div className="parsed-text-card">
                        {parsedResume.experience ||
                          "No experience information detected"}
                      </div>

                    </div>

                    {/* CERTIFICATIONS */}

                    <div className="parsed-section">

                      <div className="parsed-section-title">

                        <span className="parsed-section-icon">
                          🏆
                        </span>

                        <h3>
                          Certifications
                        </h3>

                      </div>

                      <div className="parsed-tags">

                        {parsedResume.certifications &&
                        parsedResume.certifications
                          .length > 0 ? (
                          parsedResume.certifications.map(
                            (
                              certification,
                              index
                            ) => (
                              <span
                                key={index}
                                className="parsed-tag certification-tag"
                              >
                                {certification}
                              </span>
                            )
                          )
                        ) : (
                          <p className="parsed-empty-text">
                            No certifications detected
                          </p>
                        )}

                      </div>

                    </div>

                    {/* KEYWORDS */}

                    <div className="parsed-section">

                      <div className="parsed-section-title">

                        <span className="parsed-section-icon">
                          🔑
                        </span>

                        <h3>
                          Keywords
                        </h3>

                      </div>

                      <div className="parsed-tags">

                        {parsedResume.keywords &&
                        parsedResume.keywords.length >
                          0 ? (
                          parsedResume.keywords.map(
                            (keyword, index) => (
                              <span
                                key={index}
                                className="parsed-tag keyword-tag"
                              >
                                {keyword}
                              </span>
                            )
                          )
                        ) : (
                          <p className="parsed-empty-text">
                            No keywords detected
                          </p>
                        )}

                      </div>

                    </div>

                  </div>

                </div>

              </div>
            )}

        </div>
      </div>
    </div>
  );
}

export default Candidates;