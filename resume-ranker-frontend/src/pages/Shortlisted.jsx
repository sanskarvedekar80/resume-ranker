import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import { apiFetch } from "../api";


function Shortlisted() {


  // ==========================================
  // STATE
  // ==========================================

  const [jobs, setJobs] = useState([]);

  const [selectedJobId, setSelectedJobId] =
    useState("");

  const [candidates, setCandidates] =
    useState([]);

  const [loadingJobs, setLoadingJobs] =
    useState(true);

  const [loadingCandidates, setLoadingCandidates] =
    useState(false);

  const [error, setError] =
    useState("");
    const [selectedCandidate, setSelectedCandidate] =
  useState(null);

    const [loadingCandidate, setLoadingCandidate] =
      useState(false);


  // ==========================================
  // LOAD SHORTLISTED CANDIDATES
  // ==========================================

  const loadShortlistedCandidates =
    async (jobId) => {

      if (!jobId) {

        setCandidates([]);

        return;

      }


      try {

        setLoadingCandidates(true);

        setError("");


        const response =
          await apiFetch(
            `/api/shortlist/${jobId}`
          );


        if (!response.ok) {

          throw new Error(
            "Failed to load shortlisted candidates"
          );

        }


        const data =
          await response.json();


        setCandidates(data);


      } catch (error) {

        console.error(
          "Error loading shortlisted candidates:",
          error
        );


        setError(
          "Unable to load shortlisted candidates."
        );


        setCandidates([]);


      } finally {

        setLoadingCandidates(false);

      }

    };


  // ==========================================
  // LOAD JOBS
  // ==========================================

  const loadJobs = async () => {

    try {

      setLoadingJobs(true);

      setError("");


      const response =
        await apiFetch("/api/jobs");


      if (!response.ok) {

        throw new Error(
          "Failed to load jobs"
        );

      }


      const data =
        await response.json();


      setJobs(data);


      // Automatically select first job

      if (data.length > 0) {

        const firstJobId =
          data[0].id;


        setSelectedJobId(
          firstJobId
        );


        loadShortlistedCandidates(
          firstJobId
        );

      } else {

        setCandidates([]);

      }


    } catch (error) {

      console.error(
        "Error loading jobs:",
        error
      );


      setError(
        "Unable to load jobs. Please check whether the backend is running."
      );


    } finally {

      setLoadingJobs(false);

    }

  };


  // ==========================================
  // LOAD DATA
  // ==========================================

  useEffect(() => {

    loadJobs();

  }, []);


  // ==========================================
  // JOB CHANGE
  // ==========================================

  const handleJobChange =
    (event) => {

      const jobId =
        event.target.value;


      setSelectedJobId(
        jobId
      );


      loadShortlistedCandidates(
        jobId
      );

    };


  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatShortlistedDate =
    (date) => {

      if (!date) {

        return "Date not available";

      }


      return new Date(
        date
      ).toLocaleDateString(
        undefined,
        {
          year: "numeric",
          month: "short",
          day: "numeric"
        }
      );

    };
// ==========================================
// VIEW CANDIDATE
// ==========================================

const viewCandidate = async (
  candidateId
) => {

  try {

    setLoadingCandidate(true);

    const response =
      await apiFetch(
        `/api/candidates/${candidateId}`
      );

    if (!response.ok) {

      throw new Error(
        "Failed to load candidate"
      );

    }

    const data =
      await response.json();

    setSelectedCandidate(data);

  } catch (error) {

    console.error(
      "Error loading candidate:",
      error
    );

    alert(
      "Unable to load candidate details."
    );

  } finally {

    setLoadingCandidate(false);

  }

};

  return (

    <div className="dashboard-layout">


      {/* ================= SIDEBAR ================= */}

      <Sidebar />


      <div className="dashboard-main">


        {/* ================= NAVBAR ================= */}

        <Navbar />


        <div className="dashboard-content">


          {/* ==========================================
              PAGE HEADER
          ========================================== */}

          <div className="dashboard-header">

            <div>

              <p className="welcome-text">
                Recruitment Pipeline ⭐
              </p>


              <h1>
                Shortlisted Candidates
              </h1>


              <p className="dashboard-subtitle">

                Review candidates selected for
                the next stage of recruitment.

              </p>

            </div>

          </div>


          {/* ==========================================
              JOB SELECTION
          ========================================== */}

          <div className="dashboard-panel">


            <div className="page-panel-header">

              <div>

                <p className="section-label">
                  SHORTLIST FILTER
                </p>


                <h2>
                  Select a Job
                </h2>


                <p>
                  View shortlisted candidates
                  for a specific job.
                </p>

              </div>

            </div>


            <div className="shortlist-controls">


              <div className="control-group">

                <label>
                  Select Job
                </label>


                <select
                  value={selectedJobId}
                  onChange={handleJobChange}
                  disabled={
                    loadingJobs ||
                    jobs.length === 0
                  }
                >

                  {loadingJobs ? (

                    <option value="">
                      Loading jobs...
                    </option>

                  ) : jobs.length === 0 ? (

                    <option value="">
                      No jobs available
                    </option>

                  ) : (

                    jobs.map(
                      (job) => (

                        <option
                          key={job.id}
                          value={job.id}
                        >

                          {job.title}

                        </option>

                      )
                    )

                  )}

                </select>

              </div>


            </div>

          </div>


          {/* ==========================================
              ERROR STATE
          ========================================== */}

          {error && (

            <div className="dashboard-panel">

              <div className="empty-state">

                <p>
                  {error}
                </p>

              </div>

            </div>

          )}


          {/* ==========================================
              SHORTLISTED CANDIDATES
          ========================================== */}

          {!error && (

            <div className="dashboard-panel">


              {/* ================= HEADER ================= */}

              <div className="page-panel-header">


                <div>

                  <p className="section-label">
                    SELECTED TALENT
                  </p>


                  <h2>
                    Shortlisted Candidates
                  </h2>


                  <p>
                    Candidates selected for
                    further review and recruitment.
                  </p>

                </div>


                {candidates.length > 0 && (

                  <span className="top-candidates-count">

                    {candidates.length} Candidate
                    {candidates.length !== 1
                      ? "s"
                      : ""
                    }

                  </span>

                )}


              </div>


              {/* ================= LOADING ================= */}

              {loadingCandidates ? (

                <div className="empty-state">

                  <p>
                    Loading shortlisted candidates...
                  </p>

                </div>


              ) : candidates.length === 0 ? (


                /* ================= EMPTY ================= */

                <div className="empty-state">

                  <p>

                    {jobs.length === 0
                      ? "Create a job first to start managing candidates."
                      : "No shortlisted candidates for this job yet."
                    }

                  </p>

                </div>


              ) : (


                /* ================= CANDIDATE GRID ================= */

                <div className="shortlisted-grid">


                  {candidates.map(
                    (candidate, index) => (


                      <div
                        className="shortlisted-card"
                        key={
                          candidate.applicationId ||
                          candidate.candidateId ||
                          index
                        }
                      >


                        {/* ================= HEADER ================= */}

                        <div className="shortlisted-card-header">


                          {/* CANDIDATE */}

                          <div className="shortlisted-candidate">


                            {/* AVATAR */}

                            <div className="shortlisted-avatar">

                              {candidate.candidateName
                                ? candidate.candidateName
                                    .charAt(0)
                                    .toUpperCase()
                                : "C"
                              }

                            </div>


                            {/* NAME */}

                            <div className="shortlisted-candidate-info">

                              <h3>

                                {candidate.candidateName ||
                                  "Unknown Candidate"
                                }

                              </h3>


                              <p>

                                Candidate ID #

                                {candidate.candidateId ||
                                  "N/A"
                                }

                              </p>

                            </div>


                          </div>


                          {/* BADGE */}

                          <span className="shortlisted-badge">

                            ⭐ SHORTLISTED

                          </span>


                        </div>


                        {/* ================= DETAILS ================= */}

                        <div className="shortlisted-details">


                          {/* EMAIL */}

                          <div className="shortlisted-detail-item">

                            <div className="shortlisted-detail-icon">

                              📧

                            </div>


                            <span>

                              {candidate.candidateEmail ||
                                "Email not available"
                              }

                            </span>

                          </div>


                          {/* PHONE */}

                          <div className="shortlisted-detail-item">

                            <div className="shortlisted-detail-icon">

                              📞

                            </div>


                            <span>

                              {candidate.candidatePhone ||
                                "Phone not available"
                              }

                            </span>

                          </div>


                          {/* LOCATION */}

                          <div className="shortlisted-detail-item">

                            <div className="shortlisted-detail-icon">

                              📍

                            </div>


                            <span>

                              {candidate.candidateLocation ||
                                "Location not available"
                              }

                            </span>

                          </div>


                        </div>


                        {/* ================= RESUME ================= */}

                        <div className="shortlisted-resume">


                          <div className="shortlisted-resume-icon">

                            📄

                          </div>


                          <div className="shortlisted-resume-info">


                            <span>
                              RESUME
                            </span>


                            <strong>

                              {candidate.resumeFileName ||
                                "Resume not available"
                              }

                            </strong>


                          </div>


                        </div>


                        {/* ================= STATUS ================= */}

                        <div className="shortlist-status">


                          <span>
                            Application Status
                          </span>


                          <strong>

                            ✓ {candidate.status ||
                              "SHORTLISTED"
                            }

                          </strong>


                        </div>


                        {/* ================= DATE ================= */}

                        {candidate.shortlistedAt && (

                          <div className="shortlist-date">

                            Shortlisted on{" "}

                            {formatShortlistedDate(
                              candidate.shortlistedAt
                            )}

                          </div>

                        )}
                        {/* ================= ACTIONS ================= */}

                        <div className="shortlisted-actions">

                              <button
                                type="button"
                                className="shortlisted-view-btn"
                                onClick={() =>
                                  viewCandidate(
                                    candidate.candidateId
                                  )
                                }
                                disabled={loadingCandidate}
                              >

                                {loadingCandidate
                                  ? "Loading..."
                                  : "View Candidate"
                                }

                              </button>

                            </div>

                        


                      </div>

                    )
                  )}


                </div>

              )}


            </div>

          )}


        </div>


      </div>
      {/* ==========================================
    CANDIDATE DETAILS MODAL
========================================== */}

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
              : "C"
            }

          </div>


          <div>

            <h2>

              {selectedCandidate.fullName ||
                "Candidate"
              }

            </h2>


            <p>

              Candidate Profile • ID #

              {selectedCandidate.id}

            </p>

          </div>

        </div>


        <button
          className="profile-close-btn"
          type="button"
          onClick={() =>
            setSelectedCandidate(null)
          }
        >

          ×

        </button>

      </div>


      <div className="candidate-profile-body">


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
                location details.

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
                    "Not available"
                  }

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
                    "Not available"
                  }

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
                  "Not available"
                }

              </strong>

            </div>

          </div>


        </div>


      </div>

    </div>

  </div>

)}


    </div>

  );

}


export default Shortlisted;