/**
 * validation.ts
 * --------------
 * Utilidades de validación para formularios
 */

export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Validar que el nombre no esté vacío y tenga longitud válida
 */
export function validateName(name: string): string | null {
  if (!name || name.trim().length === 0) {
    return "El nombre es requerido";
  }
  if (name.length < 3) {
    return "El nombre debe tener mínimo 3 caracteres";
  }
  if (name.length > 100) {
    return "El nombre no puede exceder 100 caracteres";
  }
  return null;
}

/**
 * Validar username
 */
export function validateUsername(username: string): string | null {
  if (!username || username.trim().length === 0) {
    return "El usuario es requerido";
  }
  if (username.length < 3) {
    return "El usuario debe tener mínimo 3 caracteres";
  }
  if (username.length > 50) {
    return "El usuario no puede exceder 50 caracteres";
  }
  if (!/^[a-z0-9_]+$/.test(username)) {
    return "El usuario solo puede contener letras minúsculas, números y guiones bajos";
  }
  return null;
}

/**
 * Validar contraseña
 */
export function validatePassword(password: string): string | null {
  if (!password || password.length === 0) {
    return "La contraseña es requerida";
  }
  if (password.length < 6) {
    return "La contraseña debe tener mínimo 6 caracteres";
  }
  return null;
}

/**
 * Validar fecha de nacimiento
 */
export function validateBirthDate(date: string): string | null {
  if (!date) {
    return "La fecha de nacimiento es requerida";
  }

  const birthDate = new Date(date);
  const today = new Date();
  const age = today.getFullYear() - birthDate.getFullYear();

  if (birthDate > today) {
    return "La fecha de nacimiento no puede ser en el futuro";
  }

  if (age < 0 || age > 150) {
    return "La edad debe ser entre 0 y 150 años";
  }

  return null;
}

/**
 * Validar un paciente completo
 */
export function validatePatient(
  name: string,
  birthDate: string
): ValidationError[] {
  const errors: ValidationError[] = [];

  const nameError = validateName(name);
  if (nameError) errors.push({ field: "name", message: nameError });

  const birthDateError = validateBirthDate(birthDate);
  if (birthDateError) errors.push({ field: "birthDate", message: birthDateError });

  return errors;
}

/**
 * Validar usuario completo (para creación)
 */
export function validateNewUser(
  username: string,
  password: string,
  name: string,
  birthDate: string,
  role: string
): ValidationError[] {
  const errors: ValidationError[] = [];

  const usernameError = validateUsername(username);
  if (usernameError) errors.push({ field: "username", message: usernameError });

  const passwordError = validatePassword(password);
  if (passwordError) errors.push({ field: "password", message: passwordError });

  const nameError = validateName(name);
  if (nameError) errors.push({ field: "name", message: nameError });

  const birthDateError = validateBirthDate(birthDate);
  if (birthDateError) errors.push({ field: "birthDate", message: birthDateError });

  if (!role || role.trim().length === 0) {
    errors.push({ field: "role", message: "El rol es requerido" });
  }

  return errors;
}
