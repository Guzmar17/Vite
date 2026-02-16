import { useState, useEffect } from "react";
import { Container, Form, Button, Alert, Spinner, Card } from "react-bootstrap";
import { getToken } from "../../utils/auth";
import { getCurrentUser, getPatient, updatePatient, Patient as PatientData } from "../../services/api";
import { validatePatient } from "../../utils/validation";

interface UserResponse {
  username: string;
  role: string;
}

export default function PatientForm() {
  const [token] = useState<string | null>(getToken());
  const [patient, setPatient] = useState<PatientData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!token) return;

    loadPatientData();
  }, [token]);

  async function loadPatientData() {
    setLoading(true);
    setError(null);
    try {
      const user = await getCurrentUser();

      if (user.role !== "patient") {
        throw new Error("Este usuario no es un paciente");
      }

      const patientData = await getPatient(user.username);
      const dateOnly = patientData.birthDate.split("T")[0];
      setPatient({
        ...patientData,
        birthDate: dateOnly,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error cargando datos";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  const handleChange = (field: keyof PatientData, value: string) => {
    if (!patient) return;
    setPatient({ ...patient, [field]: value });

    // Limpiar error al editar
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient) return;

    // Validar antes de enviar
    const errors = validatePatient(patient.name, patient.birthDate);
    const errorMap = Object.fromEntries(errors.map((e) => [e.field, e.message]));

    if (Object.keys(errorMap).length > 0) {
      setFieldErrors(errorMap);
      return;
    }

    setSaving(true);
    setSuccess(false);
    setError(null);

    try {
      await updatePatient(patient.username, {
        name: patient.name,
        birthDate: patient.birthDate,
      });

      setSuccess(true);
      setFieldErrors({});

      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error desconocido";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  if (!token) {
    return (
      <Container className="py-4">
        <Alert variant="danger">⛔ No estás autenticado</Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="py-4 text-center">
        <Spinner animation="border" variant="primary" className="mb-3" />
        <p>Cargando datos del paciente...</p>
      </Container>
    );
  }

  if (error && !patient) {
    return (
      <Container className="py-4">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  if (!patient) {
    return (
      <Container className="py-4">
        <Alert variant="warning">No se encontraron datos del paciente</Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <div className="mx-auto" style={{ maxWidth: "500px" }}>
        <Card className="shadow-sm">
          <Card.Header className="bg-primary text-white">
            <h4 className="mb-0">👤 Mis Datos Personales</h4>
          </Card.Header>

          <Card.Body className="p-4">
            {success && (
              <Alert variant="success" className="mb-3">
                ✅ Datos actualizados correctamente
              </Alert>
            )}

            {error && <Alert variant="danger" className="mb-3">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              {/* Usuario (no editable) */}
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Usuario</Form.Label>
                <Form.Control
                  disabled
                  value={patient.username}
                  className="bg-light"
                />
                <Form.Text className="text-muted">
                  Por razones de seguridad, el usuario no puede cambiarse
                </Form.Text>
              </Form.Group>

              {/* Nombre */}
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Nombre Completo *</Form.Label>
                <Form.Control
                  type="text"
                  value={patient.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  isInvalid={!!fieldErrors.name}
                  placeholder="Ej: Juan García López"
                  maxLength={100}
                />
                {fieldErrors.name && (
                  <Form.Control.Feedback type="invalid">
                    {fieldErrors.name}
                  </Form.Control.Feedback>
                )}
                <Form.Text className="text-muted">
                  Mínimo 3 caracteres, máximo 100
                </Form.Text>
              </Form.Group>

              {/* Fecha de nacimiento */}
              <Form.Group className="mb-4">
                <Form.Label className="fw-bold">Fecha de Nacimiento *</Form.Label>
                <Form.Control
                  type="date"
                  value={patient.birthDate}
                  onChange={(e) => handleChange("birthDate", e.target.value)}
                  isInvalid={!!fieldErrors.birthDate}
                />
                {fieldErrors.birthDate && (
                  <Form.Control.Feedback type="invalid" style={{ display: "block" }}>
                    {fieldErrors.birthDate}
                  </Form.Control.Feedback>
                )}
              </Form.Group>

              {/* Botones */}
              <div className="d-grid gap-2">
                <Button
                  variant="primary"
                  type="submit"
                  disabled={saving}
                  size="lg"
                >
                  {saving ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Guardando...
                    </>
                  ) : (
                    "💾 Guardar Cambios"
                  )}
                </Button>
              </div>

              <Form.Text className="text-muted d-block mt-3">
                * Campos obligatorios
              </Form.Text>
            </Form>
          </Card.Body>
        </Card>

        {/* Info de confidencialidad */}
        <Alert variant="info" className="mt-4">
          <strong>🔒 Información de Confidencialidad:</strong> Tus datos personales son protegidos según la normativa de protección de datos. Solo personal autorizado puede acceder a esta información.
        </Alert>
      </div>
    </Container>
  );
}
