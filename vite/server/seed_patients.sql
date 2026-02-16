-- ========================================
-- Script de inicialización de datos de prueba
-- ========================================
-- IMPORTANTE: Los usuarios deben crearse vía API (por seguridad con hash de contraseñas)
-- Este script solo crea los pacientes

-- Verificar que la tabla patients existe
SELECT * FROM patients;

-- Crear pacientes de prueba
-- NOTA: Estos pacientes corresponden a usuarios que TÚ debes crear vía API
INSERT INTO patients (username, name, birthDate) VALUES
  ('test_patient', 'Miquel García López', '1982-11-01'),
  ('test_patient2', 'Maria López García', '1989-11-01'),
  ('diagpatient', 'Diag Patient', '1990-01-01'),
  ('apptpatient', 'Appt Patient', '1990-01-01'),
  ('filepatient', 'File Patient', '1990-01-01'),
  ('filepatient2', 'File Patient 2', '1990-01-01')
ON CONFLICT (username) DO NOTHING;

-- Verificar pacientes creados
SELECT * FROM patients;

-- Contar pacientes
SELECT COUNT(*) as total_patients FROM patients;
