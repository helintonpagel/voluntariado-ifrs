const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

/**
 * Realiza requisições HTTP para a API adicionando o token JWT automaticamente.
 * @param {string} endpoint - Caminho da rota (ex: '/events').
 * @param {RequestInit} options - Configurações adicionais do fetch.
 * @returns {Promise<any>} Resposta da API em JSON ou null (para 204 No Content).
 */
export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || data.message || "Ocorreu um erro na requisição.");
  }

  return data;
}
