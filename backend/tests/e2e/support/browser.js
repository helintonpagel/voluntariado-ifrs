import { Builder, By, Key, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";
import firefox from "selenium-webdriver/firefox.js";

export const E2E_CONFIG = Object.freeze({
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:5173",
  apiUrl: process.env.API_URL ?? "http://localhost:3000",
  browser: process.env.E2E_BROWSER ?? "chrome",
  headless: process.env.E2E_HEADLESS === "true",
  timeoutMs: 10000,
});

const SELECT_ALL_KEY = process.platform === "darwin" ? Key.COMMAND : Key.CONTROL;

/**
 * Cria o seletor CSS padrão baseado no atributo data-testid.
 * @param {string} testId
 */
export function byTestId(testId) {
  return By.css(`[data-testid="${testId}"]`);
}

/**
 * Instancia o WebDriver configurado para Chrome/Chromium ou Firefox.
 * @returns {Promise<import("selenium-webdriver").WebDriver>}
 */
export async function buildDriver() {
  const builder = new Builder().forBrowser(E2E_CONFIG.browser);

  if (E2E_CONFIG.browser === "chrome") {
    const options = new chrome.Options();

    if (E2E_CONFIG.headless) {
      options.addArguments("--headless=new");
    }

    options.addArguments("--no-sandbox", "--disable-dev-shm-usage");
    builder.setChromeOptions(options);

    return builder.build();
  }

  if (E2E_CONFIG.browser === "firefox") {
    const options = new firefox.Options();

    if (E2E_CONFIG.headless) {
      options.addArguments("-headless");
    }

    builder.setFirefoxOptions(options);

    return builder.build();
  }

  return builder.build();
}

/**
 * Garante que o elemento esteja visível dentro da área de visualização antes da interação.
 * @param {import("selenium-webdriver").WebDriver} driver
 * @param {import("selenium-webdriver").WebElement} element
 */
export async function scrollIntoView(driver, element) {
  await driver.executeScript(
    'arguments[0].scrollIntoView({ behavior: "instant", block: "center" });',
    element,
  );
}

/**
 * Aguarda um elemento ser localizado e ficar visível na tela.
 * @param {import("selenium-webdriver").WebDriver} driver
 * @param {import("selenium-webdriver").By} locator
 * @param {number} [timeoutMs]
 */
export async function waitForVisible(driver, locator, timeoutMs = E2E_CONFIG.timeoutMs) {
  const element = await driver.wait(until.elementLocated(locator), timeoutMs);
  await driver.wait(until.elementIsVisible(element), timeoutMs);

  return element;
}

/**
 * Limpa um input controlado do React e digita o novo valor.
 * @param {import("selenium-webdriver").WebDriver} driver
 * @param {import("selenium-webdriver").WebElement} element
 * @param {string} text
 */
export async function clearAndType(driver, element, text) {
  await scrollIntoView(driver, element);
  await element.click();
  await element.sendKeys(Key.chord(SELECT_ALL_KEY, "a"), Key.BACK_SPACE);
  await element.sendKeys(text);
}

/**
 * Define o valor de um <input type="date"> controlado pelo React de forma independente do idioma do SO.
 * @param {import("selenium-webdriver").WebDriver} driver
 * @param {import("selenium-webdriver").WebElement} element
 * @param {string} isoDate - Data no formato YYYY-MM-DD.
 */
export async function setDateInputValue(driver, element, isoDate) {
  await scrollIntoView(driver, element);
  await driver.executeScript(
    `
    const input = arguments[0];
    const nextValue = arguments[1];
    const descriptor = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value"
    );
    descriptor.set.call(input, nextValue);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    `,
    element,
    isoDate,
  );
}
