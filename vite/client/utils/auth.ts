// Guardar/recuperar token
export const getToken = () => localStorage.getItem("access_token");
export const setToken = (token: string) => localStorage.setItem("access_token", token);
export const removeToken = () => localStorage.removeItem("access_token");

/**
 * Decodificar JWT token sin verificación (solo lectura de payload)
 */
export const decodeToken = (token: string): { username: string; role: string } | null => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const decoded = JSON.parse(atob(parts[1]));
    return {
      username: decoded.sub,
      role: decoded.role,
    };
  } catch {
    return null;
  }
};

// Fetcher per SWR o fetch simple amb JWT
export const authFetcher = <T>(url: string, options?: RequestInit): Promise<T> => {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");
  return fetch(url, {
    ...options,
    headers: {
      ...options?.headers,
      Authorization: `Bearer ${token}`,
    },
  }).then(res => {
    if (!res.ok) throw new Error("Error fetching data");
    return res.json() as Promise<T>;
  });
};
