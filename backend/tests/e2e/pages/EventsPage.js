import { By } from "selenium-webdriver";
import {
  E2E_CONFIG,
  byTestId,
  clearAndType,
  scrollIntoView,
  setDateInputValue,
  waitForVisible,
} from "../support/browser.js";

/**
 * Page Object responsável pelas interações com a tela de Eventos (/events).
 */
export class EventsPage {
  /**
   * @param {import("selenium-webdriver").WebDriver} driver
   */
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await this.driver.get(`${E2E_CONFIG.frontendUrl}/events`);
    await waitForVisible(this.driver, byTestId("event-title-input"));
  }

  /**
   * Preenche e submete o formulário de criação de evento.
   * @param {{ title: string, date: string, maxVolunteers: string|number, location: string, description?: string }} eventData
   */
  async createEvent({ title, date, maxVolunteers, location, description = "" }) {
    const titleInput = await waitForVisible(this.driver, byTestId("event-title-input"));
    const dateInput = await this.driver.findElement(byTestId("event-date-input"));
    const maxInput = await this.driver.findElement(byTestId("event-max-volunteers-input"));
    const locationInput = await this.driver.findElement(byTestId("event-location-input"));
    const descriptionInput = await this.driver.findElement(byTestId("event-description-input"));
    const submitButton = await this.driver.findElement(byTestId("event-submit-button"));

    await clearAndType(this.driver, titleInput, title);
    await setDateInputValue(this.driver, dateInput, date);
    await clearAndType(this.driver, maxInput, String(maxVolunteers));
    await clearAndType(this.driver, locationInput, location);
    await clearAndType(this.driver, descriptionInput, description);
    await submitButton.click();
  }

  async getSuccessMessage() {
    const alert = await waitForVisible(this.driver, byTestId("events-success"));

    return alert.getText();
  }

  /**
   * Aguarda um card de evento com o título informado aparecer na listagem.
   * @param {string} title
   */
  async waitForEventTitle(title) {
    const locator = By.xpath(`//*[@data-testid='event-card-title' and text()='${title}']`);
    const element = await waitForVisible(this.driver, locator);
    await scrollIntoView(this.driver, element);

    return element;
  }
}
