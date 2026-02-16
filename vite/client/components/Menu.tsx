import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar, Nav, Container } from "react-bootstrap";
import { getToken, removeToken, decodeToken } from "../utils/auth";

export default function Menu() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());
  const [userRole, setUserRole] = useState<string | null>(null);
  const navigate = useNavigate();

  // Comprova cada vegada que el token canvia
  useEffect(() => {
    const handleStorageChange = () => {
      const token = getToken();
      setLoggedIn(!!token);
      if (token) {
        const decoded = decodeToken(token);
        setUserRole(decoded?.role || null);
      } else {
        setUserRole(null);
      }
    };

    // Inicializar estado
    const token = getToken();
    if (token) {
      const decoded = decodeToken(token);
      setUserRole(decoded?.role || null);
    }

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleLogout = () => {
    removeToken();
    setLoggedIn(false);
    setUserRole(null);
    navigate("/login");
  };

  return (
    <Navbar bg="primary" data-bs-theme="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/">
          🏥 Clinic Manager
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="responsive-navbar-nav" />
        <Navbar.Collapse id="responsive-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">
              Home
            </Nav.Link>
            <Nav.Link as={Link} to="/about">
              About Us
            </Nav.Link>
            <Nav.Link as={Link} to="/centers">
              Centros Médicos
            </Nav.Link>

            {/* Menú para usuarios autenticados */}
            {loggedIn && (
              <>
                <Nav.Link as={Link} to="/user">
                  👤 Mi Info
                </Nav.Link>

                {/* Pacientes: ver sus datos */}
                {userRole === "patient" && (
                  <Nav.Link as={Link} to="/patient">
                    📋 Mi Historial
                  </Nav.Link>
                )}

                {/* Admin/Doctor: gestión de pacientes */}
                {(userRole === "admin" || userRole === "doctor") && (
                  <Nav.Link as={Link} to="/admin/patients">
                    👨‍⚕️ Gestionar Pacientes
                  </Nav.Link>
                )}
              </>
            )}
          </Nav>

          <Nav>
            {!loggedIn && (
              <Nav.Link as={Link} to="/login">
                🔑 Login
              </Nav.Link>
            )}
            {loggedIn && (
              <>
                <span className="navbar-text text-light me-3">
                  👤 {userRole?.toUpperCase()}
                </span>
                <Nav.Link onClick={handleLogout} style={{ cursor: "pointer" }}>
                  🚪 Logout
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}