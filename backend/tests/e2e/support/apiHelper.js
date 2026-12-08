import { E2E_CONFIG } from "./browser.js";

/**
 * Autentica diretamente na API REST e retorna { token, user }.
 * @param {string} email
 * @param {string} password
 */
export async function loginViaApi(email, password) {
  const response = await fetch(`${E2E_CONFIG.apiUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(`Falha ao autenticar via API no setup E2E (status ${response.status}).`);
  }

  return response.json();
}

/**
 * Injeta a sessão JWT no localStorage do navegador para iniciar testes já autenticado.
 * @param {import("selenium-webdriver").WebDriver} driver
 * @param {string} email
 * @param {string} password
 */
export async function authenticateBrowser(driver, email, password) {
  const session = await loginViaApi(email, password);

  await driver.get(`${E2E_CONFIG.frontendUrl}/login`);
  await driver.executeScript(
    `
    window.localStorage.setItem("token", arguments[0]);
    window.localStorage.setItem("user", arguments[1]);
    `,
    session.token,
    JSON.stringify(session.user),
  );

  return session;
}

/**
 * Remove um evento pelo título via API (cleanup pós-teste para manter o banco limpo).
 * @param {string} token
 * @param {string} title
 */
export async function deleteEventByTitleViaApi(token, title) {
  const listResponse = await fetch(`${E2E_CONFIG.apiUrl}/events`);

  if (!listResponse.ok) {
    return;
  }

  const events = await listResponse.json();
  const targetEvent = events.find((event) => event.title === title);

  if (!targetEvent) {
    return;
  }

  await fetch(`${E2E_CONFIG.apiUrl}/events/${targetEvent.id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
}
