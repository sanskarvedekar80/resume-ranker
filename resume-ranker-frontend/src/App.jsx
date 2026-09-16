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

        {/* Protected Routes */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />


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