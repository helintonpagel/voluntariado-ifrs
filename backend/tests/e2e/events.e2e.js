import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { EventsPage } from "./pages/EventsPage.js";
import { authenticateBrowser, deleteEventByTitleViaApi } from "./support/apiHelper.js";
import { buildDriver } from "./support/browser.js";

describe("E2E: Gestão de Eventos", () => {
  let driver;
  let eventsPage;
  let adminToken;
  const eventTitle = `Evento E2E ${Date.now()}`;

  before(async () => {
    driver = await buildDriver();
    await driver.manage().window().maximize();

    const session = await authenticateBrowser(driver, "admin@ifrs.edu.br", "123456");
    adminToken = session.token;
    eventsPage = new EventsPage(driver);
  });

  after(async () => {
    if (adminToken) {
      await deleteEventByTitleViaApi(adminToken, eventTitle);
    }

    if (driver) {
      await driver.quit();
    }
  });

  it("deve permitir que administrador cadastre um novo evento e visualizá-lo na listagem", async () => {
    await eventsPage.open();
    await eventsPage.createEvent({
      title: eventTitle,
      date: "2027-06-20",
      maxVolunteers: 5,
      location: "Auditório Central - Campus IFRS",
      description: "Evento criado automaticamente pelo teste E2E.",
    });

    const successMessage = await eventsPage.getSuccessMessage();
    const createdCardTitle = await eventsPage.waitForEventTitle(eventTitle);

    assert.match(successMessage, /Evento cadastrado com sucesso/i);
    assert.ok(await createdCardTitle.isDisplayed());
  });
});
