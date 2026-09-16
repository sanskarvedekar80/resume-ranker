import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";


function Help() {

  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] =
    useState("");

  const [openFaq, setOpenFaq] =
    useState(null);


  // ==========================================
  // HELP FEATURES
  // ==========================================

  const helpFeatures = [

    {
      icon: "👥",
      title: "Candidates",
      description:
        "Add candidates, manage their details, and upload resumes.",
      path: "/candidates"
    },

    {
      icon: "📄",
      title: "Resume Processing",
      description:
        "Upload PDF or DOCX resumes and automatically extract candidate information.",
      path: "/candidates"
    },

    {
      icon: "💼",
      title: "Jobs",
      description:
        "Create job postings and define the requirements for matching.",
      path: "/jobs"
    },

    {
      icon: "🏆",
      title: "Rankings",
      description:
        "Compare candidate resumes with job requirements and review match results.",
      path: "/rankings"
    },

    {
      icon: "⭐",
      title: "Shortlisted",
      description:
        "View candidates selected for further recruitment.",
      path: "/shortlisted"
    },

    {
      icon: "📊",
      title: "Analytics",
      description:
        "Monitor recruitment data and candidate insights.",
      path: "/analytics"
    }

  ];


  // ==========================================
  // FAQ DATA
  // ==========================================

  const faqs = [

    {
      question:
        "How do I add a candidate?",

      answer:
        "Go to the Candidates page and add the candidate's information."
    },

    {
      question:
        "How do I upload a resume?",

      answer:
        "Open the Candidates page, select the candidate, and upload a PDF or DOCX resume."
    },

    {
      question:
        "How does resume matching work?",

      answer:
        "ResumeRanker compares extracted resume information with job requirements and generates a match result."
    },

    {
      question:
        "How do I shortlist a candidate?",

      answer:
        "Review the candidate ranking for a job and select the candidate for shortlisting."
    }

  ];


  // ==========================================
  // SEARCH FILTER
  // ==========================================

  const normalizedSearch =
    searchTerm.toLowerCase().trim();


  const filteredFeatures =
    helpFeatures.filter(
      (feature) =>

        feature.title
          .toLowerCase()
          .includes(normalizedSearch)

        ||

        feature.description
          .toLowerCase()
          .includes(normalizedSearch)
    );


  const filteredFaqs =
    faqs.filter(
      (faq) =>

        faq.question
          .toLowerCase()
          .includes(normalizedSearch)

        ||

        faq.answer
          .toLowerCase()
          .includes(normalizedSearch)
    );


  // ==========================================
  // TOGGLE FAQ
  // ==========================================

  const toggleFaq = (index) => {

    setOpenFaq(
      openFaq === index
        ? null
        : index
    );

  };


  return (

    <div className="dashboard-layout">

      <Sidebar />


      <div className="dashboard-main">

        <Navbar />


        <div className="dashboard-content">


          {/* ================= HEADER ================= */}

          <div className="dashboard-header">

            <div>

              <p className="welcome-text">
                SUPPORT CENTER 💡
              </p>


              <h1>
                How can we help you?
              </h1>


              <p className="dashboard-subtitle">

                Learn how to use ResumeRanker
                and manage your recruitment process.

              </p>

            </div>

          </div>


          {/* ================= SEARCH ================= */}

          <div className="dashboard-panel">

            <div className="help-search">

              <span>
                🔍
              </span>


              <input
                type="text"
                placeholder="Search for help..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(
                    event.target.value
                  )
                }
              />

            </div>

          </div>


          {/* ================= QUICK GUIDE ================= */}

          <div className="dashboard-panel">

            <div className="page-panel-header">

              <div>

                <p className="section-label">
                  QUICK GUIDE
                </p>


                <h2>
                  ResumeRanker Features
                </h2>


                <p>
                  Click a feature to open
                  the related page.
                </p>

              </div>

            </div>


            <div className="help-grid">


              {filteredFeatures.length === 0 ? (

                <div className="help-no-results">

                  No help topics found.

                </div>

              ) : (

                filteredFeatures.map(
                  (feature) => (

                    <button
                      key={feature.title}
                      type="button"
                      className="help-card"
                      onClick={() =>
                        navigate(feature.path)
                      }
                    >

                      <span>
                        {feature.icon}
                      </span>


                      <h3>
                        {feature.title}
                      </h3>


                      <p>
                        {feature.description}
                      </p>


                      <small>
                        Open →
                      </small>

                    </button>

                  )
                )

              )}

            </div>

          </div>


          {/* ================= FAQ ================= */}

          <div className="dashboard-panel">

            <div className="page-panel-header">

              <div>

                <p className="section-label">
                  FREQUENTLY ASKED QUESTIONS
                </p>


                <h2>
                  Common Questions
                </h2>

              </div>

            </div>


            <div className="faq-list">


              {filteredFaqs.length === 0 ? (

                <div className="help-no-results">

                  No matching questions found.

                </div>

              ) : (

                filteredFaqs.map(
                  (faq, index) => (

                    <div
                      className="faq-item"
                      key={faq.question}
                    >

                      <button
                        type="button"
                        className="faq-question"
                        onClick={() =>
                          toggleFaq(index)
                        }
                      >

                        <h3>
                          {faq.question}
                        </h3>


                        <span>

                          {openFaq === index
                            ? "−"
                            : "+"
                          }

                        </span>

                      </button>


                      {openFaq === index && (

                        <div className="faq-answer">

                          <p>
                            {faq.answer}
                          </p>

                        </div>

                      )}

                    </div>

                  )
                )

              )}

            </div>

          </div>


          {/* ================= GETTING STARTED ================= */}

          <div className="dashboard-panel">

            <div className="page-panel-header">

              <div>

                <p className="section-label">
                  GETTING STARTED
                </p>


                <h2>
                  Recruitment Workflow
                </h2>


                <p>
                  Follow these steps to
                  manage your recruitment process.
                </p>

              </div>

            </div>


            <div className="help-workflow">

              <div className="workflow-step">

                <span>1</span>

                <p>
                  Add Candidate
                </p>

              </div>


              <div className="workflow-arrow">
                →
              </div>


              <div className="workflow-step">

                <span>2</span>

                <p>
                  Upload Resume
                </p>

              </div>


              <div className="workflow-arrow">
                →
              </div>


              <div className="workflow-step">

                <span>3</span>

                <p>
                  Create Job
                </p>

              </div>


              <div className="workflow-arrow">
                →
              </div>


              <div className="workflow-step">

                <span>4</span>

                <p>
                  Match & Rank
                </p>

              </div>


              <div className="workflow-arrow">
                →
              </div>


              <div className="workflow-step">

                <span>5</span>

                <p>
                  Shortlist
                </p>

              </div>

            </div>

          </div>


          {/* ================= SUPPORT ================= */}

          <div className="dashboard-panel">

            <div className="help-support">

              <div>

                <span>
                  💬
                </span>


                <h2>
                  Need additional help?
                </h2>


                <p>

                  If you experience any issues,
                  contact your system administrator.

                </p>

              </div>

            </div>

          </div>


        </div>

      </div>

    </div>

  );

}


export default Help;