import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import AboutUs from "./pages/AboutUs";
import Login from "./pages/Login";
import VisitorPage from "./pages/VisitorPage";
import UserInfo from "./pages/protected/UserInfo";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleBasedRoute from "./components/RoleBasedRoute";
import Menu from "./components/Menu";
import PatientForm from "./pages/protected/PatientForm2";
import DoctorDashboard from "./pages/DoctorDashboard";

export default function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Menu />

      <main className="flex-grow-1">
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/centers" element={<VisitorPage />} />

          {/* Rutas protegidas (cualquier usuario autenticado) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/user" element={<UserInfo />} />
            <Route path="/patient" element={<PatientForm />} />
          </Route>

          {/* Rutas por rol (solo admin/doctor) */}
          <Route element={<RoleBasedRoute allowedRoles={["admin", "doctor"]} />}>
            <Route path="/admin/patients" element={<DoctorDashboard />} />
          </Route>

          {/* Ruta 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="bg-dark text-white text-center py-3 mt-auto">
        <p>XTEC.DEV || CC-BY-SA 4.0</p>
      </footer>
    </div>
  );
}