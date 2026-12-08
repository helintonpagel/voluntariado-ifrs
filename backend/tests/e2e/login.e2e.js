import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { DashboardPage } from "./pages/DashboardPage.js";
import { LoginPage } from "./pages/LoginPage.js";
import { buildDriver } from "./support/browser.js";

describe("E2E: Autenticação (Login)", () => {
  let driver;
  let loginPage;
  let dashboardPage;

  before(async () => {
    driver = await buildDriver();
    await driver.manage().window().maximize();
    loginPage = new LoginPage(driver);
    dashboardPage = new DashboardPage(driver);
  });

  after(async () => {
    if (driver) {
      await driver.quit();
    }
  });

  it("deve exibir mensagem de erro ao tentar login com credenciais inválidas", async () => {
    await loginPage.open();
    await loginPage.submitCredentials("admin@ifrs.edu.br", "senha_errada");

    const errorMessage = await loginPage.getErrorMessage();
    assert.match(errorMessage, /Credenciais inválidas/i);
  });

  it("deve autenticar administrador válido e redirecionar para o dashboard", async () => {
    await loginPage.submitCredentials("admin@ifrs.edu.br", "123456");
    await dashboardPage.waitUntilLoaded();

    const currentUrl = await driver.getCurrentUrl();
    const headingText = await dashboardPage.getHeadingText();
    const sessionText = await dashboardPage.getSessionBannerText();

    assert.ok(currentUrl.includes("/dashboard"));
    assert.match(headingText, /Painel de Controle/i);
    assert.match(sessionText, /admin@ifrs\.edu\.br/i);
    assert.match(sessionText, /ADMIN/);
  });
});
