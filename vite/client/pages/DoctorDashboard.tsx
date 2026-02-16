import { useState, useEffect } from "react";
import { Container, Table, Button, Modal, Form, Alert, Spinner } from "react-bootstrap";
import {
  listPatients,
  createPatient,
  updatePatient,
  deletePatient,
  Patient,
  PatientCreate,
  PatientUpdate,
} from "../services/api";
import { validatePatient, validateNewUser } from "../utils/validation";

export default function DoctorDashboard() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("username");
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Formulario
  const [formData, setFormData] = useState({
    username: "",
    name: "",
    birthDate: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Cargar pacientes
  useEffect(() => {
    loadPatients();
  }, [search, sortBy]);

  async function loadPatients() {
    setLoading(true);
    setError(null);
    try {
      const data = await listPatients(search, sortBy, 100, 0);
      setPatients(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error cargando pacientes";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  // Abrir modal para crear
  function handleCreate() {
    setFormData({ username: "", name: "", birthDate: "" });
    setFormErrors({});
    setIsEditing(false);
    setShowModal(true);
  }

  // Abrir modal para editar
  function handleEdit(patient: Patient) {
    setFormData({
      username: patient.username,
      name: patient.name,
      birthDate: patient.birthDate.split("T")[0],
    });
    setFormErrors({});
    setIsEditing(true);
    setShowModal(true);
  }

  // Cambiar campo del formulario
  function handleFormChange(field: keyof typeof formData, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Limpiar error del campo al editar
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  }

  // Guardar paciente (crear o editar)
  async function handleSave() {
    const errors = validatePatient(formData.name, formData.birthDate);
    const errorMap = Object.fromEntries(errors.map((e) => [e.field, e.message]));

    if (!isEditing && !formData.username) {
      errorMap["username"] = "El usuario es requerido";
    }

    if (Object.keys(errorMap).length > 0) {
      setFormErrors(errorMap);
      return;
    }

    try {
      if (isEditing) {
        const updates: PatientUpdate = {
          name: formData.name,
          birthDate: formData.birthDate,
        };
        await updatePatient(formData.username, updates);
        alert("✅ Paciente actualizado correctamente");
      } else {
        const newPatient: PatientCreate = {
          username: formData.username,
          name: formData.name,
          birthDate: formData.birthDate,
        };
        await createPatient(newPatient);
        alert("✅ Paciente creado correctamente");
      }
      setShowModal(false);
      await loadPatients();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error guardando paciente";
      setFormErrors({ submit: message });
    }
  }

  // Eliminar paciente
  async function handleDelete(username: string) {
    if (!window.confirm(`¿Estás seguro de que quieres eliminar a ${username}?`)) {
      return;
    }

    try {
      await deletePatient(username);
      alert("✅ Paciente eliminado correctamente");
      await loadPatients();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error eliminando paciente";
      alert("❌ Error: " + message);
    }
  }

  return (
    <Container className="py-4">
      <h1 className="mb-4">📋 Gestión de Pacientes</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Controles de búsqueda y ordenación */}
      <div className="d-flex gap-2 mb-3 flex-wrap">
        <Form.Group className="flex-grow-1">
          <Form.Control
            placeholder="Buscar por nombre o usuario..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Form.Group>

        <Form.Select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{ maxWidth: "150px" }}
        >
          <option value="username">Por usuario</option>
          <option value="name">Por nombre</option>
          <option value="-name">Nombre (desc)</option>
          <option value="birthDate">Por fecha nacimiento</option>
        </Form.Select>

        <Button variant="success" onClick={handleCreate}>
          ➕ Nuevo Paciente
        </Button>
      </div>

      {/* Tabla de pacientes */}
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : patients.length === 0 ? (
        <Alert variant="info">No hay pacientes para mostrar</Alert>
      ) : (
        <div className="table-responsive">
          <Table striped bordered hover>
            <thead className="table-dark">
              <tr>
                <th>Usuario</th>
                <th>Nombre</th>
                <th>Fecha de Nacimiento</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.username}>
                  <td className="fw-bold">{patient.username}</td>
                  <td>{patient.name}</td>
                  <td>{new Date(patient.birthDate).toLocaleDateString("es-ES")}</td>
                  <td>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleEdit(patient)}
                      className="me-2"
                    >
                      ✏️ Editar
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(patient.username)}
                    >
                      🗑️ Eliminar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {/* Modal para crear/editar */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{isEditing ? "Editar Paciente" : "Crear Paciente"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {formErrors.submit && <Alert variant="danger">{formErrors.submit}</Alert>}

          {!isEditing && (
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Usuario</Form.Label>
              <Form.Control
                type="text"
                value={formData.username}
                onChange={(e) => handleFormChange("username", e.target.value)}
                isInvalid={!!formErrors.username}
                placeholder="ej: patient123"
              />
              <Form.Control.Feedback type="invalid">
                {formErrors.username}
              </Form.Control.Feedback>
            </Form.Group>
          )}

          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Nombre</Form.Label>
            <Form.Control
              type="text"
              value={formData.name}
              onChange={(e) => handleFormChange("name", e.target.value)}
              isInvalid={!!formErrors.name}
              placeholder="ej: Juan García López"
            />
            <Form.Control.Feedback type="invalid">
              {formErrors.name}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Fecha de Nacimiento</Form.Label>
            <Form.Control
              type="date"
              value={formData.birthDate}
              onChange={(e) => handleFormChange("birthDate", e.target.value)}
              isInvalid={!!formErrors.birthDate}
            />
            <Form.Control.Feedback type="invalid">
              {formErrors.birthDate}
            </Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {isEditing ? "Actualizar" : "Crear"}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
