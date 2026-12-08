import { E2E_CONFIG, byTestId, clearAndType, waitForVisible } from "../support/browser.js";

/**
 * Page Object responsável pelas interações com a tela de Login (/login).
 */
export class LoginPage {
  /**
   * @param {import("selenium-webdriver").WebDriver} driver
   */
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await this.driver.get(`${E2E_CONFIG.frontendUrl}/login`);
    await waitForVisible(this.driver, byTestId("login-email-input"));
  }

  /**
   * Preenche credenciais e submete o formulário de login.
   * @param {string} email
   * @param {string} password
   */
  async submitCredentials(email, password) {
    const emailInput = await waitForVisible(this.driver, byTestId("login-email-input"));
    const passwordInput = await this.driver.findElement(byTestId("login-password-input"));
    const submitButton = await this.driver.findElement(byTestId("login-submit-button"));

    await clearAndType(this.driver, emailInput, email);
    await clearAndType(this.driver, passwordInput, password);
    await submitButton.click();
  }

  async getErrorMessage() {
    const alert = await waitForVisible(this.driver, byTestId("login-error"));

    return alert.getText();
  }
}
