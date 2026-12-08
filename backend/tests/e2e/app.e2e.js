import assert from "node:assert/strict";
import { Builder, By, Key, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";
import firefox from "selenium-webdriver/firefox.js";

const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";
const BROWSER = process.env.E2E_BROWSER ?? "chrome";
const HEADLESS = process.env.E2E_HEADLESS === "true";
const STEP_DELAY_MS = Number(process.env.E2E_STEP_DELAY_MS ?? 2000);
const TIMEOUT_MS = 10000;
const SELECT_ALL_KEY = process.platform === "darwin" ? Key.COMMAND : Key.CONTROL;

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

async function pause(driver, ms = STEP_DELAY_MS) {
  if (ms > 0) {
    await driver.sleep(ms);
  }
}

async function scrollIntoView(driver, element) {
  await driver.executeScript(
    'arguments[0].scrollIntoView({ behavior: "instant", block: "center" });',
    element,
  );
}

/**
 * Limpa inputs controlados do React de forma confiável no Linux e no Windows.
 */
async function clearAndType(driver, element, text) {
  await scrollIntoView(driver, element);
  await element.click();
  await element.sendKeys(Key.chord(SELECT_ALL_KEY, "a"), Key.BACK_SPACE);
  await element.sendKeys(text);
}

/**
 * Define o valor de <input type="date"> controlado pelo React sem depender do formato
 * regional do navegador (dd/mm/aaaa no Windows pt-BR vs mm/dd/aaaa em en-US).
 */
async function setDateInputValue(driver, element, isoDate) {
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

async function acceptConfirmDialog(driver) {
  const alert = await driver.wait(until.alertIsPresent(), TIMEOUT_MS);
  await pause(driver, Math.min(500, STEP_DELAY_MS));
  await alert.accept();
}

async function fillAndSubmitLogin(driver, email, password) {
  const emailInput = await driver.wait(until.elementLocated(By.id("email")), TIMEOUT_MS);
  const passwordInput = await driver.findElement(By.id("password"));
  const submitButton = await driver.findElement(By.css('button[type="submit"]'));

  await clearAndType(driver, emailInput, email);
  await clearAndType(driver, passwordInput, password);
  await submitButton.click();
}

async function runFullE2ETest() {
  const driver = await buildDriver();
  const suffix = Date.now();
  const eventTitle = `Evento E2E ${suffix}`;
  const editedEventTitle = `Evento E2E Editado ${suffix}`;
  const volunteerName = `Voluntário E2E ${suffix}`;
  const volunteerEmail = `e2e.${suffix}@aluno.ifrs.edu.br`;

  try {
    await driver.manage().window().maximize();

    console.log(`[E2E] Abrindo ${FRONTEND_URL}/login no navegador (${BROWSER})...`);
    await driver.get(`${FRONTEND_URL}/login`);
    await pause(driver);

    // -----------------------------------------------------------------------
    // Cenário 1: Login com credenciais inválidas
    // -----------------------------------------------------------------------
    console.log("[E2E] Cenário 1: testando login com credenciais inválidas...");
    await fillAndSubmitLogin(driver, "admin@ifrs.edu.br", "senha_errada");

    const errorAlert = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(), 'Credenciais inválidas')]")),
      TIMEOUT_MS,
    );
    assert.match(await errorAlert.getText(), /Credenciais inválidas/i);
    console.log("[E2E] ✔ Cenário 1 concluído (erro de credenciais exibido).");
    await pause(driver);

    // -----------------------------------------------------------------------
    // Cenário 2: Login válido como administrador
    // -----------------------------------------------------------------------
    console.log("[E2E] Cenário 2: testando login válido (admin@ifrs.edu.br)...");
    await fillAndSubmitLogin(driver, "admin@ifrs.edu.br", "123456");

    await driver.wait(until.urlContains("/dashboard"), TIMEOUT_MS);
    const dashboardHeading = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(), 'Painel de Controle')]")),
      TIMEOUT_MS,
    );
    assert.ok(await dashboardHeading.isDisplayed());
    console.log("[E2E] ✔ Cenário 2 concluído (autenticado e redirecionado ao dashboard).");
    await pause(driver);

    // -----------------------------------------------------------------------
    // Cenário 3: Cadastro de um novo evento
    // -----------------------------------------------------------------------
    console.log(`[E2E] Cenário 3: cadastrando evento "${eventTitle}"...`);
    const eventsNavLink = await driver.wait(
      until.elementLocated(By.css('a[href="/events"]')),
      TIMEOUT_MS,
    );
    await eventsNavLink.click();
    await driver.wait(until.urlContains("/events"), TIMEOUT_MS);

    const titleInput = await driver.wait(
      until.elementLocated(
        By.xpath("//label[contains(text(), 'Título do Evento')]/following-sibling::input"),
      ),
      TIMEOUT_MS,
    );
    const dateInput = await driver.findElement(By.css('input[type="date"]'));
    const maxInput = await driver.findElement(By.css('input[type="number"]'));
    const locationInput = await driver.findElement(
      By.xpath("//label[contains(text(), 'Local')]/following-sibling::input"),
    );
    const descriptionInput = await driver.findElement(By.css("textarea"));
    const createEventButton = await driver.findElement(
      By.xpath("//button[contains(text(), 'Cadastrar Evento')]"),
    );

    await clearAndType(driver, titleInput, eventTitle);
    await setDateInputValue(driver, dateInput, "2027-06-20");
    await clearAndType(driver, maxInput, "5");
    await clearAndType(driver, locationInput, "Auditório Central - Campus IFRS");
    await clearAndType(driver, descriptionInput, "Evento criado automaticamente pelo teste E2E.");
    await createEventButton.click();

    await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(), 'Evento cadastrado com sucesso!')]")),
      TIMEOUT_MS,
    );
    const createdEventHeading = await driver.wait(
      until.elementLocated(By.xpath(`//h3[text()='${eventTitle}']`)),
      TIMEOUT_MS,
    );
    await scrollIntoView(driver, createdEventHeading);
    assert.ok(await createdEventHeading.isDisplayed());
    console.log("[E2E] ✔ Cenário 3 concluído (evento cadastrado e listado).");
    await pause(driver);

    // -----------------------------------------------------------------------
    // Cenário 4: Cadastro de um novo voluntário
    // -----------------------------------------------------------------------
    console.log(`[E2E] Cenário 4: cadastrando voluntário "${volunteerName}"...`);
    const volunteersNavLink = await driver.findElement(By.css('a[href="/volunteers"]'));
    await scrollIntoView(driver, volunteersNavLink);
    await volunteersNavLink.click();
    await driver.wait(until.urlContains("/volunteers"), TIMEOUT_MS);

    const nameInput = await driver.wait(
      until.elementLocated(
        By.xpath("//label[contains(text(), 'Nome Completo')]/following-sibling::input"),
      ),
      TIMEOUT_MS,
    );
    const volEmailInput = await driver.findElement(
      By.xpath("//label[contains(text(), 'E-mail')]/following-sibling::input"),
    );
    const phoneInput = await driver.findElement(
      By.xpath("//label[contains(text(), 'Telefone')]/following-sibling::input"),
    );
    const createVolButton = await driver.findElement(
      By.xpath("//button[contains(text(), 'Cadastrar Voluntário')]"),
    );

    await clearAndType(driver, nameInput, volunteerName);
    await clearAndType(driver, volEmailInput, volunteerEmail);
    await clearAndType(driver, phoneInput, "(54) 99888-7766");
    await createVolButton.click();

    await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(), 'Voluntário cadastrado com sucesso!')]")),
      TIMEOUT_MS,
    );
    const createdVolCell = await driver.wait(
      until.elementLocated(By.xpath(`//td[text()='${volunteerName}']`)),
      TIMEOUT_MS,
    );
    await scrollIntoView(driver, createdVolCell);
    assert.ok(await createdVolCell.isDisplayed());
    console.log("[E2E] ✔ Cenário 4 concluído (voluntário cadastrado e listado).");
    await pause(driver);

    // -----------------------------------------------------------------------
    // Cenário 5: Inscrição do voluntário no evento recém-criado (N:N)
    // -----------------------------------------------------------------------
    console.log(`[E2E] Cenário 5: inscrevendo "${volunteerName}" em "${eventTitle}"...`);
    const volunteerSelect = await driver.findElement(
      By.xpath("//label[contains(text(), 'Voluntário *')]/following-sibling::select"),
    );
    await scrollIntoView(driver, volunteerSelect);
    await volunteerSelect
      .findElement(By.xpath(`.//option[contains(text(), '${volunteerName}')]`))
      .click();

    const eventSelect = await driver.findElement(
      By.xpath("//label[contains(text(), 'Evento Social *')]/following-sibling::select"),
    );
    await eventSelect.findElement(By.xpath(`.//option[contains(text(), '${eventTitle}')]`)).click();

    const enrollButton = await driver.findElement(
      By.xpath("//button[contains(text(), 'Confirmar Inscrição')]"),
    );
    await enrollButton.click();

    await driver.wait(
      until.elementLocated(
        By.xpath("//*[contains(text(), 'Voluntário inscrito no evento com sucesso!')]"),
      ),
      TIMEOUT_MS,
    );
    const enrollmentBadge = await driver.wait(
      until.elementLocated(
        By.xpath(`//tr[.//td[text()='${volunteerName}']]//span[contains(., '${eventTitle}')]`),
      ),
      TIMEOUT_MS,
    );
    await scrollIntoView(driver, enrollmentBadge);
    assert.ok(await enrollmentBadge.isDisplayed());
    console.log("[E2E] ✔ Cenário 5 concluído (inscrição N:N confirmada na tabela).");
    await pause(driver);

    // -----------------------------------------------------------------------
    // Cenário 6: Edição do evento recém-criado
    // -----------------------------------------------------------------------
    console.log(`[E2E] Cenário 6: editando evento para "${editedEventTitle}"...`);
    const eventsNavAgain = await driver.findElement(By.css('a[href="/events"]'));
    await scrollIntoView(driver, eventsNavAgain);
    await eventsNavAgain.click();
    await driver.wait(until.urlContains("/events"), TIMEOUT_MS);

    const editEventButton = await driver.wait(
      until.elementLocated(
        By.xpath(
          `//h3[text()='${eventTitle}']/ancestor::div[contains(@class, 'shadow-sm')][1]//button[normalize-space()='Editar']`,
        ),
      ),
      TIMEOUT_MS,
    );
    await scrollIntoView(driver, editEventButton);
    await editEventButton.click();

    await driver.wait(
      until.elementLocated(By.xpath("//h2[contains(text(), 'Editar Evento')]")),
      TIMEOUT_MS,
    );

    const editTitleInput = await driver.findElement(
      By.xpath("//label[contains(text(), 'Título do Evento')]/following-sibling::input"),
    );
    const editMaxInput = await driver.findElement(By.css('input[type="number"]'));
    const saveChangesButton = await driver.findElement(
      By.xpath("//button[contains(text(), 'Salvar Alterações')]"),
    );

    await clearAndType(driver, editTitleInput, editedEventTitle);
    await clearAndType(driver, editMaxInput, "8");
    await saveChangesButton.click();

    await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(), 'Evento atualizado com sucesso!')]")),
      TIMEOUT_MS,
    );
    const editedEventHeading = await driver.wait(
      until.elementLocated(By.xpath(`//h3[text()='${editedEventTitle}']`)),
      TIMEOUT_MS,
    );
    await scrollIntoView(driver, editedEventHeading);
    assert.ok(await editedEventHeading.isDisplayed());
    console.log("[E2E] ✔ Cenário 6 concluído (evento atualizado com sucesso).");
    await pause(driver);

    // -----------------------------------------------------------------------
    // Cenário 7: Exclusão do evento recém-criado
    // -----------------------------------------------------------------------
    console.log(`[E2E] Cenário 7: excluindo evento "${editedEventTitle}"...`);
    const deleteEventButton = await driver.findElement(
      By.xpath(
        `//h3[text()='${editedEventTitle}']/ancestor::div[contains(@class, 'shadow-sm')][1]//button[normalize-space()='Excluir']`,
      ),
    );
    await scrollIntoView(driver, deleteEventButton);
    await deleteEventButton.click();
    await acceptConfirmDialog(driver);

    await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(), 'Evento excluído com sucesso!')]")),
      TIMEOUT_MS,
    );
    await driver.wait(until.stalenessOf(editedEventHeading), TIMEOUT_MS);
    console.log("[E2E] ✔ Cenário 7 concluído (evento excluído logicamente).");
    await pause(driver);

    // -----------------------------------------------------------------------
    // Cenário 8: Exclusão do voluntário recém-criado
    // -----------------------------------------------------------------------
    console.log(`[E2E] Cenário 8: excluindo voluntário "${volunteerName}"...`);
    const volunteersNavAgain = await driver.findElement(By.css('a[href="/volunteers"]'));
    await scrollIntoView(driver, volunteersNavAgain);
    await volunteersNavAgain.click();
    await driver.wait(until.urlContains("/volunteers"), TIMEOUT_MS);

    const volunteerRow = await driver.wait(
      until.elementLocated(By.xpath(`//tr[.//td[text()='${volunteerName}']]`)),
      TIMEOUT_MS,
    );
    const deleteVolButton = await volunteerRow.findElement(
      By.xpath(".//button[normalize-space()='Excluir']"),
    );
    await scrollIntoView(driver, deleteVolButton);
    await deleteVolButton.click();
    await acceptConfirmDialog(driver);

    await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(), 'Voluntário removido com sucesso!')]")),
      TIMEOUT_MS,
    );
    await driver.wait(until.stalenessOf(volunteerRow), TIMEOUT_MS);
    console.log("[E2E] ✔ Cenário 8 concluído (voluntário excluído logicamente).");
    await pause(driver);

    console.log("[E2E] ✔ Todos os 8 cenários ponta a ponta foram concluídos com sucesso!");
  } finally {
    await driver.quit();
  }
}

runFullE2ETest().catch((error) => {
  console.error("[E2E] ✖ Falha no teste E2E:", error);
  process.exit(1);
});
