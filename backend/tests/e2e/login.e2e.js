import assert from "node:assert/strict";
import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";
import firefox from "selenium-webdriver/firefox.js";

const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";
const BROWSER = process.env.E2E_BROWSER ?? "chrome";
const HEADLESS = process.env.E2E_HEADLESS === "true";

async function buildDriver() {
  const builder = new Builder().forBrowser(BROWSER);

  if (BROWSER === "chrome") {
    const options = new chrome.Options();
    if (HEADLESS) {
      options.addArguments("--headless=new");
    }
    options.addArguments("--no-sandbox", "--disable-dev-shm-usage");
    builder.setChromeOptions(options);
  } else if (BROWSER === "firefox") {
    const options = new firefox.Options();
    if (HEADLESS) {
      options.addArguments("-headless");
    }
    builder.setFirefoxOptions(options);
  }

  return builder.build();
}

async function fillAndSubmitLogin(driver, email, password) {
  const emailInput = await driver.wait(until.elementLocated(By.id("email")), 10000);
  const passwordInput = await driver.findElement(By.id("password"));
  const submitButton = await driver.findElement(By.css('button[type="submit"]'));

  await emailInput.clear();
  await emailInput.sendKeys(email);

  await passwordInput.clear();
  await passwordInput.sendKeys(password);

  await submitButton.click();
}

async function runLoginE2ETest() {
  const driver = await buildDriver();

  try {
    console.log(`[E2E] Abrindo ${FRONTEND_URL}/login no navegador (${BROWSER})...`);
    await driver.get(`${FRONTEND_URL}/login`);

    // Cenário 1: Tentativa de login com senha inválida
    console.log("[E2E] Cenário 1: testando login com credenciais inválidas...");
    await fillAndSubmitLogin(driver, "admin@ifrs.edu.br", "senha_errada");

    const errorAlert = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(), 'Credenciais inválidas')]")),
      10000,
    );
    const errorText = await errorAlert.getText();
    assert.match(errorText, /Credenciais inválidas/i);
    console.log("[E2E] ✔ Mensagem de erro exibida corretamente:", errorText);

    // Cenário 2: Login válido como administrador
    console.log("[E2E] Cenário 2: testando login válido (admin@ifrs.edu.br)...");
    await fillAndSubmitLogin(driver, "admin@ifrs.edu.br", "123456");

    await driver.wait(until.urlContains("/dashboard"), 10000);
    const currentUrl = await driver.getCurrentUrl();
    assert.ok(currentUrl.includes("/dashboard"), `Esperava /dashboard, recebeu ${currentUrl}`);

    const welcomeBanner = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(), 'Painel de Controle')]")),
      10000,
    );
    assert.ok(await welcomeBanner.isDisplayed());

    const roleText = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(), 'admin@ifrs.edu.br')]")),
      10000,
    );
    assert.ok(await roleText.isDisplayed());

    console.log("[E2E] ✔ Login E2E concluído com sucesso! Redirecionado para:", currentUrl);
  } finally {
    await driver.quit();
  }
}

runLoginE2ETest().catch((error) => {
  console.error("[E2E] ✖ Falha no teste E2E de Login:", error);
  process.exit(1);
});
