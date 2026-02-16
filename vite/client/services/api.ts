/**
 * api.ts
 * ------
 * API services para consumir endpoints del backend.
 * Todos los servicios incluyen autenticación con JWT.
 */

import { getToken } from "../utils/auth";

interface FetchOptions extends RequestInit {
  throwOnError?: boolean;
}

/**
 * Helper genérico para hacer fetch con autenticación
 */
async function apiFetch<T>(
  url: string,
  options: FetchOptions = {}
): Promise<T> {
  const token = getToken();
  const { throwOnError = true, ...fetchOptions } = options;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...fetchOptions.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new Error(
      errorData.detail || `HTTP ${response.status}: ${response.statusText}`
    );
    if (throwOnError) throw error;
    return null as any;
  }

  if (response.status === 204) return null as any;
  return response.json() as Promise<T>;
}

// ==========================================
// USUARIOS
// ==========================================

export interface UserResponse {
  username: string;
  role: string;
}

export async function getCurrentUser(): Promise<UserResponse> {
  return apiFetch<UserResponse>("/api/users/me");
}

export async function createUser(
  username: string,
  password: string,
  role: string = "patient"
): Promise<UserResponse> {
  return apiFetch<UserResponse>("/api/users", {
    method: "POST",
    body: JSON.stringify({ username, password, role }),
  });
}

export async function login(
  username: string,
  password: string
): Promise<{ access_token: string }> {
  const formData = new URLSearchParams();
  formData.append("username", username);
  formData.append("password", password);

  const response = await fetch("/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Invalid credentials");
  }

  return response.json();
}

// ==========================================
// PACIENTES
// ==========================================

export interface Patient {
  username: string;
  name: string;
  birthDate: string; // ISO date string
}

export interface PatientCreate {
  username: string;
  name: string;
  birthDate: string;
}

export interface PatientUpdate {
  name?: string;
  birthDate?: string;
}

export async function getPatient(username: string): Promise<Patient> {
  return apiFetch<Patient>(`/api/patients/${username}`);
}

export async function listPatients(
  search?: string,
  sort: string = "username",
  limit: number = 10,
  offset: number = 0
): Promise<Patient[]> {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  params.append("sort", sort);
  params.append("limit", limit.toString());
  params.append("offset", offset.toString());

  return apiFetch<Patient[]>(`/api/patients?${params.toString()}`);
}

export async function createPatient(patient: PatientCreate): Promise<Patient> {
  return apiFetch<Patient>("/api/patients", {
    method: "POST",
    body: JSON.stringify(patient),
  });
}

export async function updatePatient(
  username: string,
  updates: PatientUpdate
): Promise<Patient> {
  return apiFetch<Patient>(`/api/patients/${username}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function deletePatient(username: string): Promise<void> {
  return apiFetch<void>(`/api/patients/${username}`, {
    method: "DELETE",
  });
}
