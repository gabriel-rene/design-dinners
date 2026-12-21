import { expect, test } from "@playwright/test";

import { loginAsAdmin } from "./helpers/login";
import { FIXTURE_IMAGE, FIXTURE_PNG, FIXTURE_SVG, cleanupWorks, createPublishedWork, findWorkId, hasLocalSupabase } from "./helpers/vitrina";

test.describe("La Vitrina", () => {
  test.skip(!hasLocalSupabase, "needs local Supabase + SUPABASE_SERVICE_ROLE_KEY (run with --env-file)");

  const stamp = `E2E-VITRINA-${Date.now()}`;

  test.afterAll(async () => {
    await cleanupWorks(stamp);
  });

  test("submit → hidden until approved → papitas", async ({ page }) => {
    const title = `Coquí ${stamp}`;

    await page.goto("/vitrina/enviar");
    await page.getByRole("button", { name: "Enviar a revisión" }).click();
    await expect(page.getByText("Escribe tu nombre.")).toBeVisible();
    await expect(page.getByText("Elige al menos una foto de tu obra.")).toBeVisible();

    await page.getByLabel("Fotos de la obra").setInputFiles(FIXTURE_IMAGE);
    await page.getByLabel("Título de la obra").fill(title);
    await page.getByLabel("Nombre", { exact: true }).fill("Ana Prueba");
    await page.getByLabel("Rol o disciplina").fill("Ilustradora");
    await page.getByLabel("Correo electrónico").fill("ana@ejemplo.com");
    await page.getByLabel("Instagram").fill("@ana.prueba");
    await page.getByLabel("¿Buscas trabajo o proyectos?").selectOption("open_to_work");
    await page.getByLabel("Esta obra es mía y autorizo que se muestre en Design Dinners.").check();
    await page.getByRole("button", { name: "Enviar a revisión" }).click();
    await expect(page.getByRole("heading", { name: "¡Gracias!" })).toBeVisible();

    const id = await findWorkId(title);
    expect(id).not.toBeNull();
    const notYet = await page.goto(`/vitrina/${id}`);
    expect(notYet?.status()).toBe(404);

    await loginAsAdmin(page);
    await page.goto("/admin/vitrina");
    const card = page.getByRole("article", { name: title });
    await expect(card.getByText("ana@ejemplo.com")).toBeVisible();
    await card.getByRole("button", { name: "Aprobar" }).click();
    await expect(card).toBeHidden();

    await page.goto(`/vitrina/${id}`);
    const slide = page.getByRole("article", { name: `${title}, por Ana Prueba` });
    await expect(slide.getByText("Disponible para trabajo")).toBeVisible();
    await expect(slide.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", "https://www.instagram.com/ana.prueba/");

    const count = slide.getByTestId("fries-count");
    await expect(count).toHaveText("0");
    await slide.getByRole("img", { name: title }).dblclick();
    await expect(count).toHaveText("1");
    await expect(slide.getByRole("button", { name: "Quitar papitas" })).toHaveAttribute("aria-pressed", "true");

    await page.reload();
    await expect(slide.getByTestId("fries-count")).toHaveText("1");
    await slide.getByRole("button", { name: "Quitar papitas" }).click();
    await expect(slide.getByTestId("fries-count")).toHaveText("0");
    // Giving from the rail button sends fries flying too.
    await slide.getByRole("button", { name: "Dar papitas" }).click();
    await expect(slide.getByTestId("fries-burst")).toBeAttached();
    await expect(slide.getByTestId("fries-count")).toHaveText("1");
  });

  test("several photos: pick, remove, choose the cover, then swipe sideways", async ({ page }) => {
    const title = `Serie ${stamp}`;
    await page.goto("/vitrina/enviar");
    const tray = page.getByLabel("Fotos de la obra");
    await tray.setInputFiles([FIXTURE_IMAGE, FIXTURE_SVG]);
    // The good one stays, the bad one is named.
    await expect(page.getByText("1 de 6")).toBeVisible();
    await expect(page.getByText(/mascot-full-color\.svg: La imagen debe ser JPG, PNG o WebP\./)).toBeVisible();
    // A second pick adds to the first; the same file twice counts once.
    await tray.setInputFiles([FIXTURE_IMAGE, FIXTURE_PNG]);
    await expect(page.getByText("2 de 6")).toBeVisible();
    await page.getByRole("button", { name: "Usar la foto 2 de portada" }).click();
    await expect(page.getByRole("img", { name: /^Foto 1: mascot-email\.png/ })).toBeVisible();
    await page.getByRole("button", { name: "Quitar foto 2" }).click();
    await expect(page.getByText("1 de 6")).toBeVisible();
    await tray.setInputFiles([FIXTURE_IMAGE]);

    await page.getByLabel("Título de la obra").fill(title);
    await page.getByLabel("Nombre", { exact: true }).fill("Ana Prueba");
    await page.getByLabel("Rol o disciplina").fill("Ilustradora");
    await page.getByLabel("Correo electrónico").fill("ana@ejemplo.com");
    await page.getByLabel("Instagram").fill("@ana.prueba");
    await page.getByLabel("Esta obra es mía y autorizo que se muestre en Design Dinners.").check();
    await page.getByRole("button", { name: "Enviar a revisión" }).click();
    await expect(page.getByRole("heading", { name: "¡Gracias!" })).toBeVisible();

    await loginAsAdmin(page);
    await page.goto("/admin/vitrina");
    const card = page.getByRole("article", { name: title });
    await expect(card.getByRole("list", { name: `Más fotos de ${title}` }).getByRole("listitem")).toHaveCount(1);
    await card.getByRole("button", { name: "Aprobar" }).click();
    await expect(card).toBeHidden();

    await page.goto(`/vitrina/${await findWorkId(title)}`);
    await page.locator("[data-keys-ready]").waitFor({ state: "attached" });
    const slide = page.getByRole("article", { name: `${title}, por Ana Prueba` });
    const [first, second] = [1, 2].map((n) => slide.getByRole("img", { name: `${title}, foto ${n} de 2` }));
    await expect(first).toBeInViewport();
    await expect(second).not.toBeInViewport();
    await slide.getByRole("button", { name: "Foto siguiente" }).click();
    await expect(second).toBeInViewport({ ratio: 0.9 });
    await expect(slide.getByText("Foto 2 de 2")).toBeAttached();
    // On the last photo the arrow stays, so keyboard focus is not lost.
    await expect(slide.getByRole("button", { name: "Foto siguiente" })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(first).toBeInViewport({ ratio: 0.9 });
    // Papitas still work on top of the strip.
    await first.dblclick();
    await expect(slide.getByTestId("fries-count")).toHaveText("1");
  });

  test("desktop keys and mobile scroll move one piece at a time", async ({ page }) => {
    // 1 ms apart, so nothing else (e.g. the piece the first test published
    // seconds ago) can sort between them in the newest-first feed.
    const base = Date.now();
    const older = await createPublishedWork(`Mayor ${stamp}`, new Date(base - 1));
    const newer = await createPublishedWork(`Menor ${stamp}`, new Date(base));

    await page.goto(`/vitrina/${newer}`);
    await expect(page.getByRole("article", { name: `Menor ${stamp}, por E2E Prueba` })).toBeVisible();
    // A key pressed before hydration is lost (no listener yet), so wait for the feed.
    await page.locator("[data-keys-ready]").waitFor({ state: "attached" });
    await page.keyboard.press("ArrowDown");
    await expect(page).toHaveURL(new RegExp(`/vitrina/${older}$`));
    await page.getByRole("button", { name: "Obra anterior" }).click();
    await expect(page).toHaveURL(new RegExp(`/vitrina/${newer}$`));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/vitrina/${newer}`);
    const box = await page.getByRole("article", { name: `Menor ${stamp}, por E2E Prueba` }).boundingBox();
    expect(Math.round(box!.height)).toBe(844);
    await page.mouse.move(195, 400);
    await page.mouse.wheel(0, 844);
    await expect(page).toHaveURL(new RegExp(`/vitrina/${older}$`));
  });

  test("hiding the text keeps every piece clean until shown again", async ({ page }) => {
    const base = Date.now();
    await createPublishedWork(`Limpia ${stamp}`, new Date(base - 1));
    const newer = await createPublishedWork(`Clara ${stamp}`, new Date(base));

    await page.goto(`/vitrina/${newer}`);
    const first = page.getByRole("article", { name: `Clara ${stamp}, por E2E Prueba` });
    const second = page.getByRole("article", { name: `Limpia ${stamp}, por E2E Prueba` });
    await expect(first.getByRole("heading", { name: `Clara ${stamp}` })).toBeVisible();

    await first.getByRole("button", { name: "Ocultar texto" }).click();
    await expect(first.getByTestId("work-text")).toHaveCSS("opacity", "0");
    // Links under the hidden text can't be reached.
    await expect(first.getByTestId("work-text")).toHaveAttribute("inert", "");
    // The choice holds for the next piece too.
    await expect(second.getByRole("button", { name: "Mostrar texto" })).toBeAttached();

    await page.locator("[data-keys-ready]").waitFor({ state: "attached" });
    await page.keyboard.press("h");
    await expect(first.getByTestId("work-text")).toHaveCSS("opacity", "1");
    await expect(first.getByRole("button", { name: "Ocultar texto" })).toBeVisible();
  });
});
