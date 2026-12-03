
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import StudentDashboard from "./pages/StudentDashboard";
import GuardianDashboard from "./pages/GuardianDashboard";
import ChangePassword from "./pages/ChangePassword";
import ActivityPage from "./pages/ActivityPage";
import AdminDashboard from "./pages/AdminDashboard";

// Student and Guardian Protected Route
function ProtectedRoute({ children, role }) {
  const token = sessionStorage.getItem("playableToken");

  let user = null;

  try {
    user = JSON.parse(
      sessionStorage.getItem("playableUser") || "null"
    );
  } catch {
    sessionStorage.removeItem("playableUser");
  }

  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  if (user.role !== role) {
    return <Navigate to="/" replace />;
  }

  if (user.mustChangePassword) {
    return <Navigate to="/change-password" replace />;
  }

  return children;
}

// Admin Protected Route
function AdminProtectedRoute({ children }) {
  const token = sessionStorage.getItem("playableAdminToken");

  let user = null;

  try {
    user = JSON.parse(
      sessionStorage.getItem("playableAdminUser") || "null"
    );
  } catch {
    sessionStorage.removeItem("playableAdminUser");
  }

  console.log("Admin route check:", {
    tokenExists: Boolean(token),
    userExists: Boolean(user),
    role: user?.role
  });

  if (!token || !user) {
    console.log("Admin access denied: Token or user missing");
    return <Navigate to="/" replace />;
  }

  if (user.role !== "admin") {
    console.log("Admin access denied: Invalid role");
    return <Navigate to="/" replace />;
  }

  console.log("Admin access granted");

  return children;
}

// App
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Common Login */}
        <Route
          path="/"
          element={<Login />}
        />

        {/* Change Password */}
        <Route
          path="/change-password"
          element={<ChangePassword />}
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />

        {/* Student Dashboard */}
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute role="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        {/* Student Compatibility Route */}
        <Route
          path="/student-dashboard"
          element={
            <ProtectedRoute role="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        {/* Guardian Dashboard */}
        <Route
          path="/guardian/dashboard"
          element={
            <ProtectedRoute role="guardian">
              <GuardianDashboard />
            </ProtectedRoute>
          }
        />

        {/* Student Activity Page */}
        <Route
          path="/activity/:type/:activityId"
          element={
            <ProtectedRoute role="student">
              <ActivityPage />
            </ProtectedRoute>
          }
        />

        {/* Invalid Routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
