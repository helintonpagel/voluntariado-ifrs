import { until } from "selenium-webdriver";
import { E2E_CONFIG, byTestId, waitForVisible } from "../support/browser.js";

/**
 * Page Object responsável pelas verificações da tela Dashboard (/dashboard).
 */
export class DashboardPage {
  /**
   * @param {import("selenium-webdriver").WebDriver} driver
   */
  constructor(driver) {
    this.driver = driver;
  }

  async waitUntilLoaded() {
    await this.driver.wait(until.urlContains("/dashboard"), E2E_CONFIG.timeoutMs);
    await waitForVisible(this.driver, byTestId("dashboard-heading"));
  }

  async getHeadingText() {
    const heading = await waitForVisible(this.driver, byTestId("dashboard-heading"));

    return heading.getText();
  }

  async getSessionBannerText() {
    const banner = await waitForVisible(this.driver, byTestId("dashboard-session-banner"));

    return banner.getText();
  }
}
