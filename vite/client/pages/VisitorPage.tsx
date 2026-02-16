import { useState } from "react";
import { Container, Row, Col, Card, Badge, Alert } from "react-bootstrap";

// PigeonMaps
import * as Pigeon from "pigeon-maps";

interface MedicalCenter {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  phone: string;
  specialties: string[];
  type: "hospital" | "clinic" | "health_center";
}

const MEDICAL_CENTERS: MedicalCenter[] = [
  {
    id: 1,
    name: "Hospital Universitari del Mar",
    latitude: 41.377,
    longitude: 2.201,
    address: "Passeig Marítim de la Barceloneta, 25, Barcelona",
    phone: "(+34) 932 483 000",
    specialties: ["Cardiología", "Oncología", "Urgencias"],
    type: "hospital",
  },
  {
    id: 2,
    name: "Clínica Quirónsalud Barcelona",
    latitude: 41.398,
    longitude: 2.111,
    address: "Calle Viladomat, 288, Barcelona",
    phone: "(+34) 934 960 000",
    specialties: ["Cirugía", "Oftalmología", "Traumatología"],
    type: "clinic",
  },
  {
    id: 3,
    name: "Centro de Salud Montjuïc",
    latitude: 41.359,
    longitude: 2.162,
    address: "Avinguda Miramar, 32, Barcelona",
    phone: "(+34) 934 564 123",
    specialties: ["Medicina General", "Pediatría", "Enfermería"],
    type: "health_center",
  },
  {
    id: 4,
    name: "Hospital Clínic de Barcelona",
    latitude: 41.386,
    longitude: 2.153,
    address: "Carrer de Villarroel, 170, Barcelona",
    phone: "(+34) 932 275 400",
    specialties: ["Medicina Interna", "Neurología", "Endocrinología"],
    type: "hospital",
  },
];

export default function VisitorPage() {
  const [selectedCenter, setSelectedCenter] = useState<MedicalCenter | null>(null);
  const [map, setMap] = useState<any>(null);

  const typeColors: Record<string, string> = {
    hospital: "danger",
    clinic: "info",
    health_center: "success",
  };

  const typeIcons: Record<string, string> = {
    hospital: "🏥",
    clinic: "🏨",
    health_center: "⚕️",
  };

  return (
    <Container fluid className="py-4">
      <h1 className="mb-4">🏥 Centros Médicos Disponibles</h1>

      <Alert variant="info">
        Para acceder a más funcionalidades, por favor{" "}
        <strong>
          <a href="/login">inicia sesión</a>
        </strong>
        .
      </Alert>

      <Row className="g-4">
        {/* Mapa */}
        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Body>
              <Pigeon.Map
                height={500}
                center={[41.385, 2.173]} // Barcelona center
                zoom={12}
                ref={setMap as any}
              >
                {MEDICAL_CENTERS.map((center) => (
                  <Pigeon.Marker
                    key={center.id}
                    anchor={[center.latitude, center.longitude]}
                    onClick={() => setSelectedCenter(center)}
                  >
                    <div
                      style={{
                        fontSize: "24px",
                        cursor: "pointer",
                        filter:
                          selectedCenter?.id === center.id ? "drop-shadow(0 0 5px rgba(0,0,0,0.5))" : "none",
                      }}
                    >
                      {typeIcons[center.type]}
                    </div>
                  </Pigeon.Marker>
                ))}

                {selectedCenter && (
                  <Card className="mt-3">
                    <Card.Body>
                      <strong>{selectedCenter.name}</strong>
                      <p className="text-muted small mb-1">{selectedCenter.address}</p>
                    </Card.Body>
                  </Card>
                )}
              </Pigeon.Map>
            </Card.Body>
          </Card>
        </Col>

        {/* Lista de centros médicos */}
        <Col lg={4}>
          <div className="d-flex flex-column gap-3">
            <h5>📍 Centros Registrados ({MEDICAL_CENTERS.length})</h5>

            {MEDICAL_CENTERS.map((center) => (
              <Card
                key={center.id}
                className={`cursor-pointer transition ${
                  selectedCenter?.id === center.id ? "border-primary bg-light" : ""
                }`}
                onClick={() => setSelectedCenter(center)}
                style={{ cursor: "pointer" }}
              >
                <Card.Body className="p-3">
                  <div className="d-flex align-items-start justify-content-between mb-2">
                    <div>
                      <h6 className="mb-1">
                        {typeIcons[center.type]} {center.name}
                      </h6>
                      <Badge bg={typeColors[center.type]} className="mb-2">
                        {center.type === "hospital"
                          ? "Hospital"
                          : center.type === "clinic"
                            ? "Clínica"
                            : "Centro Salud"}
                      </Badge>
                    </div>
                  </div>

                  <small className="d-block text-muted mb-2">
                    📍 {center.address}
                  </small>

                  <small className="d-block text-muted mb-2">
                    📞 {center.phone}
                  </small>

                  <div className="mt-2">
                    <small className="text-muted">
                      <strong>Especialidades:</strong>
                    </small>
                    <div className="d-flex flex-wrap gap-1 mt-1">
                      {center.specialties.map((specialty, idx) => (
                        <Badge key={idx} bg="secondary" className="fs-7">
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </Card.Body>
              </Card>
            ))}
          </div>
        </Col>
      </Row>

      {/* Info adicional */}
      <Row className="mt-4">
        <Col>
          <Card className="bg-light">
            <Card.Body>
              <h5>ℹ️ Información sobre Nuestros Servicios</h5>
              <p className="mb-2">
                Estamos comprometidos con la excelencia en la atención médica. Nuestros centros
                médicos ofrecen:
              </p>
              <ul className="mb-0">
                <li>
                  <strong>Atención 24/7:</strong> Urgencias disponibles todo el tiempo
                </li>
                <li>
                  <strong>Personal Especializado:</strong> Doctores y enfermeras altamente calificados
                </li>
                <li>
                  <strong>Equipamiento Moderno:</strong> Tecnología médica de última generación
                </li>
                <li>
                  <strong>Confidencialidad:</strong> Protección de datos según normativas legales
                </li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
