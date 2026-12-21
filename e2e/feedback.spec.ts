import { neon } from "@neondatabase/serverless";
import { expect, test } from "@playwright/test";

import { loginAsAdmin } from "./helpers/login";

const url = process.env.DATABASE_URL;

test.describe("Event feedback", () => {
  test.skip(!url, "needs DATABASE_URL (run with --env-file)");

  const sql = neon(url ?? "postgres://skipped:skipped@localhost/skipped");
  const title = `E2E-OPINION-${Date.now()}`;
  let eventId: string;
  const tokens: string[] = [];

  test.beforeAll(async () => {
    const [event] = await sql`insert into events (title, event_date) values (${title}, now() - interval '1 day') returning id`;
    eventId = event.id;
    for (const email of ["a@ejemplo.com", "b@ejemplo.com", "c@ejemplo.com"]) {
      const [rsvp] = await sql`
        insert into rsvps (event_id, name, email, feedback_sent_at) values (${eventId}, 'Ana Prueba', ${email}, now())
        returning cancel_token::text as token
      `;
      tokens.push(rsvp.token);
    }
  });
  test.afterAll(async () => {
    await sql`delete from events where title = ${title}`;
  });

  test("a guest rates once and the admin reads it without a name", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/opinion/${tokens[0]}`);
    await expect(page.getByText(title)).toBeVisible();

    await page.getByRole("button", { name: "Enviar mi opinión" }).click();
    await expect(page.getByText("Dinos si fuiste.")).toBeVisible();
    await page.getByText("Sí, fui").click();
    await page.getByLabel("¿Qué podemos mejorar?").fill("Más tiempo para conocernos");
    await page.getByRole("button", { name: "Enviar mi opinión" }).click();
    await expect(page.getByText("Elige de 1 a 5 estrellas.")).toBeVisible();
    // The words already written survive the error, and focus lands on the stars.
    await expect(page.getByLabel("¿Qué podemos mejorar?")).toHaveValue("Más tiempo para conocernos");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: /^2 estrellas/ })).toBeChecked();
    await page.getByRole("radio", { name: /^4 estrellas/ }).check({ force: true });
    await page.getByRole("button", { name: "Enviar mi opinión" }).click();
    await expect(page.getByRole("heading", { name: "¡Gracias!" })).toBeFocused();

    await page.reload();
    await expect(page.getByRole("heading", { name: "Ya nos diste tu opinión" })).toBeVisible();

    // Someone who could not go is never asked for stars.
    await page.goto(`/opinion/${tokens[1]}`);
    await page.getByText("No pude ir").click();
    await expect(page.getByRole("radio", { name: /estrella/ })).toHaveCount(0);
    await expect(page.getByLabel("¿Qué te gustó?")).toHaveCount(0);
    await page.getByLabel("¿Qué tema quieres para la próxima?").fill("Tipografía");
    await page.getByRole("button", { name: "Enviar mi opinión" }).click();
    await expect(page.getByRole("heading", { name: "¡Gracias!" })).toBeVisible();

    await loginAsAdmin(page);
    await page.goto(`/admin/eventos/${eventId}/opiniones`);
    await expect(page.getByText("4 de 5")).toBeVisible();
    await expect(page.getByText("2 de 3 personas contestaron")).toBeVisible();
    await expect(page.getByText("1 no pudo ir")).toBeVisible();
    await expect(page.getByText("Más tiempo para conocernos")).toBeVisible();
    await expect(page.getByText("Tipografía")).toBeVisible();
    await expect(page.getByText("Ana Prueba")).toHaveCount(0);
  });

  test("a wrong link says so", async ({ page }) => {
    for (const token of ["nope", crypto.randomUUID()]) {
      await page.goto(`/opinion/${token}`);
      await expect(page.getByRole("heading", { name: "Este enlace no es válido" })).toBeVisible();
    }
  });
});
