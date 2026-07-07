import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";

import AppLayout    from "./components/layout/AppLayout";
import AuthLayout   from "./components/layout/AuthLayout";

import LoginPage         from "./pages/LoginPage";
import RegisterPage      from "./pages/RegisterPage";
import DashboardPage     from "./pages/DashboardPage";
import ScanPage          from "./pages/ScanPage";
import ScanHistoryPage   from "./pages/ScanHistoryPage";
import ScanDetailPage    from "./pages/ScanDetailPage";
import DoctorsPage       from "./pages/DoctorsPage";
import AppointmentsPage  from "./pages/AppointmentsPage";
import ProfilePage       from "./pages/ProfilePage";
import LoadingScreen     from "./components/common/LoadingScreen";

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route element={<AuthLayout />}>
        <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
      </Route>

      {/* Protected */}
      <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route path="/dashboard"        element={<DashboardPage />} />
        <Route path="/scan"             element={<ScanPage />} />
        <Route path="/scan/history"     element={<ScanHistoryPage />} />
        <Route path="/scan/:id"         element={<ScanDetailPage />} />
        <Route path="/doctors"          element={<DoctorsPage />} />
        <Route path="/appointments"     element={<AppointmentsPage />} />
        <Route path="/profile"          element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
