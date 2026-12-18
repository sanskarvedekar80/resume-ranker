import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Candidates from "./pages/Candidates";
import Jobs from "./pages/Jobs";
import Rankings from "./pages/Rankings";
import Shortlisted from "./pages/Shortlisted";
import Analytics from "./pages/Analytics";
import Help from "./pages/Help";
import Profile from "./pages/Profile";
import CandidateLogin from "./pages/CandidateLogin";
import CandidateLayout from "./pages/CandidateLayout";
import CandidateDashboard from "./pages/CandidateDashboard";
import CandidateRegister from "./pages/CandidateRegister";
import CandidateResume from "./CandidateResume";
import CandidateJobs from "./pages/CandidateJobs";
import CandidateApplications from "./pages/CandidateApplications";
import CandidateRecommendations from "./pages/CandidateRecommendations";

import "./App.css";


function ProtectedRoute({ children }) {

  const token = localStorage.getItem("token");

  if (!token) {

    return <Navigate to="/login" replace />;

  }

  return children;

}


function App() {

  return (

    <BrowserRouter>

      <Routes>


        {/* Public Route */}

        <Route
          path="/login"
          element={<Login />}
        />

              <Route
            path="/register"
            element={<Register />}
          />
        <Route
          path="/candidate-register"
          element={<CandidateRegister />}
        />
          <Route
        path="/candidate-login"
        element={<CandidateLogin />}
      />
      {/* Candidate Platform */}
<Route
  path="/candidate-dashboard"
  element={
    <ProtectedRoute>
      <CandidateLayout />
    </ProtectedRoute>
  }
>
  <Route index element={<CandidateDashboard />} />

<Route
  path="jobs"
  element={<CandidateJobs />}
/>

 <Route
  path="applications"
  element={<CandidateApplications />}
/>

 <Route
  path="resume"
  element={<CandidateResume />}
/>

  <Route
  path="recommendations"
  element={<CandidateRecommendations />}
/>

  <Route
    path="notifications"
    element={
      <div className="candidate-placeholder">
        <h1>Notifications</h1>
        <p>Your notifications will appear here.</p>
      </div>
    }
  />

  <Route
    path="profile"
    element={
      <div className="candidate-placeholder">
        <h1>My Profile</h1>
        <p>Manage your candidate profile here.</p>
      </div>
    }
  />

  <Route
    path="help"
    element={
      <div className="candidate-placeholder">
        <h1>Help & Support</h1>
        <p>Candidate support information will appear here.</p>
      </div>
    }
  />
      </Route>

      {/* Recruiter Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route path="/profile" element={<Profile />} />

      {/* Candidates */}
      <Route
        path="/candidates"
        element={
          <ProtectedRoute>
            <Candidates />
          </ProtectedRoute>
        }
      />

      <Route
        path="/candidates/:id"
        element={
          <ProtectedRoute>
            <Candidates />
          </ProtectedRoute>
        }
      />
        
            {/* Help */}

          <Route
            path="/help"
            element={
              <ProtectedRoute>
                <Help />
              </ProtectedRoute>
            }
          />

        {/* Jobs */}

        <Route
          path="/jobs"
          element={
            <ProtectedRoute>
              <Jobs />
            </ProtectedRoute>
          }
        />


        {/* Rankings */}

        <Route
          path="/rankings"
          element={
            <ProtectedRoute>
              <Rankings />
            </ProtectedRoute>
          }
        />


        {/* Shortlisted */}

        <Route
          path="/shortlisted"
          element={
            <ProtectedRoute>
              <Shortlisted />
            </ProtectedRoute>
          }
        />


        {/* Analytics */}

        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <Analytics />
            </ProtectedRoute>
          }
        />


        {/* Unknown URLs */}

        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />


      </Routes>

    </BrowserRouter>

  );

}

export default App;